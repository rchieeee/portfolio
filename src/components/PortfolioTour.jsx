import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { sounds } from '../utils/audio'

const TOUR_STOPS = [
  {
    id: 'projects',
    focusSelector: '#projects .mx-auto.grid',
    pointerSelector: '#projects .apple-glass',
    cursorLabel: '01 · selected work',
    eyebrow: 'selected work',
    title: 'real systems in production.',
    body: 'Hover any macOS window card to fan out real app screens, tap screens for Quick Look, or click a card for its full case study.',
  },
  {
    id: 'stack',
    focusSelector: '#stack',
    pointerSelector: '#stack [role="tablist"]',
    cursorLabel: '02 · tech stack',
    eyebrow: 'technical stack',
    title: 'languages, frameworks & AI.',
    body: 'Switch categories to inspect production frontend, backend, cloud database, and AI vision tools.',
  },
  {
    id: 'architecture',
    focusSelector: '#architecture .grid',
    pointerSelector: '#architecture .apple-segmented',
    cursorLabel: '03 · live systems',
    eyebrow: 'live systems',
    title: 'interactive engineering proofs.',
    body: 'Inspect production code patterns, check live Davao UTC+8 telemetry, and click "simulate" to run the 4-stage AI Execution Pipeline.',
  },
  {
    id: 'experience',
    focusSelector: '#experience',
    pointerSelector: '#experience .apple-glass',
    cursorLabel: '04 · track record',
    eyebrow: 'track record',
    title: 'experience & verified proof.',
    body: 'Review recent engineering roles, client endorsements, and live GitHub contribution activity.',
  },
  {
    id: 'contact',
    focusSelector: '#contact',
    pointerSelector: '#contact .apple-pill-primary',
    cursorLabel: '05 · start a project',
    eyebrow: 'get in touch',
    title: 'ready when you are.',
    body: 'Start a project inquiry, open my Resume/CV, or copy my email directly — typical reply time is under 2 hours.',
  },
]

function clearSpotlight() {
  if (typeof document === 'undefined') return
  document.querySelectorAll('.tour-spotlight-active').forEach((el) => {
    el.classList.remove('tour-spotlight-active')
  })
}

function buildCutoutClipPath({ vw, vh, x, y, w, h, r }) {
  const safeR = Math.max(0, Math.min(r, Math.floor(w / 2), Math.floor(h / 2)))
  return `path(evenodd, 'M 0 0 H ${vw} V ${vh} H 0 Z M ${x + safeR} ${y} H ${x + w - safeR} A ${safeR} ${safeR} 0 0 1 ${x + w} ${y + safeR} V ${y + h - safeR} A ${safeR} ${safeR} 0 0 1 ${x + w - safeR} ${y + h} H ${x + safeR} A ${safeR} ${safeR} 0 0 1 ${x} ${y + h - safeR} V ${y + safeR} A ${safeR} ${safeR} 0 0 1 ${x + safeR} ${y} Z')`
}

function measureTourGeometry(stop) {
  if (typeof window === 'undefined' || !stop) return null

  const vw = window.innerWidth
  const vh = window.innerHeight
  const focusEl =
    document.querySelector(stop.focusSelector) || document.getElementById(stop.id)
  if (!focusEl) return null

  const pointerEl =
    (stop.pointerSelector && document.querySelector(stop.pointerSelector)) || focusEl

  const rect = focusEl.getBoundingClientRect()
  const pRect = pointerEl.getBoundingClientRect()

  const pad = vw < 640 ? 8 : 14
  const minTop = vw < 640 ? 72 : 80
  const maxBottom = Math.max(minTop + 140, vh - (vw < 640 ? 186 : 196))
  const minHeight = 120

  const rawLeft = rect.left - pad
  const rawRight = rect.right + pad
  const rawTop = rect.top - pad
  const rawBottom = rect.bottom + pad

  const x = Math.round(Math.max(8, rawLeft))
  const right = Math.round(Math.min(vw - 8, Math.max(x + 120, rawRight)))
  const w = Math.max(120, right - x)

  const clampedTop = Math.max(minTop, Math.min(maxBottom - minHeight, rawTop))
  const clampedBottom = Math.max(clampedTop + minHeight, Math.min(maxBottom, rawBottom))
  const y = Math.round(clampedTop)
  const h = Math.round(Math.max(minHeight, clampedBottom - clampedTop))
  const r = vw < 640 ? 20 : 24

  const preferredCx = pRect.left + Math.min(pRect.width * 0.52, vw < 640 ? 130 : 210)
  const preferredCy = pRect.top + Math.min(pRect.height * 0.42, 46)

  const cx = Math.round(Math.max(x + 22, Math.min(x + w - 28, preferredCx)))
  const cy = Math.round(Math.max(y + 22, Math.min(y + h - 28, preferredCy)))

  return {
    vw,
    vh,
    x,
    y,
    w,
    h,
    r,
    cx,
    cy,
    flipLeft: cx > vw - 185,
  }
}

export default function PortfolioTour({ stage = 'idle', onAccept, onDismiss }) {
  const [step, setStep] = useState(0)
  const [geometry, setGeometry] = useState(null)

  const syncGeometry = useCallback((activeStop) => {
    const measured = measureTourGeometry(activeStop)
    if (measured) {
      setGeometry(measured)
    }
  }, [])

  // Highlight active tour section, smooth-scroll into view, and lock spotlight cutout + cursor geometry
  useEffect(() => {
    if (stage !== 'active') {
      clearSpotlight()
      setGeometry(null)
      return undefined
    }

    const stop = TOUR_STOPS[step]
    const sectionEl = stop ? document.getElementById(stop.id) : null
    const focusEl =
      (stop?.focusSelector && document.querySelector(stop.focusSelector)) || sectionEl

    clearSpotlight()

    if (sectionEl || focusEl) {
      const target = focusEl || sectionEl
      let revealCursor = target.closest('[data-scroll-reveal]')
      while (revealCursor) {
        revealCursor.classList.add('is-visible')
        revealCursor = revealCursor.parentElement?.closest('[data-scroll-reveal]') || null
      }
      if (sectionEl) {
        sectionEl.classList.add('tour-spotlight-active')
      }

      const scrollOffset = window.innerWidth < 640 ? 84 : 96
      const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - scrollOffset)
      window.scrollTo({ top: y, behavior: 'smooth' })
    }

    syncGeometry(stop)

    let rafId = null
    const startedAt = performance.now()
    const trackDuringScroll = () => {
      syncGeometry(stop)
      if (performance.now() - startedAt < 920) {
        rafId = requestAnimationFrame(trackDuringScroll)
      }
    }
    rafId = requestAnimationFrame(trackDuringScroll)

    const handleViewportUpdate = () => syncGeometry(stop)
    window.addEventListener('scroll', handleViewportUpdate, { passive: true })
    window.addEventListener('resize', handleViewportUpdate, { passive: true })

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', handleViewportUpdate)
      window.removeEventListener('resize', handleViewportUpdate)
      clearSpotlight()
    }
  }, [stage, step, syncGeometry])

  // Keyboard shortcuts during prompt or guided tour
  useEffect(() => {
    if (stage === 'idle') return undefined

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        sounds.play('tick')
        onDismiss?.()
        return
      }
      if (stage === 'active') {
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          sounds.play('tick')
          if (step < TOUR_STOPS.length - 1) {
            setStep((s) => s + 1)
          } else {
            sounds.play('chime')
            onDismiss?.()
          }
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault()
          sounds.play('tick')
          setStep((s) => Math.max(0, s - 1))
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [stage, step, onDismiss])

  if (stage === 'idle') return null

  if (stage === 'prompt') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-tour-prompt-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-md dark:bg-black/60"
        onClick={() => {
          sounds.play('tick')
          onDismiss?.()
        }}
      >
        <div
          className="apple-glass-bar tour-modal-enter relative w-full max-w-[420px] rounded-[30px] p-6 text-[#1d1d1f] shadow-2xl sm:p-7 dark:text-[#f5f5f7]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="inline-flex items-center gap-2 text-[11.5px] font-medium text-[#6e6e73] dark:text-[#a1a1aa]">
            <span className="h-2 w-2 rounded-full bg-[#34c759] shadow-[0_0_8px_rgba(52,199,89,0.65)]" />
            <span>quick walkthrough · ~30s</span>
          </div>

          <h2
            id="portfolio-tour-prompt-title"
            className="mt-3 text-[24px] font-semibold leading-tight tracking-[-0.03em] text-[#1d1d1f] sm:text-[26px] dark:text-[#f5f5f7]"
          >
            want a quick tour?
          </h2>

          <p className="mt-2.5 text-[14.5px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1aa]">
            Follow a spotlighted cursor through selected projects, stack tools, live systems, and how to get in touch.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setStep(0)
                sounds.play('chime')
                onAccept?.()
              }}
              className="apple-pill-primary cursor-pointer px-5 py-2.5 text-[13.5px]"
            >
              yes, start tour
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.play('tick')
                onDismiss?.()
              }}
              className="apple-pill-secondary cursor-pointer px-4.5 py-2.5 text-[13.5px]"
            >
              skip for now
            </button>
          </div>
        </div>
      </div>
    )
  }

  const stop = TOUR_STOPS[step] || TOUR_STOPS[0]
  const isLast = step === TOUR_STOPS.length - 1
  const progressPct = ((step + 1) / TOUR_STOPS.length) * 100

  const tourOverlay = (
    <>
      {/* 1. Dimmed & Frosted Blur Backdrop with Precision Rounded Cutout */}
      <div
        aria-hidden="true"
        data-tour-backdrop="true"
        style={geometry ? { clipPath: buildCutoutClipPath(geometry) } : undefined}
        className="pointer-events-none fixed inset-0 z-[45] bg-[#0a0a0c]/52 backdrop-blur-[6px] transition-opacity duration-300 dark:bg-black/72"
      />

      {/* 2. Luminous Apple Focus Rim Framing the Crisp Cutout */}
      {geometry && (
        <div
          aria-hidden="true"
          data-tour-focus-frame="true"
          style={{
            left: `${geometry.x}px`,
            top: `${geometry.y}px`,
            width: `${geometry.w}px`,
            height: `${geometry.h}px`,
            borderRadius: `${geometry.r}px`,
          }}
          className="tour-focus-frame pointer-events-none fixed z-[46]"
        />
      )}

      {/* 3. Gliding Apple Guide Cursor + Compact Glass Callout Tag */}
      {geometry && (
        <div
          aria-hidden="true"
          data-tour-cursor="true"
          style={{
            transform: `translate3d(${geometry.cx}px, ${geometry.cy}px, 0)`,
            transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="pointer-events-none fixed top-0 left-0 z-[55]"
        >
          {/* Sonar Pulse Ring at Arrow Tip */}
          <span className="tour-cursor-ring absolute top-0 left-0 h-7 w-7 rounded-full border border-white/80 bg-white/25 dark:border-white/75" />

          {/* Crisp macOS Apple Arrow Cursor */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="relative -translate-x-[3px] -translate-y-[2px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
          >
            <path
              d="M4 2L4 18.5L8.2 14.4L11.1 20.6L13.3 19.6L10.4 13.4L15.8 13.4Z"
              fill="#111113"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>

          {/* Floating Liquid Glass Stop Callout */}
          <div
            className={`apple-glass-bar absolute top-5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-[#1d1d1f] shadow-lg dark:text-[#f5f5f7] ${
              geometry.flipLeft ? 'right-1' : 'left-5'
            }`}
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" />
            <span>{stop.cursorLabel}</span>
          </div>
        </div>
      )}

      {/* 4. Floating Liquid Glass Tour Control Dock */}
      <div
        role="dialog"
        aria-label="Guided portfolio tour"
        className="fixed bottom-5 left-1/2 z-[60] w-[calc(100%-1.5rem)] max-w-[460px] -translate-x-1/2 sm:bottom-6"
      >
        <div className="apple-glass-bar tour-modal-enter rounded-[26px] p-4 text-[#1d1d1f] shadow-2xl sm:p-5 dark:text-[#f5f5f7]">
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="apple-glass-well rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[#1d1d1f] tabular-nums dark:text-[#f5f5f7]">
                0{step + 1} / 0{TOUR_STOPS.length}
              </span>
              <span className="text-[11.5px] font-medium text-[#6e6e73] dark:text-[#a1a1aa]">
                {stop.eyebrow}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                sounds.play('tick')
                onDismiss?.()
              }}
              className="cursor-pointer text-[12px] font-medium text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7]"
            >
              skip
            </button>
          </div>

          {/* Thin Monochrome Progress Rail */}
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.1]">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full rounded-full bg-[#1d1d1f] transition-[width] duration-300 ease-out dark:bg-[#f5f5f7]"
            />
          </div>

          {/* Stop Details */}
          <div className="mt-3.5">
            <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              {stop.title}
            </h3>
            <p className="mt-1 text-[13.5px] leading-[1.5] text-[#6e6e73] dark:text-[#a1a1aa]">
              {stop.body}
            </p>
          </div>

          {/* Footer Controls */}
          <div className="mt-4 flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                sounds.play('tick')
                setStep((s) => Math.max(0, s - 1))
              }}
              disabled={step === 0}
              className="apple-pill-secondary cursor-pointer px-3.5 py-1.5 text-[12px] disabled:opacity-40"
            >
              ← back
            </button>

            <div className="flex items-center gap-1.5" role="tablist" aria-label="Tour stops">
              {TOUR_STOPS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={step === idx}
                  aria-label={`Jump to ${item.eyebrow}`}
                  onClick={() => {
                    sounds.play('tick')
                    setStep(idx)
                  }}
                  className={`h-1.5 cursor-pointer rounded-full transition-all ${
                    step === idx
                      ? 'w-5 bg-[#1d1d1f] dark:bg-[#f5f5f7]'
                      : 'w-1.5 bg-black/20 hover:bg-black/40 dark:bg-white/25 dark:hover:bg-white/50'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  sounds.play('chime')
                  onDismiss?.()
                } else {
                  sounds.play('tick')
                  setStep((s) => s + 1)
                }
              }}
              className="apple-pill-primary cursor-pointer px-4 py-1.5 text-[12px]"
            >
              {isLast ? 'finish ✓' : 'next →'}
            </button>
          </div>
        </div>
      </div>
    </>
  )

  if (typeof document === 'undefined') return tourOverlay
  return createPortal(tourOverlay, document.body)
}
