import { useEffect, useState } from 'react'
import { sounds } from '../utils/audio'

const TOUR_STOPS = [
  {
    id: 'projects',
    eyebrow: 'selected work',
    title: 'real systems in production.',
    body: 'Browse commercial, civic, and AI platforms built end-to-end. Click any card to open its full dedicated case study page.',
  },
  {
    id: 'stack',
    eyebrow: 'technical stack',
    title: 'languages, frameworks & AI.',
    body: 'Filter across frontend, backend, cloud databases, and AI vision tools — plus test project alignment in the Stack Fit checker.',
  },
  {
    id: 'architecture',
    eyebrow: 'live systems',
    title: 'interactive engineering proofs.',
    body: 'Inspect production code patterns, check live Davao UTC+8 telemetry, and click "simulate" to run the 4-stage AI Execution Pipeline.',
  },
  {
    id: 'experience',
    eyebrow: 'track record',
    title: 'experience & verified proof.',
    body: 'Review recent engineering roles, client endorsements, and live GitHub contribution activity.',
  },
  {
    id: 'contact',
    eyebrow: 'get in touch',
    title: 'ready when you are.',
    body: 'Start a project inquiry, grab my resume, or copy my email directly — typical reply time is under 2 hours.',
  },
]

function clearSpotlight() {
  if (typeof document === 'undefined') return
  document.querySelectorAll('.tour-spotlight-active').forEach((el) => {
    el.classList.remove('tour-spotlight-active')
  })
}

export default function PortfolioTour({ stage = 'idle', onAccept, onDismiss }) {
  const [step, setStep] = useState(0)

  // Highlight active tour section & smooth-scroll into view
  useEffect(() => {
    if (stage !== 'active') {
      clearSpotlight()
      return undefined
    }

    const stop = TOUR_STOPS[step]
    const target = stop ? document.getElementById(stop.id) : null
    clearSpotlight()

    if (target) {
      const revealParent = target.closest('[data-scroll-reveal]')
      if (revealParent) {
        revealParent.classList.add('is-visible')
      }
      target.classList.add('tour-spotlight-active')
      const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 96)
      window.scrollTo({ top: y, behavior: 'smooth' })
    }

    return () => {
      clearSpotlight()
    }
  }, [stage, step])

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
          className="apple-glass-bar tour-modal-enter relative w-full max-w-[420px] rounded-[30px] p-6 sm:p-7 text-[#1d1d1f] shadow-2xl dark:text-[#f5f5f7]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="inline-flex items-center gap-2 text-[11.5px] font-medium text-[#6e6e73] dark:text-[#a1a1aa]">
            <span className="h-2 w-2 rounded-full bg-[#34c759] shadow-[0_0_8px_rgba(52,199,89,0.65)]" />
            <span>quick walkthrough · ~30s</span>
          </div>

          <h2
            id="portfolio-tour-prompt-title"
            className="mt-3 text-[24px] sm:text-[26px] font-semibold leading-tight tracking-[-0.03em] text-[#1d1d1f] dark:text-[#f5f5f7]"
          >
            want a quick tour?
          </h2>

          <p className="mt-2.5 text-[14.5px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1aa]">
            Take a quick guided pass through the essentials — selected work, technical stack, live engineering systems, and how to get in touch.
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

  return (
    <div
      role="dialog"
      aria-label="Guided portfolio tour"
      className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-[460px] -translate-x-1/2 sm:bottom-6"
    >
      <div className="apple-glass-bar tour-modal-enter rounded-[26px] p-4 sm:p-5 text-[#1d1d1f] shadow-2xl dark:text-[#f5f5f7]">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="apple-glass-well rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#1d1d1f] dark:text-[#f5f5f7]">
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
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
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
  )
}
