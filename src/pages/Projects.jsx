import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react'

const projects = [
  {
    id: 'abyss-chat',
    label: '01',
    name: 'AbyssChat',
    stack: 'MERN / REAL-TIME',
    description: 'Ephemeral chat rooms that vanish when empty. No backend persistence — privacy by design.',
    tags: ['React', 'Node.js', 'Express', 'Socket.io'],
    github: 'https://github.com/sandeepnau80yal/AbyssChat',
    live: 'https://abyss.nau80yal.in/',
    media: {
      type: 'gallery',
      images: [
        {
          src: '/images/projects/abyss-chat/01home.png',
          label: 'Home',
          alt: 'AbyssChat home screen with options to create or join a room',
        },
        {
          src: '/images/projects/abyss-chat/02join.png',
          label: 'Join Room',
          alt: 'AbyssChat joining a room with a room code',
        },
        {
          src: '/images/projects/abyss-chat/03pass.png',
          label: 'Password',
          alt: 'AbyssChat room password prompt',
        },
        {
          src: '/images/projects/abyss-chat/04interface.png',
          label: 'Live Room',
          alt: 'AbyssChat live room with messages and participant status',
        },
      ],
    },
  },

  {
    id: 'mc-ec2',
    label: '02',
    name: 'Minecraft EC2',
    stack: 'AWS / EC2',
    description: 'A self-hosted Minecraft server on AWS, configured for ten concurrent players with mods and server tuning.',
    tags: ['AWS', 'Linux', 'EC2', 'DevOps'],
    github: '',
    media: { type: 'single', image: null },
  },

  {
    id: 'saycaster',
    label: '03',
    name: 'SayCaster',
    stack: 'PYTHON / PYGAME',
    description: 'A pseudo-3D raycasting engine built with custom vector math, trigonometric rendering, and fisheye correction.',
    tags: ['Python', 'PyGame', 'Vector Math'],
    github: 'https://github.com/sandeepnau80yal/SayCaster',
    media: {
      type: 'gallery',
      images: [
        {
          src: '/images/projects/saycaster/preview-still.png',
          label: 'Still',
          alt: 'SayCaster raycasting engine screenshot with 2D minimap',
        },
        {
          src: '/images/projects/saycaster/preview.gif',
          poster: '/images/projects/saycaster/preview-still.png',
          isGif: true,
          label: 'Demo GIF',
          alt: 'SayCaster live raycasting demo animation',
        },
      ],
    },
  },

  {
    id: 'oryn-reader',
    label: '04',
    name: 'OrynReader',
    stack: 'JAVASCRIPT / EPUB',
    description: 'A lightweight EPUB reader built in vanilla JavaScript, with a React + Pretext rebuild in progress.',
    tags: ['JavaScript', 'epub.js', 'React'],
    github: 'https://github.com/sandeepnau80yal/OrynReader',
    live: 'https://oryn.nau80yal.in/',
    media: {
      type: 'gallery',
      images: [
        {
          src: '/images/projects/oryn-reader/01home.png',
          label: 'Sign In',
          alt: 'Oryn Reader sign-in screen',
        },
        {
          src: '/images/projects/oryn-reader/02library.png',
          label: 'Library',
          alt: 'Oryn Reader library view with uploaded books',
        },
        {
          src: '/images/projects/oryn-reader/03dark.png',
          label: 'Dark Theme',
          alt: 'Oryn Reader displaying a book in dark theme',
        },
        {
          src: '/images/projects/oryn-reader/04sepia.png',
          label: 'Sepia Theme',
          alt: 'Oryn Reader displaying a book in sepia theme',
        },
      ],
    },
  },
]

// In-memory Blob cache so large GIFs (3.7MB) download at most once and restart from frame 0 instantly.
const EMPTY_SLIDES = []
const gifBlobCache = new Map()
const gifInFlightCache = new Map()

function loadGifBlob(src) {
  const cached = gifBlobCache.get(src)
  if (cached) return Promise.resolve(cached)

  const inFlight = gifInFlightCache.get(src)
  if (inFlight) return inFlight

  const request = fetch(src)
    .then((response) => {
      if (!response.ok) throw new Error(`Failed to load ${src}`)
      return response.blob()
    })
    .then((blob) => {
      gifBlobCache.set(src, blob)
      gifInFlightCache.delete(src)
      return blob
    })
    .catch((err) => {
      gifInFlightCache.delete(src)
      throw err
    })

  gifInFlightCache.set(src, request)
  return request
}

function captureImgFrame(imgElement) {
  if (!imgElement || !imgElement.complete || imgElement.naturalWidth === 0) return null
  try {
    const canvas = document.createElement('canvas')
    canvas.width = imgElement.naturalWidth
    canvas.height = imgElement.naturalHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(imgElement, 0, 0)
    return canvas.toDataURL('image/png')
  } catch {
    return null
  }
}

function preloadAdjacentImages(slides, activeIndex) {
  if (!slides || slides.length <= 1) return
  const neighbors = [
    slides[(activeIndex + 1) % slides.length],
    slides[(activeIndex - 1 + slides.length) % slides.length],
  ]
  neighbors.forEach((slide) => {
    if (slide?.src && !slide.isGif) {
      const img = new Image()
      img.src = slide.src
    }
  })
}

const SlideMedia = ({
  slide,
  isPlaying,
  replaySeed,
  frozenFrame,
  imgRef,
  className = '',
  alt = '',
}) => {
  const [loadedSrc, setLoadedSrc] = useState(null)
  const [errorSrc, setErrorSrc] = useState(null)
  const [gifState, setGifState] = useState({ key: null, objectUrl: null, errorFor: null })
  const activeUrlRef = useRef(null)
  const expectedKey = slide?.isGif ? `${slide.src}::${replaySeed}` : null

  useEffect(() => {
    return () => {
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current)
        activeUrlRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!slide?.isGif || !isPlaying || !expectedKey) return undefined
    if (gifState.key === expectedKey && gifState.objectUrl) return undefined

    let cancelled = false

    loadGifBlob(slide.src)
      .then((blob) => {
        if (cancelled) return
        const nextUrl = URL.createObjectURL(blob)
        const prevUrl = activeUrlRef.current
        activeUrlRef.current = nextUrl
        if (prevUrl) URL.revokeObjectURL(prevUrl)
        setGifState({ key: expectedKey, objectUrl: nextUrl, errorFor: null })
      })
      .catch(() => {
        if (cancelled) return
        setGifState({ key: expectedKey, objectUrl: null, errorFor: slide.src })
      })

    return () => {
      cancelled = true
    }
  }, [slide?.isGif, slide?.src, isPlaying, expectedKey, gifState.key, gifState.objectUrl])

  if (!slide) return null

  if (slide.isGif) {
    const hasReadyBlob = gifState.key === expectedKey && Boolean(gifState.objectUrl)
    const hasFetchError = gifState.errorFor === slide.src
    const isGifLoading = isPlaying && !hasReadyBlob && !hasFetchError

    const activeGifSrc = isPlaying
      ? hasReadyBlob
        ? gifState.objectUrl
        : hasFetchError
          ? slide.src
          : slide.poster || slide.src
      : frozenFrame || slide.poster || slide.src

    const showGifImage = isPlaying && (hasReadyBlob || hasFetchError)

    return (
      <div className="relative w-full h-full flex items-center justify-center">
        {showGifImage ? (
          <img
            key={`${slide.src}-${replaySeed}`}
            ref={imgRef}
            src={activeGifSrc}
            alt={alt}
            decoding="async"
            className={className}
            draggable={false}
          />
        ) : (
          <img
            src={frozenFrame || slide.poster || slide.src}
            alt={alt}
            decoding="async"
            className={className}
            draggable={false}
          />
        )}

        {isGifLoading && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-[#000000]/55 backdrop-blur-[2px] pointer-events-none"
            aria-live="polite"
          >
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#505050]/80 bg-[#000000]/90 text-[#f0f0f0] mono text-[0.65rem] tracking-wider uppercase shadow-lg">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0092cc]" />
              <span>Loading GIF</span>
            </div>
          </div>
        )}
      </div>
    )
  }

  const isImgLoading = loadedSrc !== slide.src && errorSrc !== slide.src

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <img
        ref={imgRef}
        src={slide.src}
        alt={alt}
        decoding="async"
        onLoad={() => setLoadedSrc(slide.src)}
        onError={() => setErrorSrc(slide.src)}
        className={`${className} transition-opacity duration-200 ${isImgLoading ? 'opacity-0' : 'opacity-100'}`}
        draggable={false}
      />

      {isImgLoading && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Loader2 className="w-5 h-5 animate-spin text-[#0092cc]" />
        </div>
      )}
    </div>
  )
}

const ImageViewer = ({
  projectName,
  slides,
  activeIndex,
  onSelectIndex,
  isGifPlaying,
  onToggleGif,
  onReplayGif,
  replaySeed,
  frozenFrame,
  mediaImgRef,
  onClose,
}) => {
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)
  const touchStart = useRef({ x: 0, y: 0 })
  const touchEnd = useRef({ x: 0, y: 0 })

  const activeSlide = slides[activeIndex]
  const hasMultiple = slides.length > 1
  const gifSlideIndex = slides.findIndex((s) => s.isGif)

  const move = useCallback(
    (direction) => {
      onSelectIndex((activeIndex + direction + slides.length) % slides.length)
    },
    [activeIndex, slides.length, onSelectIndex]
  )

  useEffect(() => {
    preloadAdjacentImages(slides, activeIndex)
  }, [slides, activeIndex])

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousBodyOverflow = document.body.style.overflow
    const previousDocOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    closeButtonRef.current?.focus({ preventScroll: true })

    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.documentElement.style.overflow = previousDocOverflow
      previousFocus?.focus?.({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key === 'Tab') {
        const focusables = Array.from(dialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        )).filter((el) => el.getClientRects().length > 0)
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
        return
      }

      if (hasMultiple && (event.key === 'ArrowRight' || event.key === 'ArrowDown')) {
        event.preventDefault()
        move(1)
      } else if (hasMultiple && (event.key === 'ArrowLeft' || event.key === 'ArrowUp')) {
        event.preventDefault()
        move(-1)
      } else if (hasMultiple && event.key === 'Home') {
        event.preventDefault()
        onSelectIndex(0)
      } else if (hasMultiple && event.key === 'End') {
        event.preventDefault()
        onSelectIndex(slides.length - 1)
      } else if (activeSlide?.isGif && event.key === ' ' && !event.target.closest('button')) {
        event.preventDefault()
        onToggleGif()
      } else if (activeSlide?.isGif && (event.key === 'r' || event.key === 'R')) {
        event.preventDefault()
        onReplayGif()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose, hasMultiple, move, onSelectIndex, slides.length, activeSlide?.isGif, onToggleGif, onReplayGif])

  const handleTouchStart = (e) => {
    const touch = e.targetTouches[0]
    touchStart.current = { x: touch.clientX, y: touch.clientY }
    touchEnd.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchMove = (e) => {
    const touch = e.targetTouches[0]
    touchEnd.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = () => {
    if (!hasMultiple) return
    const dx = touchStart.current.x - touchEnd.current.x
    const dy = touchStart.current.y - touchEnd.current.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      move(dx > 0 ? 1 : -1)
    }
  }

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${projectName} media viewer`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="fixed z-[9990] inset-0 h-[100dvh] w-full grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-3 p-3 sm:p-5 md:p-7 bg-[#000000]/95 backdrop-blur-xl select-none"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 w-full max-w-7xl mx-auto z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="mono text-xs md:text-sm text-[#ffffff] font-semibold truncate">{projectName}</span>
          {hasMultiple && (
            <span
              className="mono text-[0.68rem] text-[#0092cc] bg-[#087099]/15 px-2.5 py-0.5 rounded border border-[#087099]/60 shrink-0"
              aria-live="polite"
            >
              {String(activeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
          )}
          {activeSlide?.label && (
            <span className="hidden sm:inline-block mono text-[0.68rem] text-[#a0a0a0] truncate">
              · {activeSlide.label}
            </span>
          )}
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close image viewer"
          data-cursor-hover
          data-cursor-text="CLOSE"
          className="w-10 h-10 rounded-full border border-[#505050] bg-[#000000]/90 text-[#f0f0f0] flex items-center justify-center hover:bg-[#ffffff] hover:text-[#000000] hover:border-[#ffffff] transition-all outline-none shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Stage Grid (Desktop Prev/Next sit cleanly outside the image) */}
      <div
        className="w-full max-w-7xl mx-auto min-h-0 h-full grid grid-cols-1 sm:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 md:gap-5"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
        {hasMultiple ? (
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous slide"
            data-cursor-hover
            data-cursor-text="PREV"
            className="hidden sm:flex w-11 h-11 rounded-full border border-[#505050] bg-[#000000]/90 text-[#f0f0f0] items-center justify-center hover:bg-[#ffffff] hover:text-[#000000] hover:border-[#ffffff] transition-all shadow-2xl outline-none shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : (
          <div className="hidden sm:block" />
        )}

        <div
          className="relative min-w-0 min-h-0 w-full h-full flex items-center justify-center"
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <SlideMedia
            slide={activeSlide}
            isPlaying={isGifPlaying}
            replaySeed={replaySeed}
            frozenFrame={frozenFrame}
            imgRef={mediaImgRef}
            alt={activeSlide?.alt || `${projectName} screenshot`}
            className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg border border-[#505050]/40 bg-[#050505] shadow-2xl"
          />
        </div>

        {hasMultiple ? (
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next slide"
            data-cursor-hover
            data-cursor-text="NEXT"
            className="hidden sm:flex w-11 h-11 rounded-full border border-[#505050] bg-[#000000]/90 text-[#f0f0f0] items-center justify-center hover:bg-[#ffffff] hover:text-[#000000] hover:border-[#ffffff] transition-all shadow-2xl outline-none shrink-0"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : (
          <div className="hidden sm:block" />
        )}
      </div>

      {/* Bottom Dock: Caption, GIF Playback Controls, Mobile Prev/Next, and Thumbnail Strip */}
      <div className="flex flex-col items-center gap-2.5 w-full max-w-5xl mx-auto z-20">
        {activeSlide?.alt && (
          <p className="text-center text-xs text-[#a0a0a0] max-w-full sm:max-w-2xl truncate px-2">
            {activeSlide.alt}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {/* Mobile Prev / Next controls */}
          {hasMultiple && (
            <div className="flex sm:hidden items-center gap-1.5 p-1 rounded-full bg-[#000000]/90 border border-[#505050]/70">
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Previous slide"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#f0f0f0] hover:bg-[#ffffff] hover:text-[#000000] transition-colors outline-none"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Next slide"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#f0f0f0] hover:bg-[#ffffff] hover:text-[#000000] transition-colors outline-none"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* GIF Navigation / Playback Controls */}
          {activeSlide?.isGif ? (
            <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#000000]/90 border border-[#087099]/60">
              <button
                type="button"
                onClick={onToggleGif}
                data-cursor-hover
                data-cursor-text={isGifPlaying ? 'PAUSE' : 'PLAY'}
                aria-label={isGifPlaying ? 'Pause GIF animation' : 'Play GIF animation'}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0092cc] text-[#000000] hover:bg-[#ffffff] font-semibold mono text-[0.66rem] uppercase tracking-wider transition-colors outline-none"
              >
                {isGifPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isGifPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={onReplayGif}
                data-cursor-hover
                data-cursor-text="REPLAY"
                aria-label="Restart GIF animation from frame 1"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[#f0f0f0] hover:bg-[#ffffff]/10 mono text-[0.66rem] uppercase tracking-wider transition-colors outline-none"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden xs:inline">Restart</span>
              </button>
              <span className="flex items-center gap-1.5 px-2 mono text-[0.62rem] text-[#a0a0a0] uppercase">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isGifPlaying ? 'bg-[#0092cc] animate-pulse' : 'bg-[#505050]'
                  }`}
                />
                {isGifPlaying ? 'GIF' : 'PAUSED'}
              </span>
            </div>
          ) : (
            gifSlideIndex >= 0 && (
              <button
                type="button"
                onClick={() => {
                  onSelectIndex(gifSlideIndex)
                  if (!isGifPlaying) onToggleGif(true)
                }}
                data-cursor-hover
                data-cursor-text="GIF"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#087099]/70 bg-[#000000]/90 text-[#0092cc] hover:bg-[#0092cc] hover:text-[#000000] mono text-[0.66rem] font-semibold uppercase tracking-wider transition-colors outline-none"
              >
                <Play className="w-3 h-3" />
                <span>Play GIF Demo</span>
              </button>
            )
          )}

          {/* Clickable Thumbnail Strip */}
          {hasMultiple && (
            <div
              className="flex items-center gap-1.5 p-1 rounded-xl bg-[#000000]/90 border border-[#505050]/60 backdrop-blur-md overflow-x-auto max-w-full"
              role="tablist"
              aria-label={`${projectName} slide thumbnails`}
            >
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex
                return (
                  <button
                    key={slide.src}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectIndex(idx)}
                    title={slide.label || slide.alt}
                    aria-label={`View slide ${idx + 1}${slide.label ? `: ${slide.label}` : ''}`}
                    data-cursor-hover
                    className={`relative shrink-0 w-12 h-8 sm:w-14 sm:h-9 rounded-md overflow-hidden border transition-all outline-none bg-[#050505] ${
                      isActive
                        ? 'border-[#0092cc] ring-1 ring-[#0092cc]/70 opacity-100 scale-[1.03]'
                        : 'border-[#505050]/60 opacity-55 hover:opacity-100 hover:border-[#ffffff]/60'
                    }`}
                  >
                    <img
                      src={slide.poster || slide.src}
                      alt=""
                      className="w-full h-full object-contain"
                      draggable={false}
                    />
                    {slide.isGif && (
                      <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-[#000000]/90 border border-[#087099]/70 text-[#0092cc] mono text-[0.48rem] leading-tight font-bold">
                        GIF
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}

const ProjectGallery = ({
  project,
  images,
  activeIndex,
  onSelectIndex,
  isGifPlaying,
  pausedByModal,
  onToggleGif,
  onReplayGif,
  replaySeed,
  frozenFrame,
  mediaImgRef,
  onOpen,
}) => {
  const touchStart = useRef({ x: 0, y: 0 })
  const touchEnd = useRef({ x: 0, y: 0 })
  const didSwipe = useRef(false)

  const activeImage = images[activeIndex]
  const showControls = images.length > 1
  const gifSlideIndex = images.findIndex((s) => s.isGif)

  const move = useCallback(
    (direction) => {
      onSelectIndex((activeIndex + direction + images.length) % images.length)
    },
    [activeIndex, images.length, onSelectIndex]
  )

  useEffect(() => {
    preloadAdjacentImages(images, activeIndex)
  }, [images, activeIndex])

  const handleTouchStart = (e) => {
    didSwipe.current = false
    const touch = e.targetTouches[0]
    touchStart.current = { x: touch.clientX, y: touch.clientY }
    touchEnd.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchMove = (e) => {
    const touch = e.targetTouches[0]
    touchEnd.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = () => {
    if (!showControls) return
    const dx = touchStart.current.x - touchEnd.current.x
    const dy = touchStart.current.y - touchEnd.current.y
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      didSwipe.current = true
      move(dx > 0 ? 1 : -1)
    }
  }

  const handleKeyDown = (e) => {
    if (!showControls) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      move(-1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      move(1)
    }
  }

  return (
    <div
      className="relative group/gallery flex h-56 sm:h-60 md:h-64 w-full items-center justify-center overflow-hidden rounded-lg border border-[#505050]/60 bg-[#050505]"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
    >
      {/* Main clickable viewport to open fullscreen viewer */}
      <button
        className="absolute inset-0 block w-full h-full p-2 pb-10 border-0 bg-transparent cursor-zoom-in focus-visible:z-10 outline-none"
        type="button"
        data-cursor-hover
        data-cursor-text="VIEW"
        onClick={() => {
          if (didSwipe.current) {
            didSwipe.current = false
            return
          }
          onOpen()
        }}
        aria-label={`Open ${project.name} media fullscreen: ${activeImage?.alt || 'preview'}`}
      >
        <SlideMedia
          slide={activeImage}
          isPlaying={isGifPlaying && !pausedByModal}
          replaySeed={replaySeed}
          frozenFrame={frozenFrame}
          imgRef={pausedByModal ? undefined : mediaImgRef}
          alt=""
          className="block max-w-full max-h-full w-auto h-auto object-contain rounded transition-transform duration-300 group-hover/gallery:scale-[1.015]"
        />
      </button>

      {/* Edge Prev / Next Arrows (visible on touch, fade in cleanly on desktop hover/focus) */}
      {showControls && (
        <>
          <button
            type="button"
            className="absolute left-2 top-[44%] -translate-y-1/2 z-10 w-8 h-8 rounded-full border border-[#505050]/80 bg-[#000000]/85 text-[#f0f0f0] flex items-center justify-center opacity-85 md:pointer-fine:opacity-0 md:group-hover/gallery:opacity-100 md:group-focus-within/gallery:opacity-100 hover:bg-[#ffffff] hover:text-[#000000] hover:border-[#ffffff] transition-all shadow-lg outline-none"
            aria-label={`Previous ${project.name} slide`}
            data-cursor-hover
            data-cursor-text="PREV"
            onClick={(e) => {
              e.stopPropagation()
              move(-1)
            }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            className="absolute right-2 top-[44%] -translate-y-1/2 z-10 w-8 h-8 rounded-full border border-[#505050]/80 bg-[#000000]/85 text-[#f0f0f0] flex items-center justify-center opacity-85 md:pointer-fine:opacity-0 md:group-hover/gallery:opacity-100 md:group-focus-within/gallery:opacity-100 hover:bg-[#ffffff] hover:text-[#000000] hover:border-[#ffffff] transition-all shadow-lg outline-none"
            aria-label={`Next ${project.name} slide`}
            data-cursor-hover
            data-cursor-text="NEXT"
            onClick={(e) => {
              e.stopPropagation()
              move(1)
            }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Unified Bottom Control Bar (no duplicate arrows) */}
      <div
        className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-2 px-2.5 py-2 bg-gradient-to-t from-[#000000]/95 via-[#000000]/80 to-transparent"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: GIF Quick Play / Pause / Restart OR current slide label */}
        <div className="flex items-center gap-1.5 min-w-0">
          {activeImage?.isGif ? (
            <>
              <button
                type="button"
                onClick={onToggleGif}
                data-cursor-hover
                data-cursor-text={isGifPlaying ? 'PAUSE' : 'PLAY'}
                aria-label={isGifPlaying ? 'Pause GIF demo' : 'Play GIF demo'}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0092cc] text-[#000000] hover:bg-[#ffffff] mono text-[0.6rem] font-semibold uppercase tracking-wider transition-colors outline-none"
              >
                {isGifPlaying ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
                <span>{isGifPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={onReplayGif}
                data-cursor-hover
                data-cursor-text="REPLAY"
                aria-label="Restart GIF demo"
                className="w-6 h-6 rounded-full border border-[#505050]/80 bg-[#000000]/90 text-[#f0f0f0] hover:bg-[#ffffff] hover:text-[#000000] flex items-center justify-center transition-colors outline-none"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <span className="hidden min-[480px]:flex items-center gap-1 mono text-[0.58rem] text-[#a0a0a0] uppercase">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isGifPlaying ? 'bg-[#0092cc] animate-pulse' : 'bg-[#505050]'
                  }`}
                />
                {isGifPlaying ? 'GIF' : 'PAUSED'}
              </span>
            </>
          ) : gifSlideIndex >= 0 ? (
            <button
              type="button"
              onClick={() => {
                onSelectIndex(gifSlideIndex)
                if (!isGifPlaying) onToggleGif(true)
              }}
              data-cursor-hover
              data-cursor-text="GIF"
              aria-label="Switch to animated GIF demo and play"
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-[#087099]/70 bg-[#000000]/90 text-[#0092cc] hover:bg-[#0092cc] hover:text-[#000000] mono text-[0.6rem] font-semibold uppercase tracking-wider transition-colors outline-none"
            >
              <Play className="w-2.5 h-2.5" />
              <span>Play GIF</span>
            </button>
          ) : (
            activeImage?.label && (
              <span className="mono text-[0.62rem] text-[#a0a0a0] truncate pl-0.5">
                {activeImage.label}
              </span>
            )
          )}
        </div>

        {/* Right: Clickable slide dots, counter & fullscreen trigger */}
        <div className="flex items-center gap-2 shrink-0">
          {showControls && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-[#505050]/70 bg-[#000000]/90">
              <div className="flex items-center gap-1">
                {images.map((slide, idx) => (
                  <button
                    key={slide.src}
                    type="button"
                    onClick={() => onSelectIndex(idx)}
                    aria-label={`Show slide ${idx + 1}${slide.label ? `: ${slide.label}` : ''}`}
                    data-cursor-hover
                    className={`h-1.5 rounded-full transition-all outline-none ${
                      idx === activeIndex
                        ? 'w-4 bg-[#0092cc]'
                        : 'w-1.5 bg-[#505050] hover:bg-[#a0a0a0]'
                    }`}
                  />
                ))}
              </div>
              <span className="mono text-[0.6rem] text-[#a0a0a0] select-none pl-1 border-l border-[#505050]/60" aria-live="polite">
                {activeIndex + 1}/{images.length}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onOpen}
            aria-label={`Expand ${project.name} viewer`}
            data-cursor-hover
            data-cursor-text="VIEW"
            className="w-6 h-6 rounded-md border border-[#505050]/70 bg-[#000000]/90 text-[#a0a0a0] hover:text-[#ffffff] hover:border-[#ffffff] flex items-center justify-center transition-colors outline-none"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  )
}

const MinecraftPreview = () => (
  <div
    className="relative flex items-center justify-evenly w-full h-56 sm:h-60 md:h-64 rounded-lg border border-[#505050]/60 bg-[#050505] p-4"
    role="img"
    aria-label="Concept diagram of a Minecraft server running on an EC2 instance"
  >
    <span className="relative z-10 flex flex-col items-center gap-1 p-2.5 rounded-md border border-[#505050] bg-[#000000] text-[#a0a0a0] mono text-[0.56rem]">
      PLAYERS <b className="text-[#ffffff] text-lg">10</b>
    </span>
    <span className="absolute left-[26%] right-[26%] h-px bg-[#505050]" />
    <span className="relative z-10 flex flex-col gap-1 p-2.5 rounded-md border border-[#505050] bg-[#000000] text-[#a0a0a0] mono text-[0.56rem]">
      <i className="text-[#0092cc] not-italic">◆</i>
      <b className="text-[#ffffff] text-xs">EC2 INSTANCE</b>
      <small className="text-[#087099] text-[0.5rem] font-medium">MINECRAFT · MODDED</small>
    </span>
    <span className="absolute right-2.5 bottom-2.5 text-[#087099] mono text-[0.55rem] font-medium">AWS / EC2</span>
  </div>
)

const ProjectCard = ({ project }) => {
  const [viewerOpen, setViewerOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isGifPlaying, setIsGifPlaying] = useState(true)
  const [replaySeed, setReplaySeed] = useState(0)
  const [frozenFrame, setFrozenFrame] = useState(null)
  const mediaImgRef = useRef(null)

  const slides = project.media?.type === 'gallery' ? project.media.images : EMPTY_SLIDES
  const hasGallery = slides.length > 0

  const handleSelectIndex = useCallback(
    (nextIndex) => {
      setActiveIndex(nextIndex)
      setFrozenFrame(null)
      if (slides[nextIndex]?.isGif) {
        setIsGifPlaying(true)
      }
    },
    [slides]
  )

  const handleToggleGif = useCallback(
    (forceState) => {
      const nextPlaying = typeof forceState === 'boolean' ? forceState : !isGifPlaying
      if (!nextPlaying) {
        const snapshot = captureImgFrame(mediaImgRef.current)
        if (snapshot) setFrozenFrame(snapshot)
      } else {
        setFrozenFrame(null)
      }
      setIsGifPlaying(nextPlaying)
    },
    [isGifPlaying]
  )

  const handleReplayGif = useCallback(() => {
    setFrozenFrame(null)
    setReplaySeed((seed) => seed + 1)
    setIsGifPlaying(true)
  }, [])

  const openViewer = useCallback(() => setViewerOpen(true), [])
  const closeViewer = useCallback(() => setViewerOpen(false), [])

  return (
    <>
      <article className="relative rounded-[10px] border border-[#505050]/60 bg-[#000000] shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_8px_30px_rgba(0,0,0,0.45)] transition-colors duration-200 hover:border-[#ffffff]/60 p-3 min-[400px]:p-5 md:p-7 grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.95fr)] gap-5 lg:gap-x-8 lg:gap-y-6 items-start w-full">
        <div className="lg:col-start-1 lg:row-start-1">
          <div className="flex items-center justify-between gap-4 w-full">
            <span className="mono text-[0.68rem] tracking-[0.13em] text-[#087099] uppercase font-medium">
              PROJECT / <span className="text-[#0092cc] font-semibold">{project.label}</span>
            </span>
            <span className="mono text-[0.68rem] tracking-[0.13em] text-[#087099] uppercase text-right font-medium">
              {project.stack}
            </span>
          </div>

          <h3 className="m-0 mt-3 font-bold text-[#ffffff] text-[clamp(1.45rem,2.5vw,1.9rem)] tracking-[-0.045em]">
            {project.name}
          </h3>
          <p className="mt-2 text-[#a0a0a0] text-[0.9rem] leading-[1.75]">{project.description}</p>
        </div>

        {/* Single preview instance across mobile and desktop */}
        <div className="w-full lg:col-start-2 lg:row-start-1 lg:row-span-2 self-center">
          {hasGallery ? (
            <ProjectGallery
              project={project}
              images={slides}
              activeIndex={activeIndex}
              onSelectIndex={handleSelectIndex}
              isGifPlaying={isGifPlaying}
              pausedByModal={viewerOpen}
              onToggleGif={handleToggleGif}
              onReplayGif={handleReplayGif}
              replaySeed={replaySeed}
              frozenFrame={frozenFrame}
              mediaImgRef={mediaImgRef}
              onOpen={openViewer}
            />
          ) : (
            <MinecraftPreview />
          )}
        </div>

        <div className="lg:col-start-1 lg:row-start-2 lg:self-end flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#505050]/40 w-full">
          <div className="flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 rounded border border-[#505050]/70 bg-[#505050]/15 text-[#a0a0a0] hover:border-[#ffffff] hover:text-[#ffffff] transition-colors mono text-[0.62rem]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs">
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-hover
                className="text-[#a0a0a0] hover:text-[#ffffff] transition-colors duration-150"
              >
                Live site ↗
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-hover
                className="text-[#a0a0a0] hover:text-[#ffffff] transition-colors duration-150"
              >
                Source ↗
              </a>
            )}
            {project.id === 'mc-ec2' && (
              <details className="text-[#a0a0a0] text-xs">
                <summary className="cursor-pointer list-none hover:text-[#ffffff] transition-colors" data-cursor-hover>
                  Server notes <span aria-hidden="true">＋</span>
                </summary>
                <p className="max-w-[24rem] mt-2 text-[#a0a0a0] text-xs leading-relaxed">
                  Self-hosted on AWS EC2 and configured for ten concurrent players, with mods and server tuning.
                </p>
              </details>
            )}
          </div>
        </div>
      </article>

      {viewerOpen && hasGallery && (
        <ImageViewer
          projectName={project.name}
          slides={slides}
          activeIndex={activeIndex}
          onSelectIndex={handleSelectIndex}
          isGifPlaying={isGifPlaying}
          onToggleGif={handleToggleGif}
          onReplayGif={handleReplayGif}
          replaySeed={replaySeed}
          frozenFrame={frozenFrame}
          mediaImgRef={mediaImgRef}
          onClose={closeViewer}
        />
      )}
    </>
  )
}

const Projects = () => (
  <div className="w-full max-w-[1120px] min-h-screen mx-auto py-20 md:py-28">
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-14">
      <div>
        <p className="mono text-[0.68rem] tracking-[0.13em] text-[#087099] font-medium uppercase mb-3">02 / Selected work</p>
        <h2 className="m-0 font-bold tracking-[-0.065em] text-[#ffffff] text-[clamp(2.6rem,6vw,4.6rem)] leading-[1.03]">
          Ideas,<br /><span className="text-[#0092cc]">made real.</span>
        </h2>
      </div>
    </header>

    <div className="flex flex-col gap-5 md:gap-6 w-full">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  </div>
)

export default Projects
