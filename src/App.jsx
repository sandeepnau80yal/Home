import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import About from './pages/About'
import Projects from './pages/Projects'
import Contact from './pages/Contact'
import Nav from './components/Nav'
import SiteFooter from './components/SiteFooter'
import { Cursor } from '@/components/ui/cursor'

const WebRunnerGame = lazy(() => import('./pages/WebRunnerGame'))
const sections = ['home', 'about', 'projects', 'contact']

const PortfolioPage = () => {
  const navigate = useNavigate()
  const { hash, key } = useLocation()
  const [activeSection, setActiveSection] = useState('home')
  const programmaticScrollRef = useRef(false)
  const settleTimerRef = useRef(null)

  const getCurrentSection = useCallback(() => {
    const scrollBottom = window.innerHeight + window.scrollY
    const docHeight = document.documentElement.scrollHeight
    if (docHeight > 0 && scrollBottom >= docHeight - 24) {
      return 'contact'
    }

    const activationLine = Math.min(window.innerHeight * 0.35, 240)
    return [...sections].reverse().find((id) => {
      const el = document.getElementById(id)
      return el && el.getBoundingClientRect().top <= activationLine
    })
  }, [])

  const scrollToSection = useCallback(
    (id) => {
      const el = document.getElementById(id)
      if (!el) return

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const behavior = reduceMotion ? 'auto' : 'smooth'

      programmaticScrollRef.current = !reduceMotion
      window.clearTimeout(settleTimerRef.current)
      setActiveSection(id)

      if (id === 'home') {
        window.scrollTo({ top: 0, behavior })
      } else {
        const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY)
        window.scrollTo({ top: targetTop, behavior })
      }

      if (reduceMotion) {
        programmaticScrollRef.current = false
      } else {
        settleTimerRef.current = window.setTimeout(() => {
          programmaticScrollRef.current = false
          const current = getCurrentSection()
          if (current) setActiveSection(current)
        }, 700)
      }
    },
    [getCurrentSection]
  )

  // Active section scroll spy
  useEffect(() => {
    let frame = 0

    const finishProgrammaticScroll = () => {
      if (!programmaticScrollRef.current) return
      programmaticScrollRef.current = false
      window.clearTimeout(settleTimerRef.current)
      const current = getCurrentSection()
      if (current) setActiveSection(current)
    }

    const handleScroll = () => {
      if (programmaticScrollRef.current) {
        window.clearTimeout(settleTimerRef.current)
        settleTimerRef.current = window.setTimeout(finishProgrammaticScroll, 180)
        return
      }

      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const current = getCurrentSection()
        if (current) setActiveSection(current)
      })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('scrollend', finishProgrammaticScroll)

    window.addEventListener('resize', handleScroll)
    const target = hash.slice(1)
    const initialFrame = requestAnimationFrame(() => {
      scrollToSection(sections.includes(target) ? target : 'home')
    })

    return () => {
      cancelAnimationFrame(initialFrame)
      window.removeEventListener('resize', handleScroll)
      cancelAnimationFrame(frame)
      window.clearTimeout(settleTimerRef.current)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('scrollend', finishProgrammaticScroll)
    }
  }, [getCurrentSection, scrollToSection, hash, key])

  return (
    <main className="portfolio relative bg-[#000000] min-h-screen text-[#f0f0f0]">
      {/* Right-docked section navigation */}
      <Nav activeSection={activeSection} onNavigate={(id) => navigate(`/#${id}`)} />

      <section id="home">
        <Home />
      </section>

      <section id="about">
        <About />
      </section>

      <section id="projects">
        <Projects />
      </section>

      <section id="contact">
        <Contact />
      </section>

      <footer className="w-full max-w-[1120px] mx-auto py-6 pb-10 border-t border-[#505050]/50">
        <SiteFooter />
      </footer>
    </main>
  )
}

const WebGamePage = () => {
  const navigate = useNavigate()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  return (
    <Suspense fallback={null}>
      <WebRunnerGame onBack={() => navigate('/')} />
    </Suspense>
  )
}

const App = () => (
  <BrowserRouter>
    <Cursor />
    <Routes>
      <Route path="/" element={<PortfolioPage />} />
      <Route path="/web" element={<WebGamePage />} />
      {sections.map((id) => (
        <Route key={id} path={`/${id}`} element={<Navigate replace to={`/#${id}`} />} />
      ))}
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  </BrowserRouter>
)

export default App
