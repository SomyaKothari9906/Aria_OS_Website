import { useEffect, useRef, useState } from 'react'
import { HeroAvatarScene, BottomAvatarScene, CharacterCardScene } from './AvatarScene'
import './index.css'

/* ─── SVG Icons (inline to avoid deps) ─── */
const AriaLogo = () => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="20" cy="20" r="18" stroke="#e8c97a" strokeWidth="1.5" opacity="0.4"/>
    <circle cx="20" cy="20" r="12" stroke="#e8c97a" strokeWidth="1.5" opacity="0.7"/>
    <circle cx="20" cy="20" r="5" fill="#e8c97a"/>
    <line x1="20" y1="2" x2="20" y2="8" stroke="#e8c97a" strokeWidth="1.5"/>
    <line x1="20" y1="32" x2="20" y2="38" stroke="#e8c97a" strokeWidth="1.5"/>
    <line x1="2" y1="20" x2="8" y2="20" stroke="#e8c97a" strokeWidth="1.5"/>
    <line x1="32" y1="20" x2="38" y2="20" stroke="#e8c97a" strokeWidth="1.5"/>
  </svg>
)

const DownArrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
)

const PlayIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 2.5v13l11-6.5L4 2.5z" fill="currentColor"/></svg>
)

/* ─── Particle System ─── */
function ParticleCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let particles = []
    let animationId

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    function createParticles() {
      particles = []
      const count = Math.min(50, Math.floor(window.innerWidth / 30))
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 2 + 0.5,
          speedX: (Math.random() - 0.5) * 0.3,
          speedY: Math.random() * -0.4 - 0.1,
          opacity: Math.random() * 0.5 + 0.1,
          pulse: Math.random() * Math.PI * 2,
        })
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.speedX
        p.y += p.speedY
        p.pulse += 0.02
        const opacity = p.opacity * (0.5 + 0.5 * Math.sin(p.pulse))

        if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width }
        if (p.x < -10) p.x = canvas.width + 10
        if (p.x > canvas.width + 10) p.x = -10

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(232, 201, 122, ${opacity})`
        ctx.fill()
      })
      animationId = requestAnimationFrame(animate)
    }

    resize()
    createParticles()
    animate()
    window.addEventListener('resize', () => { resize(); createParticles() })

    return () => cancelAnimationFrame(animationId)
  }, [])

  return <canvas ref={canvasRef} id="particle-canvas" />
}

/* ─── Scroll Reveal Hook ─── */
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    )

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}

/* ─── Main App ─── */
export default function App() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [email, setEmail] = useState('')

  useScrollReveal()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
      <ParticleCanvas />

      {/* ─── Navbar ─── */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <a href="#" className="navbar-logo">
          <div className="logo-mark"><AriaLogo /></div>
          <div className="logo-wordmark">
            ARIA
            <small>Agent OS</small>
          </div>
        </a>

        <div className="navbar-links">
          <a href="#features" className="nav-link">Features</a>
          <a href="#how-it-works" className="nav-link">How It Works</a>
          <a href="#avatars" className="nav-link">Avatars</a>
          <a href="#use-cases" className="nav-link">Use Cases</a>
          <a href="#download" className="nav-link">Download</a>
          <a href="#demo" className="nav-cta">Book a Demo</a>
        </div>

        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </nav>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
        <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
        <a href="#avatars" onClick={() => setMobileMenuOpen(false)}>Avatars</a>
        <a href="#use-cases" onClick={() => setMobileMenuOpen(false)}>Use Cases</a>
        <a href="#download" onClick={() => setMobileMenuOpen(false)}>Download</a>
        <a href="#demo" className="nav-cta" onClick={() => setMobileMenuOpen(false)}>Book a Demo</a>
      </div>

      {/* ─── Hero ─── */}
      <section className="hero" id="hero">
        <div className="hero-bg-gradient" />
        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-badge">
              <span className="badge-dot" />
              Coming Soon — Early Access Open
            </div>

            <h1 className="hero-title">
              Your Personal<br />
              <span className="gold">AI Proxy</span> That<br />
              <span className="gradient-text">Lives on Your Desktop</span>
            </h1>

            <p className="hero-subtitle">
              ARIA is the first consumer-grade desktop AI agent with a 3D personality,
              persistent memory, and real computer control. She browses, fills forms,
              sends emails, and automates anything — so you don't have to.
            </p>

            <div className="hero-actions">
              <a href="#download" className="btn-primary">
                <DownArrow /> Download for Free
              </a>
              <a href="#demo" className="btn-secondary">
                <PlayIcon /> Watch Demo
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-avatar-card hero-avatar-3d">
              <HeroAvatarScene />
              <div className="hero-avatar-label">
                <span className="avatar-status-dot" />
                <div className="avatar-label-text">
                  <strong>ARIA — 3D Avatar</strong>
                  <span>Interactive • Drag to rotate</span>
                </div>
              </div>
            </div>

            {/* Floating capability cards */}
            <div className="hero-floating-card card-emotion">
              <div className="floating-icon gold">😊</div>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Emotion AI</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Real-time reactions</div>
              </div>
            </div>

            <div className="hero-floating-card card-memory">
              <div className="floating-icon teal">🧠</div>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Persistent Memory</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Never repeat yourself</div>
              </div>
            </div>

            <div className="hero-floating-card card-agent">
              <div className="floating-icon purple">🤖</div>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Sub-Agents</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Parallel task execution</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats Strip ─── */}
      <section className="stats-strip">
        <div className="stats-inner reveal">
          <div className="stat-item">
            <div className="stat-number">500M+</div>
            <div className="stat-label">Users automation left behind</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">100%</div>
            <div className="stat-label">Local & private by default</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">0</div>
            <div className="stat-label">Lines of code required</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">∞</div>
            <div className="stat-label">Extensible via Skill Marketplace</div>
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section className="section" id="features">
        <div className="section-header reveal">
          <span className="section-label">Core Capabilities</span>
          <h2 className="section-title">
            Everything a Human Can Do.<br />
            <span style={{ color: 'var(--gold-primary)' }}>Automated.</span>
          </h2>
          <p className="section-subtitle">
            ARIA gives your AI a face, identity, emotions, and real computer control — making
            automation accessible to everyone, not just developers.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card reveal">
            <div className="feature-icon gold-bg">🌐</div>
            <h3>Universal Browser Agent</h3>
            <p>ARIA opens any website, navigates like a human, fills forms, books tickets, and scrapes data — all through a real Chromium browser you can watch live.</p>
          </div>

          <div className="feature-card reveal">
            <div className="feature-icon teal-bg">🎭</div>
            <h3>3D Emotional Avatar</h3>
            <p>Not a chatbot icon — a full 3D VRM character with facial expressions, lip-sync, and reactive emotions. ARIA thinks, smiles, and nods as she works.</p>
          </div>

          <div className="feature-card reveal">
            <div className="feature-icon purple-bg">🧠</div>
            <h3>Persistent Memory</h3>
            <p>Three-layer memory: session context, episodic recall via ChromaDB, and a semantic user profile. Tell ARIA your details once — she remembers forever.</p>
          </div>

          <div className="feature-card reveal">
            <div className="feature-icon coral-bg">👋</div>
            <h3>Human-in-the-Loop</h3>
            <p>ARIA never takes sensitive action without your approval. She pauses, asks for missing info, and lets you override any field before proceeding.</p>
          </div>

          <div className="feature-card reveal">
            <div className="feature-icon green-bg">🔬</div>
            <h3>Deep Research Pipeline</h3>
            <p>Multi-step autonomous research: parse queries, parallel-search via Tavily, extract clean text, synthesize findings with citations and confidence scores.</p>
          </div>

          <div className="feature-card reveal">
            <div className="feature-icon gold-bg">🏪</div>
            <h3>Skill Marketplace</h3>
            <p>Browse and install skill plugins — LinkedIn auto-apply, bulk email, certificate generation, and more. Community-powered, infinitely extensible.</p>
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section className="section how-it-works" id="how-it-works">
        <div className="section-header reveal">
          <span className="section-label">Getting Started</span>
          <h2 className="section-title">
            Up and Running in<br />
            <span style={{ color: 'var(--gold-primary)' }}>Under 5 Minutes</span>
          </h2>
          <p className="section-subtitle">
            No APIs, no Python, no configuration. Download, launch, and start talking to your AI agent.
          </p>
        </div>

        <div className="steps-container reveal">
          <div className="step-item">
            <div className="step-number">1</div>
            <div className="step-content">
              <h3>Download & Install</h3>
              <p>One installer for Windows. No dependencies, no terminal commands, no developer setup. Double-click and you're in.</p>
            </div>
          </div>
          <div className="step-item">
            <div className="step-number">2</div>
            <div className="step-content">
              <h3>Meet ARIA</h3>
              <p>Your 3D companion appears on screen. Tell her your name, email, and basics — she'll remember everything for every future task.</p>
            </div>
          </div>
          <div className="step-item">
            <div className="step-number">3</div>
            <div className="step-content">
              <h3>Speak or Type a Command</h3>
              <p>"Book me a train ticket on IRCTC" — "Fill out this hackathon form on Unstop" — "Research the best laptops under 50k" — anything goes.</p>
            </div>
          </div>
          <div className="step-item">
            <div className="step-number">4</div>
            <div className="step-content">
              <h3>Watch Her Work</h3>
              <p>ARIA opens a browser, navigates to the site, fills fields from memory, asks you for unknown info, and completes the task while you watch. You stay in control the whole time.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Avatars ─── */}
      <section className="section characters-section" id="avatars">
        <div className="section-header reveal">
          <span className="section-label">3D Characters</span>
          <h2 className="section-title">
            Choose Your <span style={{ color: 'var(--gold-primary)' }}>AI Companion</span>
          </h2>
          <p className="section-subtitle">
            ARIA isn't just an assistant — she's a character. Pick from our VRM avatar collection
            or import your own. Each skin has a unique personality.
          </p>
        </div>

        <div className="characters-grid reveal">
          <div className="character-card">
            <div className="character-img-3d">
              <CharacterCardScene modelUrl="/model_female.glb" />
            </div>
            <div className="character-info">
              <h4>Kaniko</h4>
              <p>Elegant & composed — the default ARIA personality</p>
              <span className="character-badge">Default Skin</span>
            </div>
          </div>

          <div className="character-card">
            <div className="character-img-3d">
              <CharacterCardScene modelUrl="/model_male.glb" />
            </div>
            <div className="character-info">
              <h4>Kirito</h4>
              <p>Confident & sharp — for a different companion vibe</p>
              <span className="character-badge">Available</span>
            </div>
          </div>

          <div className="character-card">
            <div className="character-img-3d character-coming-soon">
              <CharacterCardScene modelUrl="/model_female.glb" />
              <div className="coming-soon-overlay">Coming Soon</div>
            </div>
            <div className="character-info">
              <h4>Subaru</h4>
              <p>Bold & energetic — adventure-ready personality</p>
              <span className="character-badge">Coming Soon</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Use Cases ─── */}
      <section className="section" id="use-cases">
        <div className="section-header reveal">
          <span className="section-label">Real-World Impact</span>
          <h2 className="section-title">
            Built for <span style={{ color: 'var(--gold-primary)' }}>Real People</span>,<br />
            Not Developers
          </h2>
          <p className="section-subtitle">
            From college students to small business owners — ARIA automates the tedious stuff
            so you can focus on what matters.
          </p>
        </div>

        <div className="use-cases-grid">
          <div className="use-case-card reveal">
            <div className="use-case-icon">📝</div>
            <div>
              <h3>Hackathon Registrations</h3>
              <p>Register for 15 hackathons on Unstop in one command. ARIA fills every form using your saved profile — name, email, college, team details — and pauses only when something's missing.</p>
            </div>
          </div>

          <div className="use-case-card reveal">
            <div className="use-case-icon">🎫</div>
            <div>
              <h3>Ticket Booking</h3>
              <p>IRCTC Tatkal, flight bookings, event registrations — ARIA navigates complex multi-step booking flows, fills passenger details, and waits for your payment confirmation.</p>
            </div>
          </div>

          <div className="use-case-card reveal">
            <div className="use-case-icon">📧</div>
            <div>
              <h3>Bulk Email Campaigns</h3>
              <p>Upload a CSV with names and emails, write one template with variables, and ARIA sends personalized emails to hundreds — with rate limiting and previews.</p>
            </div>
          </div>

          <div className="use-case-card reveal">
            <div className="use-case-icon">🎓</div>
            <div>
              <h3>Certificate Generation</h3>
              <p>Drop a template image and a CSV of names — ARIA generates hundreds of personalized certificates as PDFs, ready to download and distribute.</p>
            </div>
          </div>

          <div className="use-case-card reveal">
            <div className="use-case-icon">🔍</div>
            <div>
              <h3>Deep Web Research</h3>
              <p>Ask ARIA to research any topic. She breaks it into sub-questions, searches multiple sources, cross-references findings, and delivers a structured report with citations.</p>
            </div>
          </div>

          <div className="use-case-card reveal">
            <div className="use-case-icon">🛒</div>
            <div>
              <h3>Price Comparison & Shopping</h3>
              <p>Tell ARIA "find me the cheapest laptop under 50k" and she'll browse Amazon, Flipkart, and more — scraping prices, specs, and reviews into a clean comparison.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Comparison ─── */}
      <section className="section comparison-section" id="comparison">
        <div className="section-header reveal">
          <span className="section-label">Why ARIA</span>
          <h2 className="section-title">
            How We <span style={{ color: 'var(--gold-primary)' }}>Stack Up</span>
          </h2>
        </div>

        <div className="comparison-table-wrap reveal">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th className="highlight">ARIA</th>
                <th>UiPath</th>
                <th>Claude Computer Use</th>
                <th>Rabbit R1</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>No coding required</td>
                <td><span className="check">✓</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="check">✓</span></td>
              </tr>
              <tr>
                <td>Persistent memory</td>
                <td><span className="check">✓</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="cross">✗</span></td>
              </tr>
              <tr>
                <td>Local privacy mode</td>
                <td><span className="check">✓</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="cross">✗</span></td>
              </tr>
              <tr>
                <td>3D personality / avatar</td>
                <td><span className="check">✓</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="cross">⚠</span></td>
              </tr>
              <tr>
                <td>Extensible marketplace</td>
                <td><span className="check">✓</span></td>
                <td><span className="check">✓</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="cross">✗</span></td>
              </tr>
              <tr>
                <td>Uses your own accounts</td>
                <td><span className="check">✓</span></td>
                <td><span className="cross">⚠</span></td>
                <td><span className="cross">⚠</span></td>
                <td><span className="cross">✗</span></td>
              </tr>
              <tr>
                <td>Runs on consumer hardware</td>
                <td><span className="check">✓</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="cross">✗</span></td>
                <td><span className="check">✓</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ─── Download ─── */}
      <section className="section download-section" id="download">
        <div className="section-header reveal">
          <span className="section-label">Get Started</span>
          <h2 className="section-title">
            Download <span style={{ color: 'var(--gold-primary)' }}>ARIA Agent OS</span>
          </h2>
          <p className="section-subtitle">
            Available for all major desktop platforms. One installer, zero setup, instant magic.
          </p>
        </div>

        <div className="download-cards reveal">
          <div className="download-card">
            <span className="download-os-icon">🐧</span>
            <h3>Linux</h3>
            <p className="dl-version">AppImage • v0.1.0-beta</p>
            <button className="download-btn secondary">Download .AppImage</button>
            <span className="coming-soon-tag">Coming Soon</span>
          </div>

          <div className="download-card featured">
            <span className="download-os-icon">🪟</span>
            <h3>Windows</h3>
            <p className="dl-version">Installer • v0.1.0-beta</p>
            <button className="download-btn primary">Download .exe</button>
            <span className="coming-soon-tag">Coming Soon</span>
          </div>

          <div className="download-card">
            <span className="download-os-icon">🍎</span>
            <h3>macOS</h3>
            <p className="dl-version">DMG • v0.1.0-beta</p>
            <button className="download-btn secondary">Download .dmg</button>
            <span className="coming-soon-tag">Coming Soon</span>
          </div>
        </div>
      </section>

      {/* ─── Second Avatar + CTA ─── */}
      <section className="cta-section" id="demo">
        <div className="avatar-showcase">
          <div className="avatar-showcase-glow" />
          <div className="avatar-showcase-3d">
            <BottomAvatarScene />
          </div>
        </div>

        <div className="cta-content">
          <h2>
            Ready to Meet Your<br />
            <span style={{ color: 'var(--gold-primary)' }}>AI Companion?</span>
          </h2>
          <p>
            Join the early access waitlist and be the first to experience
            the future of personal AI automation. No coding. No setup. Just magic.
          </p>

          <div className="cta-input-group">
            <input
              type="email"
              className="cta-email-input"
              placeholder="Enter your email for early access"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button className="btn-primary" onClick={() => { if(email) alert('Thanks! You\'re on the waitlist.'); setEmail('') }}>
              Join Waitlist
            </button>
          </div>

          <div className="cta-actions">
            <a href="mailto:hello@ariaos.dev" className="btn-secondary">
              📅 Book a Demo
            </a>
            <a href="https://github.com/makekush7-netizen/AriaOSAgent" target="_blank" rel="noopener noreferrer" className="btn-secondary">
              ⭐ Star on GitHub
            </a>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <h3>ARIA</h3>
            <p>
              The first consumer-grade desktop AI agent with a 3D personality.
              Built by Team Endeavour for FAR AWAY 2026.
            </p>
          </div>

          <div className="footer-col">
            <h4>Product</h4>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#download">Download</a>
            <a href="#comparison">Comparison</a>
          </div>

          <div className="footer-col">
            <h4>Resources</h4>
            <a href="#">Documentation</a>
            <a href="#">API Reference</a>
            <a href="#">Skill Marketplace</a>
            <a href="#">Changelog</a>
          </div>

          <div className="footer-col">
            <h4>Connect</h4>
            <a href="https://github.com/makekush7-netizen/AriaOSAgent" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="#">Discord</a>
            <a href="#">Twitter</a>
            <a href="mailto:hello@ariaos.dev">Contact</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 ARIA Agent OS — Team Endeavour. All rights reserved.</span>
          <div className="footer-socials">
            <a href="https://github.com/makekush7-netizen/AriaOSAgent" target="_blank" rel="noopener noreferrer" aria-label="GitHub">⌨</a>
            <a href="#" aria-label="Discord">💬</a>
            <a href="#" aria-label="Twitter">𝕏</a>
          </div>
        </div>
      </footer>
    </>
  )
}
