import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { sounds } from '../utils/audio'
import Magnetic from './Magnetic'

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const RING_RADIUS = 9
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const HEART_PATH =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'

function OdometerCount({ value, isLoaded, fast }) {
  const [prefersReduced, setPrefersReduced] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setPrefersReduced(mq.matches)
    sync()
    mq.addEventListener?.('change', sync)
    return () => mq.removeEventListener?.('change', sync)
  }, [])

  if (!isLoaded) {
    return <span className="font-semibold tracking-[-0.02em] tabular-nums">—</span>
  }

  const formatted = Math.max(0, Number(value) || 0).toLocaleString()

  if (prefersReduced) {
    return <span className="font-semibold tracking-[-0.02em] tabular-nums">{formatted}</span>
  }

  const chars = formatted.split('')

  return (
    <span className="inline-flex items-center font-semibold tracking-[-0.02em] tabular-nums">
      <span className="sr-only">{formatted}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {chars.map((ch, idx) => {
          const fromRight = chars.length - idx
          const isDigit = ch >= '0' && ch <= '9'
          if (!isDigit) {
            return (
              <span
                key={`sep-${fromRight}`}
                className="inline-block h-[1.25em] leading-[1.25em]"
              >
                {ch}
              </span>
            )
          }

          return (
            <span
              key={`d-${fromRight}`}
              className="inline-flex h-[1.25em] items-start overflow-hidden align-top tabular-nums"
            >
              <span
                className={`flex h-[12.5em] shrink-0 flex-col leading-[1.25em] transition-transform ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  fast ? 'duration-150' : 'duration-300'
                }`}
                style={{
                  transform: `translate3d(0, -${Number(ch) * 1.25}em, 0)`,
                  willChange: 'transform',
                }}
              >
                {DIGITS.map((d) => (
                  <span
                    key={d}
                    className="block h-[1.25em] shrink-0 text-center leading-[1.25em]"
                  >
                    {d}
                  </span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}

export default function CommendFloatingPill({ commendState, hidden = false, visible = true }) {
  const [isHolding, setIsHolding] = useState(false)
  const [holdTicks, setHoldTicks] = useState(0)
  const [isTooltipOpen, setIsTooltipOpen] = useState(false)
  const [sessionLikes, setSessionLikes] = useState(0)
  const [ripples, setRipples] = useState([])
  const [floatingHearts, setFloatingHearts] = useState([])
  const [glintKey, setGlintKey] = useState(0)

  const streakRef = useRef(0)
  const sessionLikesRef = useRef(0)
  const isHoveredRef = useRef(false)
  const holdTicksRef = useRef(0)
  const latestCountRef = useRef(commendState?.count ?? 0)
  const heartRef = useRef(null)
  const heartTlRef = useRef(null)
  const tiltRef = useRef(null)
  const sheenRef = useRef(null)
  const holdTimeoutRef = useRef(null)
  const touchHideTimerRef = useRef(null)
  const streakResetRef = useRef(null)
  const pointerResetTimeoutRef = useRef(null)
  const rippleTimersRef = useRef(new Set())
  const heartTimersRef = useRef(new Set())
  const pointerHandledRef = useRef(false)
  const triggerCommendRef = useRef(commendState?.triggerCommend)

  useEffect(() => {
    triggerCommendRef.current = commendState?.triggerCommend
  }, [commendState?.triggerCommend])

  useEffect(() => {
    latestCountRef.current = commendState?.count ?? 0
  }, [commendState?.count])

  const triggerHeartbeat = useCallback((fromHold = false, isMilestone = false) => {
    const el = heartRef.current
    if (!el || typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    if (heartTlRef.current) {
      heartTlRef.current.kill()
      heartTlRef.current = null
    }

    if (fromHold && !isMilestone) {
      gsap.fromTo(
        el,
        { scale: 0.88 },
        {
          scale: 1.18,
          duration: 0.11,
          ease: 'back.out(1.8)',
          force3D: true,
          overwrite: 'auto',
        }
      )
      return
    }

    const tl = gsap.timeline()
    tl.to(el, { scale: 0.82, duration: 0.06, ease: 'power2.in', force3D: true })
      .to(el, {
        scale: isMilestone ? 1.34 : 1.26,
        duration: 0.14,
        ease: 'back.out(2.2)',
        force3D: true,
      })
      .to(el, { scale: 0.96, duration: 0.09, ease: 'power2.inOut', force3D: true })
      .to(el, { scale: 1.13, duration: 0.11, ease: 'power2.out', force3D: true })
      .to(el, { scale: 1, duration: 0.22, ease: 'power3.out', force3D: true })
    heartTlRef.current = tl
  }, [])

  const spawnFloatingHearts = useCallback((countToSpawn) => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const baseId = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    const created = Array.from({ length: countToSpawn }, (_, idx) => {
      const size = 9 + Math.round(Math.random() * 3)
      // Slightly left-to-center arc so hearts drift gracefully behind the frosted hover tooltip
      const hx = -24 + Math.random() * 38
      const hsway = -12 + Math.random() * 20
      const hy = -(44 + Math.round(Math.random() * 28))
      const hr = Math.round((Math.random() - 0.5) * 44)
      const opacity = (0.78 + Math.random() * 0.18).toFixed(2)
      return {
        id: `${baseId}_${idx}`,
        size,
        hx: `${hx.toFixed(1)}px`,
        hsway: `${hsway.toFixed(1)}px`,
        hy: `${hy}px`,
        hr: `${hr}deg`,
        opacity,
      }
    })

    const ids = new Set(created.map((h) => h.id))
    setFloatingHearts((prev) => [...prev, ...created].slice(-10))

    const timer = window.setTimeout(() => {
      heartTimersRef.current.delete(timer)
      setFloatingHearts((prev) => prev.filter((h) => !ids.has(h.id)))
    }, 880)
    heartTimersRef.current.add(timer)
  }, [])

  const spawnRipple = useCallback((strong = false) => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    setRipples((prev) => [...prev.slice(-2), { id, strong }])

    const timer = window.setTimeout(() => {
      rippleTimersRef.current.delete(timer)
      setRipples((prev) => prev.filter((r) => r.id !== id))
    }, 520)
    rippleTimersRef.current.add(timer)
  }, [])

  const scheduleTouchHide = useCallback(() => {
    if (touchHideTimerRef.current) {
      clearTimeout(touchHideTimerRef.current)
    }
    if (isHoveredRef.current) return
    touchHideTimerRef.current = setTimeout(() => {
      if (!isHoveredRef.current) {
        setIsTooltipOpen(false)
      }
      touchHideTimerRef.current = null
    }, 2100)
  }, [])

  const stopHold = useCallback(() => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current)
      holdTimeoutRef.current = null
    }
    const wasHolding = holdTicksRef.current > 0
    holdTicksRef.current = 0
    setHoldTicks(0)
    setIsHolding(false)

    if (!isHoveredRef.current) {
      scheduleTouchHide()
    }

    if (wasHolding && heartRef.current) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!reduced) {
        gsap.to(heartRef.current, {
          scale: 1,
          duration: 0.24,
          ease: 'power3.out',
          force3D: true,
          overwrite: 'auto',
        })
      }
    }

    if (pointerHandledRef.current && !pointerResetTimeoutRef.current) {
      pointerResetTimeoutRef.current = setTimeout(() => {
        pointerHandledRef.current = false
        pointerResetTimeoutRef.current = null
      }, 80)
    }
  }, [scheduleTouchHide])

  useEffect(() => {
    if (hidden || !visible) {
      stopHold()
      if (touchHideTimerRef.current) {
        clearTimeout(touchHideTimerRef.current)
        touchHideTimerRef.current = null
      }
      setIsTooltipOpen(false)
    }
  }, [hidden, visible, stopHold])

  useEffect(() => {
    if (!isHolding) return undefined
    const handleGlobalRelease = () => stopHold()
    window.addEventListener('pointerup', handleGlobalRelease)
    window.addEventListener('pointercancel', handleGlobalRelease)
    window.addEventListener('blur', handleGlobalRelease)
    return () => {
      window.removeEventListener('pointerup', handleGlobalRelease)
      window.removeEventListener('pointercancel', handleGlobalRelease)
      window.removeEventListener('blur', handleGlobalRelease)
    }
  }, [isHolding, stopHold])

  useEffect(() => {
    const rippleTimers = rippleTimersRef.current
    const heartTimers = heartTimersRef.current
    const heartEl = heartRef.current
    return () => {
      if (holdTimeoutRef.current) {
        clearTimeout(holdTimeoutRef.current)
        holdTimeoutRef.current = null
      }
      if (touchHideTimerRef.current) {
        clearTimeout(touchHideTimerRef.current)
        touchHideTimerRef.current = null
      }
      if (streakResetRef.current) {
        clearTimeout(streakResetRef.current)
        streakResetRef.current = null
      }
      if (pointerResetTimeoutRef.current) {
        clearTimeout(pointerResetTimeoutRef.current)
        pointerResetTimeoutRef.current = null
      }
      rippleTimers.forEach((timerId) => clearTimeout(timerId))
      rippleTimers.clear()
      heartTimers.forEach((timerId) => clearTimeout(timerId))
      heartTimers.clear()
      if (heartTlRef.current) {
        heartTlRef.current.kill()
        heartTlRef.current = null
      }
      if (heartEl) gsap.killTweensOf(heartEl)
    }
  }, [])

  const fireLike = useCallback(
    (fromHold = false) => {
      streakRef.current += 1
      sessionLikesRef.current += 1
      const nextStreak = streakRef.current
      setSessionLikes(sessionLikesRef.current)
      setIsTooltipOpen(true)

      if (fromHold) {
        holdTicksRef.current += 1
        setHoldTicks(holdTicksRef.current)
      }

      latestCountRef.current += 1
      const nextGlobal = latestCountRef.current
      const isGlobalMilestone =
        nextGlobal > 0 && (nextGlobal % 1000 === 0 || nextGlobal % 100 === 0)
      const isStreakMilestone =
        nextStreak === 10 || nextStreak === 25 || nextStreak === 50 || nextStreak % 100 === 0
      const isMilestone = isGlobalMilestone || isStreakMilestone

      sounds.playCommendCombo(nextStreak, isMilestone)
      triggerHeartbeat(fromHold, isMilestone)

      if (isMilestone) {
        spawnRipple(true)
        spawnFloatingHearts(4)
        setGlintKey((k) => k + 1)
      } else if (!fromHold) {
        spawnRipple(false)
        spawnFloatingHearts(2)
        setGlintKey((k) => k + 1)
      } else {
        if (holdTicksRef.current % 2 === 0) {
          spawnFloatingHearts(1)
        }
        if (holdTicksRef.current % 3 === 0) {
          spawnRipple(false)
        }
      }

      if (streakResetRef.current) clearTimeout(streakResetRef.current)
      streakResetRef.current = setTimeout(() => {
        streakRef.current = 0
      }, 1800)

      if (!fromHold && !isHoveredRef.current) {
        scheduleTouchHide()
      }

      triggerCommendRef.current?.()
    },
    [scheduleTouchHide, spawnFloatingHearts, spawnRipple, triggerHeartbeat]
  )

  if (hidden || !commendState) return null

  const { count = 0, isLoaded = true, hasCommended = false } = commendState
  const chargeRatio = isHolding ? Math.min(1, (holdTicks + 1) / 14) : 0
  const ringOffset = RING_CIRCUMFERENCE * (1 - chargeRatio)
  const tooltipVisible = isTooltipOpen || isHolding

  const handleMouseEnter = () => {
    isHoveredRef.current = true
    if (touchHideTimerRef.current) {
      clearTimeout(touchHideTimerRef.current)
      touchHideTimerRef.current = null
    }
    setIsTooltipOpen(true)
  }

  const handleMouseLeave = () => {
    isHoveredRef.current = false
    if (!isHolding) {
      setIsTooltipOpen(false)
    }
  }

  const handlePointerMove = (e) => {
    if (typeof window === 'undefined') return
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const btn = tiltRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const nx = (e.clientX - rect.left) / rect.width
    const ny = (e.clientY - rect.top) / rect.height
    const rotateY = Math.max(-6, Math.min(6, (nx - 0.5) * 12))
    const rotateX = Math.max(-5, Math.min(5, (0.5 - ny) * 10))

    btn.style.transition = 'transform 110ms ease-out, box-shadow 220ms ease'
    btn.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`

    const sheen = sheenRef.current
    if (sheen) {
      sheen.style.opacity = '1'
      sheen.style.background = `radial-gradient(125px circle at ${(nx * 100).toFixed(1)}% ${(ny * 100).toFixed(1)}%, rgba(255,45,85,0.14), rgba(255,255,255,0.45) 42%, transparent 72%)`
    }
  }

  const handlePointerLeave = () => {
    stopHold()
    const btn = tiltRef.current
    if (btn) {
      btn.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease'
      btn.style.transform = 'rotateX(0deg) rotateY(0deg)'
    }
    const sheen = sheenRef.current
    if (sheen) {
      sheen.style.opacity = '0'
    }
  }

  const handlePointerDown = (e) => {
    if (!visible) return
    if (e.pointerType === 'mouse' && e.button !== 0) return

    if (pointerResetTimeoutRef.current) {
      clearTimeout(pointerResetTimeoutRef.current)
      pointerResetTimeoutRef.current = null
    }
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current)
      holdTimeoutRef.current = null
    }

    pointerHandledRef.current = true
    holdTicksRef.current = 0
    setHoldTicks(0)
    setIsHolding(true)
    setIsTooltipOpen(true)

    fireLike(false)

    const scheduleNextHoldTick = () => {
      const nextDelay = holdTicksRef.current >= 5 ? 60 : 105
      holdTimeoutRef.current = setTimeout(() => {
        fireLike(true)
        scheduleNextHoldTick()
      }, nextDelay)
    }

    holdTimeoutRef.current = setTimeout(() => {
      fireLike(true)
      scheduleNextHoldTick()
    }, 240)
  }

  const handleClick = () => {
    if (pointerHandledRef.current) {
      pointerHandledRef.current = false
      if (pointerResetTimeoutRef.current) {
        clearTimeout(pointerResetTimeoutRef.current)
        pointerResetTimeoutRef.current = null
      }
      return
    }
    fireLike(false)
  }

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6 transition-all duration-400 ease-out ${
        visible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-4 scale-95 pointer-events-none'
      }`}
      aria-hidden={!visible}
    >
      {/* VisionOS Frosted Hover Micro-Line (z-20 so floating hearts drift softly behind glass) */}
      <div
        aria-hidden={!tooltipVisible}
        className={`apple-liquid-card pointer-events-none absolute right-0 bottom-full z-20 mb-2.5 inline-flex max-w-[calc(100vw-2.5rem)] items-center gap-1.5 truncate whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium tracking-[-0.008em] text-[#1d1d1f] transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] dark:text-[#f5f5f7] ${
          tooltipVisible
            ? 'translate-y-0 scale-100 opacity-100'
            : 'translate-y-1.5 scale-95 opacity-0'
        }`}
      >
        {sessionLikes === 0 ? (
          <>
            <span>love this portfolio?</span>
            <span className="text-[#6e6e73] dark:text-[#a1a1a6]">· tap or hold</span>
          </>
        ) : isHolding ? (
          <>
            <span
              className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#ff2d55] dark:bg-[#ff375f]"
              aria-hidden="true"
            />
            <span className="text-[#6e6e73] dark:text-[#a1a1a6]">loving it ·</span>
            <span className="font-semibold text-[#ff2d55] tabular-nums dark:text-[#ff375f]">
              +{sessionLikes}
            </span>
          </>
        ) : (
          <>
            <span className="text-[#6e6e73] dark:text-[#a1a1a6]">loved this portfolio ·</span>
            <span className="font-semibold text-[#ff2d55] tabular-nums dark:text-[#ff375f]">
              +{sessionLikes}
            </span>
            <span className="text-[#6e6e73] dark:text-[#a1a1a6]">from you</span>
          </>
        )}
      </div>

      <Magnetic strength={0.24} maxOffset={5.5} pressScale={0.96}>
        <div style={{ perspective: '600px' }}>
          <button
            ref={tiltRef}
            type="button"
            tabIndex={visible ? 0 : -1}
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerDown}
            onPointerUp={stopHold}
            onPointerLeave={handlePointerLeave}
            onPointerCancel={stopHold}
            onBlur={stopHold}
            onClick={handleClick}
            onContextMenu={(e) => e.preventDefault()}
            title="Tap or hold to love this portfolio (unlimited · synced live via Firebase)"
            aria-label={`Love this portfolio, ${count.toLocaleString()} likes`}
            style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
            className={`apple-liquid-card relative z-10 inline-flex cursor-pointer select-none touch-none items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium text-[#1d1d1f] hover:shadow-[0_24px_48px_-14px_rgba(255,45,85,0.15),0_8px_20px_-8px_rgba(15,23,42,0.12)] sm:gap-2 sm:px-4 sm:py-2 dark:text-[#f5f5f7] dark:hover:shadow-[0_28px_56px_-14px_rgba(255,55,95,0.22),0_12px_28px_-8px_rgba(0,0,0,0.92)] ${
              isHolding ? 'ring-2 ring-[#ff2d55]/25 dark:ring-[#ff375f]/30' : ''
            }`}
          >
            {/* Expanding Soft Rose Ripple Rings (Outside Clip Layer) */}
            {ripples.map((r) => (
              <span
                key={r.id}
                aria-hidden="true"
                className={`commend-ring-wave pointer-events-none absolute inset-0 rounded-full border ${
                  r.strong
                    ? 'border-[#ff2d55]/55 dark:border-[#ff375f]/60'
                    : 'border-[#ff2d55]/35 dark:border-[#ff375f]/40'
                }`}
              />
            ))}

            {/* Clipped Inner Liquid Glass Specular Sheen & Glint Sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
            >
              <span
                ref={sheenRef}
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-250 dark:mix-blend-soft-light"
              />
              {glintKey > 0 && (
                <span
                  key={glintKey}
                  className="commend-glint-bar absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/25"
                />
              )}
            </span>

            {/* Sculpted Apple Ruby Glass Heart + Hold-Charge Ring + Floating Reaction Hearts */}
            <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center">
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-[-5px] rounded-full bg-[#ff2d55]/25 blur-[8px] transition-opacity duration-300 dark:bg-[#ff375f]/32 ${
                  isHolding || isTooltipOpen || hasCommended ? 'opacity-100' : 'opacity-50'
                }`}
              />

              {/* Hairline Charge Ring (Visible Only While Holding) */}
              <svg
                className={`pointer-events-none absolute inset-0 h-full w-full -rotate-90 transition-opacity duration-200 ${
                  isHolding ? 'opacity-100' : 'opacity-0'
                }`}
                viewBox="0 0 22 22"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="11"
                  cy="11"
                  r={RING_RADIUS}
                  stroke="currentColor"
                  strokeWidth="1.25"
                  className="text-[#ff2d55]/20 dark:text-[#ff375f]/25"
                />
                <circle
                  cx="11"
                  cy="11"
                  r={RING_RADIUS}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={ringOffset}
                  className="text-[#ff2d55] transition-[stroke-dashoffset] duration-100 dark:text-[#ff375f]"
                />
              </svg>

              {/* Delicate iOS Floating Reaction Hearts (Drift Behind z-20 Tooltip) */}
              {floatingHearts.map((h) => (
                <svg
                  key={h.id}
                  aria-hidden="true"
                  className="heart-float-particle pointer-events-none absolute top-1/2 left-1/2 text-[#ff2d55] dark:text-[#ff375f]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  style={{
                    width: `${h.size}px`,
                    height: `${h.size}px`,
                    marginLeft: `${-h.size / 2}px`,
                    marginTop: `${-h.size / 2}px`,
                    opacity: h.opacity,
                    '--hx': h.hx,
                    '--hsway': h.hsway,
                    '--hy': h.hy,
                    '--hr': h.hr,
                  }}
                >
                  <path d={HEART_PATH} />
                </svg>
              ))}

              {/* Sculpted Ruby Heart with Upper-Left Specular Glass Highlight */}
              <svg
                ref={heartRef}
                className="relative h-4 w-4 text-[#ff2d55] dark:text-[#ff375f]"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path d={HEART_PATH} fill="currentColor" />
                <path
                  d="M6.4 7.6c.45-1.15 1.45-1.95 2.75-2.05"
                  stroke="white"
                  strokeOpacity="0.52"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>

            {/* Number-First Social Proof */}
            <span className="relative z-10 text-[#1d1d1f] dark:text-[#f5f5f7]">
              <OdometerCount
                value={count}
                isLoaded={isLoaded}
                fast={isHolding && holdTicks >= 4}
              />
            </span>

            <span
              aria-hidden="true"
              className="relative z-10 hidden text-[12px] font-medium text-[#6e6e73] sm:inline dark:text-[#a1a1a6]"
            >
              likes
            </span>
          </button>
        </div>
      </Magnetic>
    </div>
  )
}
