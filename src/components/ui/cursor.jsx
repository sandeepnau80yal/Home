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
  size = 30,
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

  useEffect(() => {
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let initialized = false
    let frame = null

    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
    }

    const animate = () => {
      const dx = target.x - current.x
      const dy = target.y - current.y
      const settled = Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1
      current.x = settled ? target.x : current.x + dx * springFactor
      current.y = settled ? target.y : current.y + dy * springFactor

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`
      }
      frame = settled ? null : requestAnimationFrame(animate)
    }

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

    let syncFrame
    let syncTimer
    const scheduleHoverSync = () => {
      if (!initialized) return
      cancelAnimationFrame(syncFrame)
      syncFrame = requestAnimationFrame(() => {
        updateInteractiveHover(target.x, target.y)
      })
      window.clearTimeout(syncTimer)
      syncTimer = window.setTimeout(() => {
        updateInteractiveHover(target.x, target.y)
      }, 40)
    }

    const handleMouseMove = (e) => {
      target.x = e.clientX
      target.y = e.clientY

      if (!initialized) {
        initialized = true
        current.x = e.clientX
        current.y = e.clientY
      }
      if (frame === null) frame = requestAnimationFrame(animate)
      setIsVisible(true)

      updateInteractiveHover(e.clientX, e.clientY)
    }

    const handleScroll = () => {
      if (!initialized) return
      updateInteractiveHover(target.x, target.y)
    }

    const handleMouseDown = () => setIsClicking(true)
    const handleMouseUp = () => {
      setIsClicking(false)
      scheduleHoverSync()
    }
    const handleClick = () => scheduleHoverSync()

    const handleMouseLeave = () => {
      stop()
      initialized = false
      setIsVisible(false)
      setIsHovered(false)
      setIsClicking(false)
      setCursorText('')
    }

    const handleWindowBlur = () => {
      stop()
      setIsVisible(false)
      setIsClicking(false)
    }

    const handleWindowFocus = () => {
      if (initialized) handleMouseMove({ clientX: target.x, clientY: target.y })
    }

    const handleVisibilityChange = () => {
      if (document.hidden) handleWindowBlur()
      else if (document.hasFocus()) handleWindowFocus()
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('click', handleClick)
    document.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseenter', handleMouseMove)
    window.addEventListener('blur', handleWindowBlur)
    window.addEventListener('focus', handleWindowFocus)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      stop()
      cancelAnimationFrame(syncFrame)
      window.clearTimeout(syncTimer)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('click', handleClick)
      document.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('mouseenter', handleMouseMove)
      window.removeEventListener('blur', handleWindowBlur)
      window.removeEventListener('focus', handleWindowFocus)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [springFactor])

  const activeScale = isClicking ? 0.8 : cursorText ? 1.65 : isHovered ? 1.35 : 1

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
            'rounded-full flex items-center justify-center transition-all duration-200 ease-out',
            isVisible ? 'opacity-100' : 'opacity-0',
            cursorText && 'backdrop-blur-md',
            isClicking
              ? 'bg-[#ffffff]/30 border border-[#ffffff] shadow-[0_0_24px_rgba(255,255,255,0.45)]'
              : isHovered
              ? 'bg-[#ffffff]/[0.04] border border-[#ffffff]/85 shadow-[0_0_24px_rgba(255,255,255,0.25)]'
              : 'bg-[#ffffff]/[0.02] border border-[#a0a0a0]/60 shadow-[0_0_16px_rgba(255,255,255,0.12),inset_0_0_8px_rgba(255,255,255,0.06)]',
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
