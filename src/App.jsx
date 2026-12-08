import { useCallback, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import About from './pages/About'
import Projects from './pages/Projects'
import Contact from './pages/Contact'
import WebRunnerGame from './pages/WebRunnerGame'
import Nav from './components/Nav'
import SiteFooter from './components/SiteFooter'
import { Cursor } from '@/components/ui/cursor'

const sections = ['home', 'about', 'projects', 'contact']

const PortfolioPage = () => {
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

      if (window.history) {
        window.history.replaceState(null, '', `#${id}`)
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

    const initialHash = window.location.hash.replace('#', '')
    if (sections.includes(initialHash) && initialHash !== 'home') {
      requestAnimationFrame(() => scrollToSection(initialHash))
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' })
      handleScroll()
    }

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(settleTimerRef.current)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('scrollend', finishProgrammaticScroll)
    }
  }, [getCurrentSection, scrollToSection])

  return (
    <main className="relative bg-[#000000] min-h-screen text-[#f0f0f0]">
      {/* Right-docked section navigation */}
      <Nav activeSection={activeSection} onNavigate={scrollToSection} />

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

      <footer className="w-[min(1120px,calc(100%-clamp(2rem,9vw,8rem)))] max-w-full mx-auto py-6 pb-10 border-t border-[#505050]/50">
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

  return <WebRunnerGame onBack={() => navigate('/')} />
}

const RouteScrollReset = () => {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])
  return null
}

const App = () => (
  <BrowserRouter>
    <RouteScrollReset />
    <Cursor />
    <Routes>
      <Route path="/" element={<PortfolioPage />} />
      <Route path="/web" element={<WebGamePage />} />
      <Route path="*" element={<PortfolioPage />} />
    </Routes>
  </BrowserRouter>
)

export default App
