import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const cursorQuery = '(min-width: 48rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function Cursor() {
  const [enabled, setEnabled] = useState(() => window.matchMedia(cursorQuery).matches)

  useEffect(() => {
    const query = window.matchMedia(cursorQuery)
    const update = () => setEnabled(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return enabled ? <Pointer /> : null
}

function Pointer({
  size = 36,
  springFactor = 0.22,
  showDot = true,
  className = '',
}) {
  const [isVisible, setIsVisible] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isClicking, setIsClicking] = useState(false)
  const [cursorText, setCursorText] = useState('')
  const ringRef = useRef(null)
  const dotRef = useRef(null)

  const targetPos = useRef({ x: -100, y: -100 })
  const currentPos = useRef({ x: -100, y: -100 })
  const isInitialized = useRef(false)
  const rafRef = useRef(null)

  // Butter-smooth lerp loop: updates direct DOM hardware transform on GPU compositor thread
  // Zero React re-renders while moving mouse, guaranteeing 60fps/120fps/144fps fluid performance
  useEffect(() => {
    const loop = () => {
      // Smooth lerp for outer follower ring
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * springFactor
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * springFactor

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0) translate(-50%, -50%)`
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetPos.current.x}px, ${targetPos.current.y}px, 0) translate(-50%, -50%)`
      }

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [springFactor])

  // Global mouse & hover tracking
  useEffect(() => {
    const updateInteractiveHover = (x, y) => {
      const target = document.elementFromPoint(x, y)
      if (target && target instanceof Element) {
        const interactive = target.closest(
          'a, button, input, textarea, select, [role="button"], summary, [data-cursor-hover], .cursor-pointer, .cursor-zoom-in, [tabindex]:not([tabindex="-1"])'
        )

        if (interactive) {
          setIsHovered(true)
          const textAttr = interactive.getAttribute('data-cursor-text')
          setCursorText(textAttr || '')
        } else {
          setIsHovered(false)
          setCursorText('')
        }
      } else {
        setIsHovered(false)
        setCursorText('')
      }
    }

    let syncTimer
    const scheduleHoverSync = () => {
      if (!isInitialized.current) return
      requestAnimationFrame(() => {
        updateInteractiveHover(targetPos.current.x, targetPos.current.y)
      })
      window.clearTimeout(syncTimer)
      syncTimer = window.setTimeout(() => {
        updateInteractiveHover(targetPos.current.x, targetPos.current.y)
      }, 40)
    }

    const handleMouseMove = (e) => {
      targetPos.current.x = e.clientX
      targetPos.current.y = e.clientY

      if (!isInitialized.current) {
        isInitialized.current = true
        currentPos.current.x = e.clientX
        currentPos.current.y = e.clientY
      }
      setIsVisible(true)

      updateInteractiveHover(e.clientX, e.clientY)
    }

    const handleScroll = () => {
      if (!isInitialized.current) return
      updateInteractiveHover(targetPos.current.x, targetPos.current.y)
    }

    const handleMouseDown = () => setIsClicking(true)
    const handleMouseUp = () => {
      setIsClicking(false)
      scheduleHoverSync()
    }
    const handleClick = () => scheduleHoverSync()

    const handleMouseLeave = () => {
      setIsVisible(false)
      setIsHovered(false)
      setIsClicking(false)
      setCursorText('')
    }

    const handleMouseEnter = (e) => {
      setIsVisible(true)
      targetPos.current.x = e.clientX
      targetPos.current.y = e.clientY
      currentPos.current.x = e.clientX
      currentPos.current.y = e.clientY
      updateInteractiveHover(e.clientX, e.clientY)
    }

    const handleWindowBlur = () => setIsVisible(false)
    const handleWindowFocus = () => setIsVisible(true)

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('click', handleClick)
    document.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseenter', handleMouseEnter)
    window.addEventListener('blur', handleWindowBlur)
    window.addEventListener('focus', handleWindowFocus)

    return () => {
      window.clearTimeout(syncTimer)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('click', handleClick)
      document.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('mouseenter', handleMouseEnter)
      window.removeEventListener('blur', handleWindowBlur)
      window.removeEventListener('focus', handleWindowFocus)
    }
  }, [])

  const activeScale = isClicking ? 0.8 : cursorText ? 1.6 : isHovered ? 1.45 : 1

  return (
    <>
      {/* Precision center pinpoint dot - gives 1:1 instantaneous click accuracy */}
      {showDot && (
        <div
          ref={dotRef}
          className="fixed top-0 left-0 pointer-events-none z-[100001] will-change-transform"
          style={{ transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)' }}
          aria-hidden="true"
        >
          <div
            className={cn(
              'w-1.5 h-1.5 rounded-full transition-all duration-150 ease-out',
              isVisible
                ? isHovered
                  ? 'opacity-90 scale-75 bg-[#ffffff] shadow-[0_0_8px_#ffffff]'
                  : 'opacity-100 scale-100 bg-[#ffffff] shadow-[0_0_8px_#ffffff]'
                : 'opacity-0 scale-0'
            )}
          />
        </div>
      )}

      {/* Fluid trailing glass ring - smooth lerp physics with glassmorphic glow */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 pointer-events-none z-[100000] will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)' }}
        aria-hidden="true"
      >
        <div
          className={cn(
            'rounded-full backdrop-blur-[3px] flex items-center justify-center transition-all duration-200 ease-out',
            isVisible ? 'opacity-100' : 'opacity-0',
            isClicking
              ? 'bg-[#ffffff]/30 border border-[#ffffff] shadow-[0_0_24px_rgba(255,255,255,0.45)]'
              : isHovered
              ? 'bg-[#ffffff]/15 border border-[#ffffff]/85 shadow-[0_0_24px_rgba(255,255,255,0.25)]'
              : 'bg-[#ffffff]/[0.08] border border-[#a0a0a0]/60 shadow-[0_0_16px_rgba(255,255,255,0.12),inset_0_0_8px_rgba(255,255,255,0.06)]',
            className
          )}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            transform: `scale(${isVisible ? activeScale : 0.3})`,
          }}
        >
          {cursorText && (
            <span className="mono text-[8px] font-bold text-[#ffffff] uppercase tracking-wider select-none animate-in fade-in zoom-in-75 duration-100">
              {cursorText}
            </span>
          )}
        </div>
      </div>
    </>
  )
}

export default Cursor
