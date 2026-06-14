import { Suspense, useRef, useEffect, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { VRMLoaderPlugin } from '@pixiv/three-vrm'

/* ─── Mixamo → VRM Bone Map ─── */
const mixamoVRMRigMap = {
  mixamorigHips: 'hips', mixamorigSpine: 'spine',
  mixamorigSpine1: 'chest', mixamorigSpine2: 'upperChest',
  mixamorigNeck: 'neck', mixamorigHead: 'head',
  mixamorigLeftShoulder: 'leftShoulder', mixamorigLeftArm: 'leftUpperArm',
  mixamorigLeftForeArm: 'leftLowerArm', mixamorigLeftHand: 'leftHand',
  mixamorigRightShoulder: 'rightShoulder', mixamorigRightArm: 'rightUpperArm',
  mixamorigRightForeArm: 'rightLowerArm', mixamorigRightHand: 'rightHand',
  mixamorigLeftUpLeg: 'leftUpperLeg', mixamorigLeftLeg: 'leftLowerLeg',
  mixamorigLeftFoot: 'leftFoot', mixamorigRightUpLeg: 'rightUpperLeg',
  mixamorigRightLeg: 'rightLowerLeg', mixamorigRightFoot: 'rightFoot',
}

/* ─── Retarget Mixamo FBX → VRM ─── */
function loadMixamoAnimation(url, vrm) {
  const loader = new FBXLoader()
  return loader.loadAsync(url).then((asset) => {
    const clip = THREE.AnimationClip.findByName(asset.animations, 'mixamo.com')
    const tracks = []
    const restRotationInverse = new THREE.Quaternion()
    const parentRestWorldRotation = new THREE.Quaternion()
    const _quatA = new THREE.Quaternion()
    const _vec3 = new THREE.Vector3()

    const motionHipsHeight = asset.getObjectByName('mixamorigHips').position.y
    const vrmHipsY = vrm.humanoid?.getNormalizedBoneNode('hips').getWorldPosition(_vec3).y
    const vrmRootY = vrm.scene.getWorldPosition(_vec3).y
    const vrmHipsHeight = Math.abs(vrmHipsY - vrmRootY)
    const hipsPositionScale = vrmHipsHeight / motionHipsHeight

    clip.tracks.forEach((track) => {
      const trackSplitted = track.name.split('.')
      const mixamoRigName = trackSplitted[0]
      const vrmBoneName = mixamoVRMRigMap[mixamoRigName]
      if (!vrmBoneName) return

      const vrmNode = vrm.humanoid?.getNormalizedBoneNode(vrmBoneName)
      const vrmNodeName = vrmNode?.name
      const mixamoRigNode = asset.getObjectByName(mixamoRigName)

      if (vrmNodeName && mixamoRigNode) {
        const propertyName = trackSplitted[1]
        mixamoRigNode.getWorldQuaternion(restRotationInverse).invert()
        mixamoRigNode.parent.getWorldQuaternion(parentRestWorldRotation)

        if (track instanceof THREE.QuaternionKeyframeTrack) {
          for (let i = 0; i < track.values.length; i += 4) {
            const flatQuat = track.values.slice(i, i + 4)
            _quatA.fromArray(flatQuat)
            _quatA.premultiply(parentRestWorldRotation).multiply(restRotationInverse)
            _quatA.toArray(flatQuat)
            flatQuat.forEach((v, index) => { track.values[index + i] = v })
          }
          tracks.push(new THREE.QuaternionKeyframeTrack(
            `${vrmNodeName}.${propertyName}`, track.times,
            track.values.map((v, i) => (vrm.meta?.metaVersion === '0' && i % 2 === 0 ? -v : v))
          ))
        } else if (track instanceof THREE.VectorKeyframeTrack) {
          let value = track.values.map((v, i) =>
            (vrm.meta?.metaVersion === '0' && i % 3 !== 1 ? -v : v) * hipsPositionScale
          )
          if (vrmBoneName === 'hips' && propertyName === 'position') {
            for (let i = 0; i < value.length; i += 3) {
              value[i] = 0
              value[i + 2] = 0
            }
          }
          tracks.push(new THREE.VectorKeyframeTrack(
            `${vrmNodeName}.${propertyName}`, track.times, value
          ))
        }
      }
    })
    return new THREE.AnimationClip(url, clip.duration, tracks)
  })
}

/* ─── VRM Avatar Model (ARIA OS Default) ─── */
function VRMAvatarModel({ scale = 8, position = [0, -8.5, 0] }) {
  const [vrm, setVrm] = useState(null)
  const mixerRef = useRef(null)
  const blinkTimerRef = useRef(0)
  const idleTimeRef = useRef(0)
  const scaleVal = scale

  useEffect(() => {
    const loader = new GLTFLoader()
    loader.register((parser) => new VRMLoaderPlugin(parser))

    loader.load('/AvatarSample_I.vrm', (gltf) => {
      const vrmInstance = gltf.userData.vrm
      vrmInstance.scene.traverse((obj) => { if (obj.isMesh) obj.frustumCulled = false })

      const mixer = new THREE.AnimationMixer(vrmInstance.scene)
      mixerRef.current = mixer

      loadMixamoAnimation('/Idle (3).fbx', vrmInstance).then((idleClip) => {
        const idleAction = mixer.clipAction(idleClip)
        idleAction.play()
        setVrm(vrmInstance)
      }).catch(err => {
        console.error('[VRM] Animation error:', err)
        setVrm(vrmInstance)
      })
    }, undefined, (err) => {
      console.error('[VRM] Load error:', err)
    })
  }, [])

  useFrame((state, delta) => {
    if (vrm) vrm.update(delta)
    if (mixerRef.current) mixerRef.current.update(delta)

    blinkTimerRef.current += delta
    idleTimeRef.current += delta

    // Breathing
    if (vrm) {
      const breathe = 1 + Math.sin(idleTimeRef.current * 1.5) * 0.008
      vrm.scene.scale.setScalar(scaleVal * breathe)
    }

    // Blinking
    if (blinkTimerRef.current > 4 + Math.random() * 4) {
      blinkTimerRef.current = 0
      if (vrm) {
        vrm.expressionManager.setValue('blink', 1.0)
        setTimeout(() => {
          if (vrm) vrm.expressionManager.setValue('blink', 0.0)
        }, 150)
      }
    }

    // Eye tracking — follows camera
    if (vrm && vrm.lookAt) {
      vrm.lookAt.target = state.camera
    }
  })

  if (!vrm) return null

  return <primitive object={vrm.scene} scale={scaleVal} position={position} rotation={[0, Math.PI, 0]} />
}

/* ─── Loading Spinner (3D) ─── */
function LoadingSpinner() {
  const meshRef = useRef()

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 2
      meshRef.current.rotation.x += delta * 0.5
    }
  })

  return (
    <mesh ref={meshRef}>
      <octahedronGeometry args={[0.4, 0]} />
      <meshStandardMaterial
        color="#e8c97a"
        emissive="#e8c97a"
        emissiveIntensity={0.3}
        wireframe
      />
    </mesh>
  )
}

/* ─── Gold Platform Ring ─── */
function PlatformRing({ y = -2.75 }) {
  const ringRef = useRef()

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.15
    }
  })

  return (
    <group position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={ringRef}>
        <ringGeometry args={[1.2, 1.35, 64]} />
        <meshStandardMaterial
          color="#e8c97a"
          emissive="#e8c97a"
          emissiveIntensity={0.4}
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Inner glow disk */}
      <mesh position={[0, 0, -0.01]}>
        <circleGeometry args={[1.2, 64]} />
        <meshStandardMaterial
          color="#e8c97a"
          transparent
          opacity={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

/* ─── Floating Particles (3D) ─── */
function FloatingParticles({ count = 30 }) {
  const pointsRef = useRef()
  const positions = useRef(new Float32Array(count * 3))

  useEffect(() => {
    for (let i = 0; i < count; i++) {
      positions.current[i * 3] = (Math.random() - 0.5) * 6
      positions.current[i * 3 + 1] = (Math.random() - 0.5) * 6
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * 4
    }
  }, [count])

  useFrame((_, delta) => {
    if (!pointsRef.current) return
    const pos = pointsRef.current.geometry.attributes.position.array
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] += delta * 0.15
      if (pos[i * 3 + 1] > 3) pos[i * 3 + 1] = -3
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions.current}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#e8c97a"
        size={0.03}
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  )
}

/* ─── Responsive Camera ─── */
function ResponsiveCamera() {
  const { viewport } = useThree()
  const { camera } = useThree()
  
  useEffect(() => {
    // Adjust camera for mobile
    if (viewport.width < 6) {
      camera.position.set(0, 0, 5.5)
    } else {
      camera.position.set(0, 0, 4.5)
    }
    camera.updateProjectionMatrix()
  }, [viewport.width, camera])

  return null
}

/* ─── GLB Model (kept for Character Card) ─── */
function GLBAvatarModel({ url, scale = 2.8, position = [0, -2.8, 0], autoRotate = false, floatSpeed = 1 }) {
  const groupRef = useRef()
  const timeRef = useRef(0)
  const [scene, setScene] = useState(null)

  useEffect(() => {
    const loader = new GLTFLoader()
    loader.load(url, (gltf) => {
      gltf.scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
          child.frustumCulled = false
          if (child.material) {
            child.material.envMapIntensity = 1.2
            child.material.needsUpdate = true
          }
        }
      })
      setScene(gltf.scene)
    })
  }, [url])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    timeRef.current += delta

    // Gentle floating animation
    groupRef.current.position.y = position[1] + Math.sin(timeRef.current * floatSpeed) * 0.08

    // Subtle breathing scale
    const breathe = 1 + Math.sin(timeRef.current * 1.5) * 0.005
    groupRef.current.scale.setScalar(scale * breathe)

    // Auto rotation if enabled
    if (autoRotate) {
      groupRef.current.rotation.y += delta * 0.3
    }
  })

  if (!scene) return null

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <primitive object={scene} rotation={[0, Math.PI, 0]} />
    </group>
  )
}

/* ─── Exported Scene Components ─── */

/* Hero Avatar — ARIA OS Default VRM Model */
export function HeroAvatarScene({ className, style }) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', ...style }}>
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
        style={{ background: 'transparent' }}
      >
        <ResponsiveCamera />
        
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 8, 5]} intensity={1.2} color="#fff5e6" castShadow />
        <directionalLight position={[-3, 4, -2]} intensity={0.4} color="#9b7ff4" />
        <pointLight position={[0, 2, 3]} intensity={0.8} color="#e8c97a" distance={10} />
        <spotLight position={[0, 6, 0]} angle={0.4} penumbra={0.5} intensity={0.6} color="#e8c97a" />

        {/* 3D Environment */}
        <Environment preset="night" />
        <FloatingParticles count={25} />

        {/* VRM Avatar */}
        <Suspense fallback={<LoadingSpinner />}>
          <VRMAvatarModel scale={8} position={[0, -8.5, 0]} />
          <PlatformRing y={-8.5} />
        </Suspense>

        {/* Ground shadow */}
        <ContactShadows
          position={[0, -8.5, 0]}
          opacity={0.4}
          scale={6}
          blur={2}
          far={4}
          color="#e8c97a"
        />

        {/* Orbit controls — limited interaction for landing page */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={1.2}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
    </div>
  )
}

/* Bottom CTA Avatar — ARIA OS Default VRM Model */
export function BottomAvatarScene({ className, style }) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', ...style }}>
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
        style={{ background: 'transparent' }}
      >
        <ResponsiveCamera />

        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 8, 5]} intensity={1.0} color="#fff5e6" castShadow />
        <directionalLight position={[-3, 4, -2]} intensity={0.5} color="#4fd1c7" />
        <pointLight position={[0, 2, 3]} intensity={0.8} color="#e8c97a" distance={10} />

        <Environment preset="night" />
        <FloatingParticles count={20} />

        {/* VRM Avatar */}
        <Suspense fallback={<LoadingSpinner />}>
          <VRMAvatarModel scale={8} position={[0, -8.5, 0]} />
          <PlatformRing y={-8.5} />
        </Suspense>

        <ContactShadows
          position={[0, -8.5, 0]}
          opacity={0.3}
          scale={6}
          blur={2}
          far={4}
          color="#4fd1c7"
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={-0.8}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
    </div>
  )
}

/* Character Card Scene — smaller, used in the character showcase grid (still GLB) */
export function CharacterCardScene({ modelUrl, className, style }) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', ...style }}>
      <Canvas
        camera={{ position: [0, 0, 4.2], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 1.5]}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 4]} intensity={1.0} color="#fff5e6" />
        <pointLight position={[0, 1, 3]} intensity={0.6} color="#e8c97a" distance={8} />

        <Environment preset="night" />

        <Suspense fallback={<LoadingSpinner />}>
          <GLBAvatarModel url={modelUrl} scale={2.6} position={[0, -2.6, 0]} floatSpeed={0.5} />
        </Suspense>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={1.5}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
    </div>
  )
}
