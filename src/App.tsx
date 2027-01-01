import { useEffect, useState } from 'react'
import {
  Atom,
  Braces,
  ChevronRight,
  FlaskConical,
  Github,
  Info,
  LayoutDashboard,
  Moon,
  Network,
  Play,
  Sun,
  TestTube2,
} from 'lucide-react'
import Home from './components/Home'
import Simulator from './components/Simulator'
import AlgorithmLab from './components/AlgorithmLab'
import RecursionTree from './components/RecursionTree'
import ComplexityLab from './components/ComplexityLab'
import TestCenter from './components/TestCenter'

const navItems = [
  { id: 'home', label: 'Home', icon: LayoutDashboard },
  { id: 'simulator', label: 'Simulator', icon: FlaskConical },
  { id: 'algorithm', label: 'Algorithm Lab', icon: Braces },
  { id: 'tree', label: 'Recursion Tree', icon: Network },
  { id: 'complexity', label: 'Complexity Lab', icon: Atom },
  { id: 'tests', label: 'Test Center', icon: TestTube2 },
  { id: 'about', label: 'About', icon: Info },
]

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(
    () => (localStorage.getItem('majorityvote-theme') as 'dark' | 'light') || 'dark',
  )
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('majorityvote-theme', theme)
  }, [theme])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActiveSection(visible.target.id)
      },
      { rootMargin: '-20% 0px -65%', threshold: [0.1, 0.25, 0.5] },
    )
    document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const navigate = (id: string) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('home')} aria-label="Go to home">
          <span className="brand-mark"><span>MV</span></span>
          <span className="brand-copy">
            <strong>MajorityVote</strong>
            <small>STUDIO</small>
          </span>
        </button>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'} aria-label="Primary navigation">
          {navItems.map(({ id, label }) => (
            <button
              key={id}
              className={activeSection === id ? 'nav-link active' : 'nav-link'}
              onClick={() => navigate(id)}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="topbar-actions">
          <button
            className="icon-button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button className="run-button" onClick={() => navigate('simulator')}>
            <Play size={15} fill="currentColor" /> Run Lab
          </button>
          <button
            className="menu-button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <main>
        <section id="home"><Home navigate={navigate} /></section>
        <section id="simulator"><Simulator /></section>
        <section id="algorithm"><AlgorithmLab /></section>
        <section id="tree"><RecursionTree /></section>
        <section id="complexity"><ComplexityLab /></section>
        <section id="tests"><TestCenter /></section>
        <section id="about" className="about-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">About</span>
              <h2>Built for understanding.</h2>
            </div>
          </div>
          <div className="about-grid">
            <p>
              MajorityVote Studio is an educational simulator for exploring strict majority detection.
              It uses fictional candidate labels and does not collect voter identities or provide a secure election system.
            </p>
            <div className="about-actions">
              <a href="https://github.com/rayan-888/majority-votes-micro-project-" target="_blank" rel="noreferrer">
                <Github size={17} /> View source <ChevronRight size={16} />
              </a>
              <button onClick={() => navigate('simulator')}>Open simulator <ChevronRight size={16} /></button>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-brand">
          <span className="brand-mark small"><span>MV</span></span>
          <strong>MajorityVote Studio</strong>
        </div>
        <p>Divide &amp; conquer, made visible.</p>
        <button onClick={() => navigate('home')}>Back to top</button>
      </footer>
    </div>
  )
}
