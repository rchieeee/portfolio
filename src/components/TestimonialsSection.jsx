import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { testimonials } from '../portfolioData'
import { sounds } from '../utils/audio'
import ScrollTypeText from './ScrollTypeText'

const ENDORSEMENT_HIGHLIGHTS = {
  'Mark Dave': 'both the visual design nuances and the backend engineering logic.',
  'Karlo Santos': 'modern AI workflows into real production features',
  'Janelle Cruz': 'responsiveness, accessibility, and clean architecture',
}

const AUTO_ADVANCE_SEC = 6.5
const IMMEDIATE_SWIPE_PX = 24
const RELEASE_SWIPE_PX = 10

function formatIndex(num) {
  return String(num).padStart(2, '0')
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function lerp(from, to, t) {
  return from + (to - from) * t
}

function renderEmphasizedQuote(quote, highlight) {
  if (!highlight) {
    return <span className="text-[#1d1d1f] dark:text-[#f5f5f7]">{quote}</span>
  }
  const idx = quote.indexOf(highlight)
  if (idx === -1) {
    return <span className="text-[#1d1d1f] dark:text-[#f5f5f7]">{quote}</span>
  }
  const before = quote.slice(0, idx)
  const match = quote.slice(idx, idx + highlight.length)
  const after = quote.slice(idx + highlight.length)
  return (
    <>
      {before && <span className="text-[#515158] dark:text-[#a1a1a6]">{before}</span>}
      <span className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">{match}</span>
      {after && <span className="text-[#515158] dark:text-[#a1a1a6]">{after}</span>}
    </>
  )
}

function getSlotTransform(slot, isHovered, isCompact) {
  if (slot === 0) {
    return {
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      opacity: 1,
      zIndex: 30,
    }
  }
  if (slot === 1) {
    return isHovered
      ? {
          x: isCompact ? 20 : 24,
          y: isCompact ? 15 : 17,
          scale: 0.966,
          rotation: 1.8,
          opacity: 0.92,
          zIndex: 20,
        }
      : {
          x: isCompact ? 13 : 16,
          y: isCompact ? 12 : 13,
          scale: 0.96,
          rotation: 1.1,
          opacity: 0.86,
          zIndex: 20,
        }
  }
  return isHovered
    ? {
        x: isCompact ? 34 : 42,
        y: isCompact ? 28 : 31,
        scale: 0.93,
        rotation: 3.3,
        opacity: 0.72,
        zIndex: 10,
      }
    : {
        x: isCompact ? 25 : 30,
        y: isCompact ? 24 : 26,
        scale: 0.922,
        rotation: 2.2,
        opacity: 0.6,
        zIndex: 10,
      }
}

export default function TestimonialsSection() {
  const total = testimonials.length
  const [activeIndex, setActiveIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isCompact, setIsCompact] = useState(false)

  const cardRefs = useRef([])
  const progressRef = useRef(null)
  const transitionRef = useRef({ outgoingIdx: null, exitSign: -1 })
  const hasMountedRef = useRef(false)
  const dragStateRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    dx: 0,
    axis: null,
  })

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqCompact = window.matchMedia('(max-width: 639px)')

    const syncMotion = () => setReducedMotion(mqMotion.matches)
    const syncCompact = () => setIsCompact(mqCompact.matches)
    syncMotion()
    syncCompact()

    mqMotion.addEventListener?.('change', syncMotion)
    mqCompact.addEventListener?.('change', syncCompact)
    return () => {
      mqMotion.removeEventListener?.('change', syncMotion)
      mqCompact.removeEventListener?.('change', syncCompact)
    }
  }, [])

  // Cleanup any active GSAP tweens on unmount
  useEffect(() => {
    const cards = cardRefs.current
    return () => {
      cards.forEach((el) => {
        if (el) gsap.killTweensOf(el)
      })
    }
  }, [])

  const goToIndex = useCallback(
    (nextIndex, direction = 1, playSound = true) => {
      const normalized = ((nextIndex % total) + total) % total
      setActiveIndex((prev) => {
        if (prev === normalized) return prev
        transitionRef.current = { outgoingIdx: prev, exitSign: -direction }
        if (playSound) sounds.play('tick')
        return normalized
      })
    },
    [total]
  )

  const stepDeck = useCallback(
    (direction, playSound = true, customExitSign = null) => {
      setActiveIndex((prev) => {
        const normalized = ((prev + direction) % total + total) % total
        transitionRef.current = {
          outgoingIdx: prev,
          exitSign: customExitSign ?? -direction,
        }
        if (playSound) sounds.play('tick')
        return normalized
      })
    },
    [total]
  )

  // Animate stack slots with crisp sweep-out + bouncy spring promotion
  useEffect(() => {
    const { outgoingIdx, exitSign } = transitionRef.current
    transitionRef.current = { outgoingIdx: null, exitSign: -1 }

    testimonials.forEach((_, idx) => {
      const el = cardRefs.current[idx]
      if (!el) return

      const slot = (idx - activeIndex + total) % total
      const target = getSlotTransform(slot, isHovered, isCompact)

      if (!hasMountedRef.current || reducedMotion) {
        gsap.set(el, { ...target, force3D: true, transformOrigin: 'center bottom' })
        return
      }

      if (outgoingIdx === idx && slot !== 0) {
        gsap.killTweensOf(el)
        const shuffleTl = gsap.timeline()
        shuffleTl
          .to(el, {
            x: exitSign * (isCompact ? 98 : 152),
            y: -18,
            rotation: exitSign * 9,
            scale: 0.96,
            opacity: 1,
            duration: 0.2,
            ease: 'power2.out',
            force3D: true,
          })
          .set(el, { zIndex: target.zIndex })
          .to(el, {
            x: target.x,
            y: target.y,
            scale: target.scale,
            rotation: target.rotation,
            opacity: target.opacity,
            duration: 0.46,
            ease: 'expo.out',
            force3D: true,
          })
        return
      }

      if (slot === 0 && outgoingIdx !== null) {
        gsap.to(el, {
          ...target,
          duration: 0.72,
          ease: 'elastic.out(1, 0.58)',
          force3D: true,
          overwrite: 'auto',
        })
        return
      }

      gsap.to(el, {
        ...target,
        duration: 0.56,
        ease: 'expo.out',
        force3D: true,
        overwrite: 'auto',
      })
    })

    hasMountedRef.current = true
  }, [activeIndex, isHovered, isCompact, reducedMotion, total])

  // Auto-advance hairline progress bar
  useEffect(() => {
    const bar = progressRef.current
    if (!bar) return undefined

    const shouldPause = isHovered || isFocused || isDragging || reducedMotion
    if (shouldPause) {
      gsap.killTweensOf(bar)
      if (reducedMotion) gsap.set(bar, { scaleX: 1, transformOrigin: 'left center' })
      return undefined
    }

    gsap.killTweensOf(bar)
    const tween = gsap.fromTo(
      bar,
      { scaleX: 0, transformOrigin: 'left center' },
      {
        scaleX: 1,
        duration: AUTO_ADVANCE_SEC,
        ease: 'none',
        onComplete: () => stepDeck(1, false),
      }
    )

    return () => {
      tween.kill()
    }
  }, [activeIndex, isHovered, isFocused, isDragging, reducedMotion, stepDeck])

  const handlePointerDown = (e, idx) => {
    if (idx !== activeIndex) return
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      axis: null,
    }

    // Subtle tactile press squish on pointer down
    if (!reducedMotion) {
      const frontEl = cardRefs.current[idx]
      if (frontEl) {
        gsap.to(frontEl, {
          scale: 0.985,
          duration: 0.14,
          ease: 'power2.out',
          force3D: true,
          overwrite: 'auto',
        })
      }
    }
  }

  const handlePointerMove = (e, idx) => {
    const drag = dragStateRef.current
    if (!drag.active || idx !== activeIndex || drag.pointerId !== e.pointerId) return

    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY

    if (!drag.axis) {
      if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {
        drag.active = false
        drag.axis = 'y'
        return
      }
      if (Math.abs(dx) > 5 && Math.abs(dx) > Math.abs(dy)) {
        drag.axis = 'x'
        setIsDragging(true)
        e.currentTarget.setPointerCapture?.(e.pointerId)
      } else {
        return
      }
    }

    if (drag.axis !== 'x') return
    drag.dx = dx

    // Immediately dismiss front card and pop up the second card on a slight swipe
    if (Math.abs(dx) >= IMMEDIATE_SWIPE_PX) {
      const exitSign = dx < 0 ? -1 : 1
      drag.active = false
      drag.pointerId = null
      drag.axis = null
      drag.dx = 0
      e.currentTarget.releasePointerCapture?.(e.pointerId)
      setIsDragging(false)
      stepDeck(1, true, exitSign)
      return
    }

    // Front card live drag tracking (crisp opaque — zero blur/ghosting)
    const frontEl = cardRefs.current[idx]
    if (frontEl) {
      gsap.set(frontEl, {
        x: dx,
        y: -Math.abs(dx) * 0.05,
        rotation: clamp(dx * 0.055, -9, 9),
        scale: 0.992,
        opacity: 1,
        force3D: true,
        overwrite: 'auto',
      })
    }

    // Live-coupled peeking cards lift forward smoothly underneath the pointer
    const progress = Math.min(1, Math.abs(dx) / 72)
    const slot0 = getSlotTransform(0, isHovered, isCompact)
    const slot1 = getSlotTransform(1, isHovered, isCompact)
    const slot2 = getSlotTransform(2, isHovered, isCompact)

    const midEl = cardRefs.current[(activeIndex + 1) % total]
    if (midEl) {
      gsap.set(midEl, {
        x: lerp(slot1.x, slot0.x, progress),
        y: lerp(slot1.y, slot0.y, progress),
        scale: lerp(slot1.scale, slot0.scale, progress),
        rotation: lerp(slot1.rotation, slot0.rotation, progress),
        opacity: lerp(slot1.opacity, slot0.opacity, progress),
        force3D: true,
        overwrite: 'auto',
      })
    }

    const backEl = cardRefs.current[(activeIndex + 2) % total]
    if (backEl) {
      gsap.set(backEl, {
        x: lerp(slot2.x, slot1.x, progress),
        y: lerp(slot2.y, slot1.y, progress),
        scale: lerp(slot2.scale, slot1.scale, progress),
        rotation: lerp(slot2.rotation, slot1.rotation, progress),
        opacity: lerp(slot2.opacity, slot1.opacity, progress),
        force3D: true,
        overwrite: 'auto',
      })
    }
  }

  const finishDrag = (e) => {
    const drag = dragStateRef.current
    if (!drag.active || drag.pointerId !== e.pointerId) return

    const { dx, axis } = drag
    drag.active = false
    drag.pointerId = null
    drag.axis = null
    drag.dx = 0

    if (axis === 'x') {
      e.currentTarget.releasePointerCapture?.(e.pointerId)
      setIsDragging(false)

      if (Math.abs(dx) >= RELEASE_SWIPE_PX) {
        stepDeck(1, true, dx < 0 ? -1 : 1)
        return
      }

      // Snap all 3 cards cleanly back with bouncy elastic recoil
      testimonials.forEach((_, cardIdx) => {
        const el = cardRefs.current[cardIdx]
        if (!el) return
        const slot = (cardIdx - activeIndex + total) % total
        const target = getSlotTransform(slot, isHovered, isCompact)
        gsap.to(el, {
          ...target,
          duration: reducedMotion ? 0 : 0.58,
          ease: 'elastic.out(1, 0.56)',
          force3D: true,
          overwrite: 'auto',
        })
      })
    } else if (!reducedMotion) {
      // Restore front card squish on quick click without horizontal drag
      const el = cardRefs.current[activeIndex]
      if (el) {
        const target = getSlotTransform(0, isHovered, isCompact)
        gsap.to(el, {
          ...target,
          duration: 0.45,
          ease: 'elastic.out(1, 0.58)',
          force3D: true,
          overwrite: 'auto',
        })
      }
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      stepDeck(1, true)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      stepDeck(-1, true)
    }
  }

  return (
    <section
      className="py-16 sm:py-24"
      aria-label="Client and team endorsements"
      onKeyDown={handleKeyDown}
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-6">
        {/* Block 1: Editorial Header */}
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:self-end">
          <span className="apple-eyebrow block">endorsements</span>
          <h2 className="apple-h2 mt-1.5">
            <ScrollTypeText text="trusted by teams." />
          </h2>
          <p className="mt-2.5 max-w-[38ch] text-[15px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
            Feedback from architects, engineering leads, and designers I have shipped with.
          </p>
        </div>

        {/* Block 2: 3-Layer Authentic Apple Liquid Glass Deck */}
        <div
          className="relative lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-center"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setIsFocused(false)
            }
          }}
        >
          {/* Monochrome Refractive Backdrop Shapes (zero neon/purple) for real glass bending */}
          <div aria-hidden="true" className="pointer-events-none absolute -inset-6 -z-10 overflow-visible">
            <div className="absolute top-6 left-4 h-44 w-44 rounded-full bg-black/[0.065] blur-3xl dark:bg-white/[0.11]" />
            <div className="absolute right-8 bottom-8 h-52 w-52 rounded-full bg-slate-900/[0.055] blur-3xl dark:bg-white/[0.075]" />
            <div className="absolute top-1/2 left-1/2 h-36 w-64 -translate-x-1/2 -translate-y-1/2 rotate-[-14deg] rounded-full bg-zinc-400/[0.09] blur-2xl dark:bg-zinc-200/[0.06]" />
          </div>

          <div className="relative mx-auto w-full max-w-[540px] pr-6 pb-8 sm:pr-10 sm:pb-9">
            <div className="relative min-h-[304px] sm:min-h-[296px]">
              {testimonials.map((item, idx) => {
                const slot = (idx - activeIndex + total) % total
                const isFront = slot === 0
                const highlight = ENDORSEMENT_HIGHLIGHTS[item.author]

                return (
                  <blockquote
                    key={item.author}
                    ref={(el) => {
                      cardRefs.current[idx] = el
                    }}
                    role={isFront ? 'group' : 'button'}
                    tabIndex={isFront ? 0 : -1}
                    aria-hidden={!isFront}
                    aria-label={
                      isFront
                        ? `Endorsement ${idx + 1} of ${total} from ${item.author}`
                        : `Bring ${item.author}'s endorsement to front`
                    }
                    style={{ touchAction: isFront ? 'pan-y' : 'auto' }}
                    onClick={() => {
                      if (!isFront) {
                        goToIndex(idx, 1, true)
                      }
                    }}
                    onPointerDown={(e) => handlePointerDown(e, idx)}
                    onPointerMove={(e) => handlePointerMove(e, idx)}
                    onPointerUp={finishDrag}
                    onPointerCancel={finishDrag}
                    className={`absolute inset-0 flex select-none flex-col justify-between overflow-hidden rounded-[28px] p-7 will-change-transform sm:p-8 before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-white before:to-transparent dark:before:via-white/35 ${
                      isFront
                        ? 'apple-liquid-card cursor-grab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 active:cursor-grabbing dark:focus-visible:ring-white/25'
                        : 'apple-liquid-card-back cursor-pointer'
                    }`}
                  >
                    {/* Curved Liquid Glass Specular Lens Sheen */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(120%_80%_at_12%_0%,rgba(255,255,255,0.68)_0%,rgba(255,255,255,0.12)_38%,transparent_72%)] dark:bg-[radial-gradient(120%_80%_at_12%_0%,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0.03)_40%,transparent_70%)]"
                    />

                    {/* Card Inner Content (fully hidden on behind cards so zero text bleeds mid-swipe) */}
                    <div
                      className={`relative z-10 flex h-full flex-col justify-between transition-opacity duration-200 ${
                        isFront ? 'opacity-100' : 'pointer-events-none opacity-0'
                      }`}
                    >
                      {/* Quiet Top-Right Tabular Index Only */}
                      <div className="flex justify-end">
                        <span className="text-[12px] font-medium text-[#86868b] tabular-nums dark:text-[#71717a]">
                          {formatIndex(idx + 1)}
                        </span>
                      </div>

                      {/* Large Optical Two-Tone Quote */}
                      <p className="my-4 text-[17px] leading-[1.56] tracking-[-0.02em] sm:text-[19.5px]">
                        &ldquo;{renderEmphasizedQuote(item.quote, highlight)}&rdquo;
                      </p>

                      {/* Unboxed Attribution Footer */}
                      <footer className="flex items-center justify-between gap-3 pt-1">
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/75 text-[11.5px] font-semibold tracking-[-0.02em] text-[#1d1d1f] shadow-[inset_0_1px_0_rgba(255,255,255,1),0_2px_6px_-2px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] backdrop-blur-md dark:bg-white/[0.12] dark:text-[#f5f5f7] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] dark:ring-white/[0.14]"
                          >
                            {item.initials}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-[14px] font-semibold tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                              {item.author}
                            </div>
                            <div className="truncate text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">
                              {item.role}
                            </div>
                          </div>
                        </div>

                        {isFront && (
                          <span
                            aria-hidden="true"
                            className="hidden shrink-0 text-[11px] font-medium text-[#86868b] sm:inline dark:text-[#71717a]"
                          >
                            swipe · ← →
                          </span>
                        )}
                      </footer>
                    </div>
                  </blockquote>
                )
              })}
            </div>
          </div>
        </div>

        {/* Block 3: Minimal Counter, Auto-Advance Hairline & Circular Controls */}
        <div
          className="flex items-center gap-4 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-start"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setIsFocused(false)
            }
          }}
        >
          <span className="text-[12.5px] font-medium text-[#1d1d1f] tabular-nums dark:text-[#f5f5f7]">
            {formatIndex(activeIndex + 1)}
            <span className="mx-1 text-[#86868b]">/</span>
            <span className="text-[#86868b]">{formatIndex(total)}</span>
          </span>

          <div
            aria-hidden="true"
            className="relative h-[2px] max-w-[140px] flex-1 overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.12]"
          >
            <div
              ref={progressRef}
              className="h-full w-full origin-left scale-x-0 rounded-full bg-[#1d1d1f] dark:bg-[#f5f5f7]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepDeck(-1, true)}
              aria-label="Previous endorsement"
              className="apple-glass-chip flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[15px] text-[#1d1d1f] transition-transform hover:scale-105 active:scale-95 dark:text-[#f5f5f7]"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => stepDeck(1, true)}
              aria-label="Next endorsement"
              className="apple-glass-chip flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[15px] text-[#1d1d1f] transition-transform hover:scale-105 active:scale-95 dark:text-[#f5f5f7]"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
