import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { sounds } from '../utils/audio'

const TOUR_STOPS = [
  {
    id: 'projects',
    focusSelector: '#projects .mx-auto.grid',
    eyebrow: 'selected work',
    title: 'real systems in production.',
    body: 'Follow the cursor across live cards, screen previews, and dedicated case studies.',
    waypoints: [
      {
        selector: '#projects .mx-auto.grid > :first-child',
        offset: { xRatio: 0.48, yRatio: 0.36 },
        label: 'archie',
        text: 'Hover a window to fan out real product screens.',
      },
      {
        selector: '#projects .mx-auto.grid > :first-child button.apple-glass-well',
        offset: { xRatio: 0.5, yRatio: 0.5 },
        label: 'archie',
        text: "Tap 'screens' for an instant 4-frame Quick Look.",
      },
      {
        selector: '#projects .mx-auto.grid > :nth-child(2)',
        offset: { xRatio: 0.5, yRatio: 0.42 },
        label: 'archie',
        text: 'Click any project to read its full case study.',
      },
    ],
  },
  {
    id: 'stack',
    focusSelector: '#stack',
    eyebrow: 'technical stack',
    title: 'languages, frameworks & AI.',
    body: 'Switch categories to inspect frontend, backend, cloud databases, and AI tooling.',
    waypoints: [
      {
        selector: '#stack [role="tablist"] button:nth-child(4)',
        offset: { xRatio: 0.5, yRatio: 0.5 },
        label: 'archie',
        text: 'Filter across frontend, backend, cloud & AI.',
      },
      {
        selector: '#stack [role="tabpanel"] .apple-glass:first-child',
        offset: { xRatio: 0.52, yRatio: 0.5 },
        label: 'archie',
        text: 'Battle-tested tools shipped into production daily.',
      },
      {
        selector: '#stack [role="tablist"] button:nth-child(5)',
        offset: { xRatio: 0.5, yRatio: 0.5 },
        label: 'archie',
        text: 'Jump categories to inspect deep AI & vision tools.',
      },
    ],
  },
  {
    id: 'architecture',
    focusSelector: '#architecture .grid',
    eyebrow: 'live systems',
    title: 'interactive engineering proofs.',
    body: 'Inspect production code patterns, Davao live node status, and the 4-stage AI harness.',
    waypoints: [
      {
        selector: '#architecture .apple-segmented',
        offset: { xRatio: 0.5, yRatio: 0.5 },
        label: 'archie',
        text: 'Switch Frontend, Backend & AI harness snippets.',
      },
      {
        selector: '#architecture .lg\\:col-span-4',
        offset: { xRatio: 0.46, yRatio: 0.44 },
        label: 'archie',
        text: 'Live Davao City runtime node telemetry (UTC+8).',
      },
      {
        selector: '#architecture .apple-pill-primary',
        offset: { xRatio: 0.5, yRatio: 0.5 },
        label: 'archie',
        text: 'Run simulate to test the 4-stage AI pipeline.',
      },
    ],
  },
  {
    id: 'experience',
    focusSelector: '#experience',
    eyebrow: 'track record',
    title: 'experience & verified proof.',
    body: 'Review recent engineering roles, client endorsements, and live GitHub activity.',
    waypoints: [
      {
        selector: '#experience .divide-y > :first-child h3',
        offset: { xRatio: 0.36, yRatio: 0.55 },
        label: 'archie',
        text: 'Full-Stack & Generative AI systems engineering.',
      },
      {
        selector: '#experience .divide-y > :nth-child(2) h3',
        offset: { xRatio: 0.36, yRatio: 0.55 },
        label: 'archie',
        text: 'Shipping resilient APIs & fast responsive apps.',
      },
    ],
  },
  {
    id: 'contact',
    focusSelector: '#contact',
    eyebrow: 'get in touch',
    title: 'ready when you are.',
    body: 'Start a project inquiry, open my Resume/CV, or copy my email directly.',
    waypoints: [
      {
        selector: '#contact .apple-pill-primary',
        offset: { xRatio: 0.5, yRatio: 0.5 },
        label: 'archie',
        text: 'Kick off a project — typical reply under 2h.',
      },
      {
        selector: '#contact a[title*="CV"]',
        offset: { xRatio: 0.5, yRatio: 0.5 },
        label: 'archie',
        text: 'View verified Resume / CV on Google Docs.',
      },
      {
        selector: '#contact button',
        offset: { xRatio: 0.5, yRatio: 0.5 },
        label: 'archie',
        text: 'One tap to copy my email address.',
      },
    ],
  },
]

const WAYPOINT_INTERVAL_MS = 2600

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

function measureTourGeometry(stop, subStepIdx = 0) {
  if (typeof window === 'undefined' || !stop) return null

  const vw = window.innerWidth
  const vh = window.innerHeight
  const focusEl =
    document.querySelector(stop.focusSelector) || document.getElementById(stop.id)
  if (!focusEl) return null

  const waypoints = stop.waypoints || []
  const waypoint = waypoints[subStepIdx] || waypoints[0]
  const pointerEl =
    (waypoint?.selector && document.querySelector(waypoint.selector)) || focusEl

  const rect = focusEl.getBoundingClientRect()
  const pRect = pointerEl.getBoundingClientRect()

  const pad = vw < 640 ? 8 : 14
  const minTop = vw < 640 ? 72 : 80
  const maxBottom = Math.max(minTop + 140, vh - (vw < 640 ? 184 : 194))
  const minHeight = 120

  const x = Math.round(Math.max(8, rect.left - pad))
  const right = Math.round(Math.min(vw - 8, Math.max(x + 120, rect.right + pad)))
  const w = Math.max(120, right - x)

  const clampedTop = Math.max(minTop, Math.min(maxBottom - minHeight, rect.top - pad))
  const clampedBottom = Math.max(clampedTop + minHeight, Math.min(maxBottom, rect.bottom + pad))
  const y = Math.round(clampedTop)
  const h = Math.round(Math.max(minHeight, clampedBottom - clampedTop))
  const r = vw < 640 ? 20 : 24

  // Cursor pointer position inside the currently targeted UI element
  const xRatio = waypoint?.offset?.xRatio ?? 0.5
  const yRatio = waypoint?.offset?.yRatio ?? 0.5
  const rawCx = pRect.left + Math.min(pRect.width * xRatio, vw < 640 ? 140 : 230)
  const rawCy = pRect.top + Math.min(pRect.height * yRatio, vw < 640 ? 72 : 96)

  const cx = Math.round(Math.max(x + 22, Math.min(x + w - 26, rawCx)))
  const cy = Math.round(Math.max(y + 22, Math.min(y + h - 26, rawCy)))

  // Focused sub-element highlight frame clamped smoothly inside the spotlight window
  const hasDistinctTarget = pointerEl !== focusEl && pRect.width > 0 && pRect.height > 0
  let targetHighlight = null
  if (hasDistinctTarget) {
    const tPad = 5
    const tx = Math.max(x + 4, Math.round(pRect.left - tPad))
    const ty = Math.max(y + 4, Math.round(pRect.top - tPad))
    const tr = Math.min(x + w - 4, Math.round(pRect.right + tPad))
    const tb = Math.min(y + h - 4, Math.round(pRect.bottom + tPad))
    if (tr - tx >= 24 && tb - ty >= 20) {
      targetHighlight = {
        left: tx,
        top: ty,
        width: tr - tx,
        height: tb - ty,
      }
    }
  }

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
    flipLeft: cx > vw - 245,
    flipUp: cy > vh - 265,
    targetHighlight,
  }
}

export default function PortfolioTour({ stage = 'idle', onAccept, onDismiss }) {
  const [step, setStep] = useState(0)
  const [subStep, setSubStep] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [pulseCount, setPulseCount] = useState(0)
  const [geometry, setGeometry] = useState(null)

  const activeStop = TOUR_STOPS[step] || TOUR_STOPS[0]
  const waypoints = activeStop.waypoints || []
  const safeSubStep = subStep < waypoints.length ? subStep : 0
  const activeWaypoint = waypoints[safeSubStep] || {
    label: 'archie',
    text: activeStop.body,
  }

  const syncGeometry = useCallback((stopObj, wpIdx) => {
    const measured = measureTourGeometry(stopObj, wpIdx)
    if (measured) {
      setGeometry(measured)
    }
  }, [])

  // Reset sub-step when changing tour stop and smooth-scroll target section into spotlight window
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

    syncGeometry(stop, 0)

    let rafId = null
    const startedAt = performance.now()
    const trackDuringScroll = () => {
      syncGeometry(stop, 0)
      if (performance.now() - startedAt < 920) {
        rafId = requestAnimationFrame(trackDuringScroll)
      }
    }
    rafId = requestAnimationFrame(trackDuringScroll)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      clearSpotlight()
    }
  }, [stage, step, syncGeometry])

  // Track sub-step waypoint coordinates on scroll / resize / sub-waypoint advance,
  // and gently bring off-band sub-targets into the spotlight window (especially on compact/mobile viewports).
  useEffect(() => {
    if (stage !== 'active') return undefined
    const stop = TOUR_STOPS[step]
    const waypointsList = stop?.waypoints || []
    const currentWp = waypointsList[safeSubStep] || waypointsList[0]
    const wpEl = currentWp?.selector ? document.querySelector(currentWp.selector) : null

    let rafId = null
    if (wpEl && safeSubStep > 0) {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const safeTop = vw < 640 ? 92 : 104
      const safeBottom = Math.max(safeTop + 120, vh - (vw < 640 ? 210 : 220))
      const wpRect = wpEl.getBoundingClientRect()

      if (wpRect.bottom > safeBottom) {
        const scrollDelta = Math.min(wpRect.top - safeTop, wpRect.bottom - safeBottom + 28)
        if (scrollDelta > 8) {
          window.scrollBy({ top: scrollDelta, behavior: 'smooth' })
        }
      } else if (wpRect.top < safeTop) {
        const scrollDelta = wpRect.top - safeTop - 24
        if (scrollDelta < -8) {
          window.scrollBy({ top: scrollDelta, behavior: 'smooth' })
        }
      }

      const startedAt = performance.now()
      const trackWpScroll = () => {
        syncGeometry(stop, safeSubStep)
        if (performance.now() - startedAt < 720) {
          rafId = requestAnimationFrame(trackWpScroll)
        }
      }
      rafId = requestAnimationFrame(trackWpScroll)
    }

    syncGeometry(stop, safeSubStep)

    const pulseTimer = setTimeout(() => {
      setPulseCount((c) => c + 1)
    }, 380)

    const handleViewportUpdate = () => syncGeometry(stop, safeSubStep)
    window.addEventListener('scroll', handleViewportUpdate, { passive: true })
    window.addEventListener('resize', handleViewportUpdate, { passive: true })

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      clearTimeout(pulseTimer)
      window.removeEventListener('scroll', handleViewportUpdate)
      window.removeEventListener('resize', handleViewportUpdate)
    }
  }, [stage, step, safeSubStep, syncGeometry])

  // Autonomous guide choreography: glides cursor across each stop's waypoints by itself,
  // and optionally advances cleanly across sections while Auto-Guide is enabled.
  useEffect(() => {
    if (stage !== 'active') return undefined

    const wpCount = TOUR_STOPS[step]?.waypoints?.length || 1
    const timer = setTimeout(() => {
      if (safeSubStep + 1 < wpCount) {
        setSubStep((s) => s + 1)
        return
      }

      if (isAutoPlaying && step < TOUR_STOPS.length - 1) {
        sounds.play('tick')
        setSubStep(0)
        setStep((s) => s + 1)
      } else {
        setSubStep(0)
      }
    }, WAYPOINT_INTERVAL_MS)

    return () => clearTimeout(timer)
  }, [stage, step, safeSubStep, isAutoPlaying])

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
          setIsAutoPlaying(false)
          setSubStep(0)
          if (step < TOUR_STOPS.length - 1) {
            setStep((s) => s + 1)
          } else {
            sounds.play('chime')
            onDismiss?.()
          }
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault()
          sounds.play('tick')
          setIsAutoPlaying(false)
          setSubStep(0)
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
            <span>guided walkthrough · auto cursor</span>
          </div>

          <h2
            id="portfolio-tour-prompt-title"
            className="mt-3 text-[24px] font-semibold leading-tight tracking-[-0.03em] text-[#1d1d1f] sm:text-[26px] dark:text-[#f5f5f7]"
          >
            want a quick tour?
          </h2>

          <p className="mt-2.5 text-[14.5px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1aa]">
            Sit back as an interactive guide cursor walks you through shipped projects, stack tools, live AI systems, and contact.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setStep(0)
                setSubStep(0)
                setIsAutoPlaying(true)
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

  const isLast = step === TOUR_STOPS.length - 1
  const progressPct = ((step + 1) / TOUR_STOPS.length) * 100

  const tourOverlay = (
    <>
      {/* 1. Dimmed & Frosted Blur Backdrop with Precision Rounded Cutout */}
      <div
        aria-hidden="true"
        data-tour-backdrop="true"
        style={geometry ? { clipPath: buildCutoutClipPath(geometry) } : undefined}
        className="pointer-events-none fixed inset-0 z-[45] bg-[#0a0a0c]/55 backdrop-blur-[6px] transition-opacity duration-300 dark:bg-black/75"
      />

      {/* 2. Luminous Apple Focus Rim Framing the Crisp Cutout (locked 1:1 to cutout hole) */}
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

      {/* 3. Subtle Focused Sub-Element Halo Box inside the Spotlight */}
      {geometry?.targetHighlight && (
        <motion.div
          aria-hidden="true"
          data-tour-target-highlight="true"
          animate={{
            left: geometry.targetHighlight.left,
            top: geometry.targetHighlight.top,
            width: geometry.targetHighlight.width,
            height: geometry.targetHighlight.height,
          }}
          transition={{ type: 'spring', stiffness: 185, damping: 24, mass: 0.8 }}
          className="tour-target-highlight pointer-events-none fixed z-[47]"
        />
      )}

      {/* 4. Autonomous Self-Moving Apple Guide Cursor + Dark Multiplayer Tooltip Bubble */}
      {geometry && (
        <motion.div
          aria-hidden="true"
          data-tour-cursor="true"
          initial={{ x: geometry.cx, y: geometry.cy, opacity: 0, scale: 0.92 }}
          animate={{ x: geometry.cx, y: geometry.cy, opacity: 1, scale: 1 }}
          transition={{
            x: { type: 'spring', stiffness: 110, damping: 20, mass: 0.9 },
            y: { type: 'spring', stiffness: 110, damping: 20, mass: 0.9 },
            opacity: { duration: 0.25 },
            scale: { duration: 0.25 },
          }}
          className="pointer-events-none fixed top-0 left-0 z-[55]"
        >
          {/* Arrival Tap Sonar Ring at Cursor Tip */}
          <span
            key={pulseCount}
            className="tour-cursor-ring absolute top-0 left-0 h-7 w-7 rounded-full border border-white/85 bg-white/30"
          />

          {/* Crisp Angled Pointer Arrow */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="relative -translate-x-[3px] -translate-y-[2px] drop-shadow-[0_6px_16px_rgba(0,0,0,0.45)]"
          >
            <path
              d="M4 2L4 18.5L8.2 14.4L11.1 20.6L13.3 19.6L10.4 13.4L15.8 13.4Z"
              fill="#111113"
              stroke="#ffffff"
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
          </svg>

          {/* Dark Rounded Speech Bubble (Styled cleanly like Figma/Notion Live Tour Cursors) */}
          <div
            className={`absolute w-max max-w-[232px] ${
              geometry.flipLeft ? 'right-2' : 'left-4'
            } ${geometry.flipUp ? 'bottom-5' : 'top-5'}`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${step}-${safeSubStep}`}
                initial={{ opacity: 0, y: 4, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -3, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-[14px] border border-white/12 bg-[#111113] px-3.5 py-2 text-white shadow-[0_14px_34px_-8px_rgba(0,0,0,0.52)] dark:border-black/10 dark:bg-[#f5f5f7] dark:text-[#09090b]"
              >
                <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-[#a1a1aa] dark:text-[#6e6e73]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34c759]" />
                  <span>{activeWaypoint.label}</span>
                </div>
                <div className="mt-0.5 text-[12px] font-semibold leading-[1.35] whitespace-normal">
                  {activeWaypoint.text}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* 5. Floating Liquid Glass Tour Control Dock */}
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
                {activeStop.eyebrow}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sounds.play('tick')
                  setIsAutoPlaying((prev) => !prev)
                }}
                className="apple-glass-well inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[#1d1d1f] transition-opacity hover:opacity-80 dark:text-[#f5f5f7]"
                title={isAutoPlaying ? 'Pause auto-advance between sections' : 'Resume auto-advance between sections'}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isAutoPlaying ? 'bg-[#34c759]' : 'bg-[#86868b]'
                  }`}
                />
                <span>{isAutoPlaying ? 'auto' : 'paused'}</span>
              </button>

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
              {activeStop.title}
            </h3>
            <p className="mt-1 text-[13.5px] leading-[1.5] text-[#6e6e73] dark:text-[#a1a1aa]">
              {activeStop.body}
            </p>
          </div>

          {/* Footer Controls */}
          <div className="mt-4 flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                sounds.play('tick')
                setIsAutoPlaying(false)
                setSubStep(0)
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
                    setIsAutoPlaying(false)
                    setSubStep(0)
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
                  setIsAutoPlaying(false)
                  setSubStep(0)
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
