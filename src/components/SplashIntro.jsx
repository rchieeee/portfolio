import { useEffect, useRef, useState } from 'react'
import { sounds } from '../utils/audio'
import { interpolate, remotionSpring } from '../utils/springMotion'

// Unified 100-unit vertical typography metric system (capTop: 14, xHeight: 31.5, baseline: 84, stem: ~11.5)
// Guarantees all 6 letters of "archie" share one single consistent bold display font,
// while 'a' -> 'A' and 'i' -> 'I' morph point-by-point along matched clockwise cubic Bezier contours.

const GLYPH_WIDTHS = {
  a: 58,
  A: 64,
  r: 40,
  c: 54,
  h: 58,
  i: 24,
  I: 24,
  e: 56,
}

const LETTER_GAP = 3.5
const AI_MORPH_GAP = 6.5

// Outer 10-segment clockwise Bezier contour: 'a' -> 'A' (never intersects inner counter hole at any p in [0,1])
const A_OUTER_LOWER = {
  start: [28, 31.5],
  segs: [
    [38, 31.5, 46, 33.5, 50, 38],
    [53.5, 41.5, 55, 47, 55, 54],
    [55, 64, 55, 74, 55, 84],
    [51, 84, 47, 84, 43.5, 84],
    [43.5, 81.5, 43, 79.5, 42.5, 78],
    [36.5, 84, 28, 85.5, 20, 84],
    [14.5, 83, 10, 80.5, 7, 76.5],
    [5, 73.5, 4.5, 69, 6.5, 63.5],
    [26, 58, 28, 45, 9.5, 44.5],
    [11.5, 36.5, 18.5, 31.5, 28, 31.5],
  ],
}

const A_OUTER_UPPER = {
  start: [26.2, 14],
  segs: [
    [30, 14, 34, 14, 37.8, 14],
    [41.8, 25.5, 45.8, 37, 49.8, 49.5],
    [53.4, 61, 57, 72.5, 60.5, 84],
    [56.8, 84, 53.1, 84, 49.4, 84],
    [47.5, 78.2, 45.6, 72.5, 43.8, 66.8],
    [36, 66.8, 28, 66.8, 20.2, 66.8],
    [18.4, 72.5, 16.5, 78.2, 14.6, 84],
    [10.9, 84, 7.2, 84, 3.5, 84],
    [7, 72.5, 10.6, 61, 14.2, 49],
    [18.2, 37.5, 22.2, 25.5, 26.2, 14],
  ],
}

// Inner 4-segment clockwise counter hole: oval bowl of 'a' -> triangle counter of 'A'
const A_HOLE_LOWER = {
  start: [32, 58.5],
  segs: [
    [39, 58.5, 43, 62, 43, 67.5],
    [43, 72.5, 38.5, 75.5, 31, 75.5],
    [23.5, 75.5, 19.5, 72.5, 19.5, 67],
    [19.5, 61.5, 24.5, 58.5, 32, 58.5],
  ],
}

const A_HOLE_UPPER = {
  start: [32, 28.5],
  segs: [
    [35, 38, 38, 47.5, 41, 57],
    [38, 57, 35, 57, 32, 57],
    [29, 57, 26, 57, 23, 57],
    [26, 47.5, 29, 38, 32, 28.5],
  ],
}

// Static geometric bold display glyphs matching A/I stroke weight (evenodd for enclosed counters)
const PATH_R =
  'M 6 32.5 H 17 V 40.5 C 20 34.5, 25.5 31.5, 32.5 31.5 C 34.8 31.5, 36.8 31.8, 38.2 32.4 V 43.4 C 36.4 42.8, 34.2 42.5, 31.8 42.5 C 23 42.5, 17.5 48.2, 17.5 57.5 V 84 H 6 V 32.5 Z'

const PATH_C =
  'M 30 31.5 C 41.5 31.5, 49.5 38.2, 51.2 48.5 H 39.5 C 38.2 43.8, 34.5 41.2, 29.8 41.2 C 21.5 41.2, 16.5 48, 16.5 58 C 16.5 68, 21.5 74.8, 29.8 74.8 C 34.5 74.8, 38.2 72.2, 39.5 67.5 H 51.2 C 49.5 77.8, 41.5 84.5, 30 84.5 C 14.5 84.5, 5 73.5, 5 58 C 5 42.5, 14.5 31.5, 30 31.5 Z'

const PATH_H =
  'M 6 14 H 17.5 V 40 C 21 34.2, 26.8 31.5, 33.8 31.5 C 44.5 31.5, 51.5 38.8, 51.5 51 V 84 H 40 V 53.5 C 40 45.8, 36 41.5, 29.5 41.5 C 22.5 41.5, 17.5 46.8, 17.5 55 V 84 H 6 V 14 Z'

const PATH_E =
  'M 29 31.5 C 43.5 31.5, 52 42, 52 57.2 V 61 H 16.5 C 17.4 69.8, 22.4 75.2, 30.2 75.2 C 35.4 75.2, 39 72.8, 40.5 69.2 H 51.4 C 49 78.8, 40.8 84.5, 29.8 84.5 C 14.2 84.5, 5 73.5, 5 58 C 5 42.5, 14.2 31.5, 29 31.5 Z M 16.8 52.5 H 40.6 C 39.8 45, 35.4 40.4, 29 40.4 C 22.6 40.4, 17.8 45, 16.8 52.5 Z'

function lerpNum(a, b, t) {
  return a + (b - a) * t
}

function buildMorphedSubpath(fromSub, toSub, t) {
  const sx = lerpNum(fromSub.start[0], toSub.start[0], t).toFixed(2)
  const sy = lerpNum(fromSub.start[1], toSub.start[1], t).toFixed(2)
  const parts = [`M ${sx} ${sy}`]

  for (let idx = 0; idx < fromSub.segs.length; idx++) {
    const f = fromSub.segs[idx]
    const to = toSub.segs[idx]
    const coords = f.map((val, k) => lerpNum(val, to[k], t).toFixed(2))
    parts.push(`C ${coords[0]} ${coords[1]}, ${coords[2]} ${coords[3]}, ${coords[4]} ${coords[5]}`)
  }

  parts.push('Z')
  return parts.join(' ')
}

function buildMorphAPath(p) {
  const outer = buildMorphedSubpath(A_OUTER_LOWER, A_OUTER_UPPER, p)
  const hole = buildMorphedSubpath(A_HOLE_LOWER, A_HOLE_UPPER, p)
  return `${outer} ${hole}`
}

function buildRoundedRectPath(x, y, w, h, rx) {
  const r = Math.max(0, Math.min(rx, w / 2, h / 2))
  const x2 = x + w
  const y2 = y + h
  return [
    `M ${(x + r).toFixed(2)} ${y.toFixed(2)}`,
    `H ${(x2 - r).toFixed(2)}`,
    `A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${x2.toFixed(2)} ${(y + r).toFixed(2)}`,
    `V ${(y2 - r).toFixed(2)}`,
    `A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${(x2 - r).toFixed(2)} ${y2.toFixed(2)}`,
    `H ${(x + r).toFixed(2)}`,
    `A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${x.toFixed(2)} ${(y2 - r).toFixed(2)}`,
    `V ${(y + r).toFixed(2)}`,
    `A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${(x + r).toFixed(2)} ${y.toFixed(2)}`,
    'Z',
  ].join(' ')
}

// Compute starting centered SVG positions of "archie" on a 320x100 viewBox
const WORD_SEQUENCE = ['a', 'r', 'c', 'h', 'i', 'e']
const WORD_TOTAL_W =
  WORD_SEQUENCE.reduce((acc, ch) => acc + GLYPH_WIDTHS[ch], 0) +
  LETTER_GAP * (WORD_SEQUENCE.length - 1)
const VIEW_CENTER_X = 170
const WORD_START_X = VIEW_CENTER_X - WORD_TOTAL_W / 2

const INITIAL_OFFSETS = (() => {
  const offsets = {}
  let cursor = WORD_START_X
  for (const ch of WORD_SEQUENCE) {
    offsets[ch] = cursor
    cursor += GLYPH_WIDTHS[ch] + LETTER_GAP
  }
  return offsets
})()

export default function SplashIntro({ onGlideStart, onComplete }) {
  const [canSkip, setCanSkip] = useState(true)

  const rootRef = useRef(null)
  const backdropRef = useRef(null)
  const stageRef = useRef(null)
  const aiBoundsRef = useRef(null)
  const letterRefs = useRef({ r: null, c: null, h: null, e: null })
  const aGroupRef = useRef(null)
  const iGroupRef = useRef(null)
  const aPathRef = useRef(null)
  const iStemRef = useRef(null)
  const iDotRef = useRef(null)

  const onGlideStartRef = useRef(onGlideStart)
  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    onGlideStartRef.current = onGlideStart
    onCompleteRef.current = onComplete
  }, [onGlideStart, onComplete])

  const finishedRef = useRef(false)
  const triggerFinish = () => {
    if (finishedRef.current) return
    finishedRef.current = true
    const targetEl = document.getElementById('hero-ai-target')
    if (targetEl) {
      targetEl.style.opacity = ''
    }
    onGlideStartRef.current?.()
    onCompleteRef.current?.()
  }

  const handleSkip = () => {
    sounds.play('tick')
    triggerFinish()
  }

  // Keyboard shortcut: Escape to skip
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        sounds.play('tick')
        triggerFinish()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Lock body scroll while splash overlay is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  // Unified 60/120fps Remotion timeline loop driving every morph, spring convergence, and target glide
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      triggerFinish()
      return undefined
    }

    sounds.play('tick')

    let rafId = null
    const startTime = performance.now()
    let didPlayEvapSound = false
    let didPlayMorphSound = false
    let didStartGlide = false
    let glideOriginBox = null
    let glideOriginGrowthScale = 1
    let targetInkColor = '#1d1d1f'

    // Phase timestamps (ms):
    // 0 -> 580: Clean display of "archie"
    // 580 -> 900: Clean evaporation of "r c h e" BEFORE 'a' and 'i' converge (zero ghost collision)
    // 820 -> 1280: Damped spring convergence of 'a' and 'i' into centered "ai"
    // 1240 -> 2020: True cubic Bezier SVG morph 'ai' -> 'AI' + smooth Remotion growth (1.0 -> 1.44)
    // 2020 -> 2960: Seamless Remotion spring glide into Hero #hero-ai-target + gentle white backdrop dissolve

    const T_EVAP_START = 580
    const T_SLIDE_START = 820
    const T_MORPH_START = 1240
    const T_GLIDE_START = 2020
    const T_DONE = 2960

    const extraKeys = ['r', 'c', 'h', 'e']

    const tick = (now) => {
      if (finishedRef.current) return
      const elapsed = now - startTime

      if (elapsed >= T_EVAP_START && !didPlayEvapSound) {
        didPlayEvapSound = true
        sounds.play('typeClick')
      }
      if (elapsed >= T_MORPH_START && !didPlayMorphSound) {
        didPlayMorphSound = true
        sounds.play('chime')
      }

      // 1. Staggered evaporation of "r c h e" (completed cleanly by ~890ms)
      extraKeys.forEach((key, idx) => {
        const el = letterRefs.current[key]
        if (!el) return
        const localT = interpolate(elapsed, [T_EVAP_START + idx * 28, T_EVAP_START + 260 + idx * 28], [0, 1])
        const eased = 1 - Math.pow(1 - localT, 3)
        el.style.opacity = String((1 - eased).toFixed(4))
        el.style.transform = `translate3d(0, ${(-6 * eased).toFixed(2)}px, 0) scale(${(1 - 0.35 * eased).toFixed(4)})`
        el.style.filter = eased > 0.02 ? `blur(${(6 * eased).toFixed(2)}px)` : 'none'
      })

      // 2. Remotion spring convergence of 'a' and 'i' -> centered 'ai'
      const slideFrame = Math.max(0, ((elapsed - T_SLIDE_START) / 1000) * 60)
      const slideS = Math.min(1, remotionSpring(slideFrame, 60, { stiffness: 175, damping: 24, mass: 1 }))

      // 3. Remotion spring continuous morph + growth of 'ai' -> 'AI'
      const morphFrame = Math.max(0, ((elapsed - T_MORPH_START) / 1000) * 60)
      const rawMorphS = remotionSpring(morphFrame, 60, { stiffness: 135, damping: 18, mass: 1 })
      const morphP = Math.max(0, Math.min(1, interpolate(rawMorphS, [0, 0.96], [0, 1])))

      // Compute horizontal positions for 'a'/'A' and 'i'/'I' so they stay optically centered as widths morph
      const curWidthA = lerpNum(GLYPH_WIDTHS.a, GLYPH_WIDTHS.A, morphP)
      const curWidthI = GLYPH_WIDTHS.i
      const pairTotalW = curWidthA + AI_MORPH_GAP + curWidthI
      const centeredStartX = VIEW_CENTER_X - pairTotalW / 2 + 1.65 * morphP
      const centeredEndI = centeredStartX + curWidthA + AI_MORPH_GAP

      const xA = lerpNum(INITIAL_OFFSETS.a, centeredStartX, slideS)
      const xI = lerpNum(INITIAL_OFFSETS.i, centeredEndI, slideS)

      if (aGroupRef.current) {
        aGroupRef.current.setAttribute('transform', `translate(${xA.toFixed(2)}, 0)`)
      }
      if (iGroupRef.current) {
        iGroupRef.current.setAttribute('transform', `translate(${xI.toFixed(2)}, 0)`)
      }

      if (aPathRef.current) {
        aPathRef.current.setAttribute('d', buildMorphAPath(morphP))
      }

      if (iStemRef.current && iDotRef.current) {
        // Stem top smoothly stretches from xHeight (32) up to capTop (14) while bottom anchors at baseline (84)
        const stemTop = lerpNum(32, 14, morphP)
        const stemW = lerpNum(11.4, 10.4, morphP)
        const stemX = 12 - stemW / 2
        const stemRx = lerpNum(1.2, 0.7, morphP)
        iStemRef.current.setAttribute(
          'd',
          buildRoundedRectPath(stemX, stemTop, stemW, 84 - stemTop, stemRx)
        )

        // Dot softly deepens downward (y: 14 -> 14, height: 11 -> 20) and fuses seamlessly into the rising stem
        const dotHeight = lerpNum(11, 20, morphP)
        const dotRx = lerpNum(2.4, 0.7, morphP)
        iDotRef.current.setAttribute(
          'd',
          buildRoundedRectPath(stemX, 14, stemW, dotHeight, dotRx)
        )
      }

      // Growth factor: scales smoothly 1.0 -> 1.44 via damped spring during morph stage
      const growthScale = 1 + 0.44 * rawMorphS

      // 4. Glide into Hero #hero-ai-target + gentle backdrop fade
      if (elapsed >= T_GLIDE_START) {
        if (!didStartGlide) {
          didStartGlide = true
          glideOriginGrowthScale = growthScale
          setCanSkip(false)

          // Capture actual rendered SVG ink union rect (exact 'A' + 'I' cap bounds) at glide start
          if (aPathRef.current && iStemRef.current) {
            const aRect = aPathRef.current.getBoundingClientRect()
            const iRect = iStemRef.current.getBoundingClientRect()
            const left = Math.min(aRect.left, iRect.left)
            const top = Math.min(aRect.top, iRect.top)
            const right = Math.max(aRect.right, iRect.right)
            const bottom = Math.max(aRect.bottom, iRect.bottom)
            glideOriginBox = {
              cx: (left + right) / 2,
              cy: (top + bottom) / 2,
              height: Math.max(1, bottom - top),
            }
          } else if (aiBoundsRef.current) {
            const box = aiBoundsRef.current.getBoundingClientRect()
            glideOriginBox = {
              cx: box.left + box.width / 2,
              cy: box.top + box.height / 2,
              height: Math.max(1, box.height),
            }
          }

          const targetEl = document.getElementById('hero-ai-target')
          if (targetEl) {
            targetInkColor = getComputedStyle(targetEl).color || '#1d1d1f'
          }
          onGlideStartRef.current?.()
        }

        const glideFrame = Math.max(0, ((elapsed - T_GLIDE_START) / 1000) * 60)
        const glideS = Math.min(1, remotionSpring(glideFrame, 60, { stiffness: 120, damping: 21, mass: 1 }))

        // Fade white canvas gradually while hero reveals
        if (backdropRef.current) {
          const bgOpacity = 1 - Math.min(1, interpolate(elapsed, [T_GLIDE_START, T_GLIDE_START + 560], [0, 1]))
          backdropRef.current.style.opacity = String(bgOpacity.toFixed(4))
        }

        const targetEl = document.getElementById('hero-ai-target')
        if (stageRef.current) {
          if (targetEl && glideOriginBox) {
            const targetRect = targetEl.getBoundingClientRect()
            const targetFontSize = parseFloat(getComputedStyle(targetEl).fontSize) || targetRect.height
            const targetCapHeight = targetFontSize * 0.728

            // Align SVG 'AI' visual cap center onto #hero-ai-target's optical cap center (slightly above line-box mid)
            const targetCx = targetRect.left + targetRect.width / 2
            const targetCy = targetRect.top + targetRect.height * 0.485

            const dx = (targetCx - glideOriginBox.cx) * glideS
            const dy = (targetCy - glideOriginBox.cy) * glideS
            const targetScaleRatio = Math.max(0.14, Math.min(1.0, targetCapHeight / glideOriginBox.height))
            const totalScale = glideOriginGrowthScale * lerpNum(1, targetScaleRatio, glideS)

            stageRef.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${totalScale.toFixed(4)})`
            stageRef.current.style.color = glideS > 0.2 ? targetInkColor : '#1d1d1f'

            // Seamless 160ms cross-handoff at end of glide directly onto real DOM #hero-ai-target
            const handoffP = interpolate(elapsed, [T_DONE - 170, T_DONE], [0, 1])
            targetEl.style.opacity = String(handoffP.toFixed(4))
            stageRef.current.style.opacity = String((1 - handoffP).toFixed(4))
          } else {
            const fallbackOpacity = 1 - Math.min(1, interpolate(elapsed, [T_GLIDE_START, T_DONE - 80], [0, 1]))
            stageRef.current.style.transform = `translate3d(0, ${(120 * glideS).toFixed(2)}px, 0) scale(${(glideOriginGrowthScale * lerpNum(1, 0.5, glideS)).toFixed(4)})`
            stageRef.current.style.opacity = String(fallbackOpacity.toFixed(4))
          }
        }
      } else if (stageRef.current) {
        stageRef.current.style.transform = `translate3d(0, 0, 0) scale(${growthScale.toFixed(4)})`
        stageRef.current.style.opacity = '1'
        stageRef.current.style.color = '#1d1d1f'
      }

      if (elapsed >= T_DONE) {
        triggerFinish()
        return
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center select-none ${
        !canSkip ? 'pointer-events-none' : ''
      }`}
    >
      {/* Pure White Canvas Backdrop (gradually dissolves into active portfolio theme on glide) */}
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-white"
        style={{ willChange: 'opacity' }}
      />

      {/* Unified Vector Morph Stage (100% single bold display geometry, 0% overlap ghosting) */}
      <div
        ref={rootRef}
        className="relative z-10 flex items-center justify-center"
      >
        <div
          ref={stageRef}
          style={{ willChange: 'transform, opacity', transition: 'color 380ms ease' }}
          className="relative flex items-center justify-center text-[#1d1d1f]"
        >
          {/* Invisible measurement span exactly enclosing centered uppercase AI bounds in SVG coordinates */}
          <div className="relative h-[88px] w-[300px] sm:h-[116px] sm:w-[396px]">
            <div
              ref={aiBoundsRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-[14%] bottom-[16%] left-1/2 w-[27.8%] -translate-x-1/2"
            />

            <svg
              viewBox="0 0 340 100"
              className="h-full w-full overflow-visible"
              role="img"
              aria-label="archie AI intro mark"
            >
              {/* 'a' morphing seamlessly into uppercase 'A' */}
              <g
                ref={aGroupRef}
                transform={`translate(${INITIAL_OFFSETS.a.toFixed(2)}, 0)`}
              >
                <path
                  ref={aPathRef}
                  d={buildMorphAPath(0)}
                  fill="currentColor"
                  fillRule="evenodd"
                />
              </g>

              {/* Dissolving 'r c h e' letters */}
              <g
                ref={(el) => {
                  letterRefs.current.r = el
                }}
                transform={`translate(${INITIAL_OFFSETS.r.toFixed(2)}, 0)`}
                style={{ transformBox: 'fill-box', transformOrigin: 'center center', willChange: 'transform, opacity' }}
              >
                <path d={PATH_R} fill="currentColor" />
              </g>

              <g
                ref={(el) => {
                  letterRefs.current.c = el
                }}
                transform={`translate(${INITIAL_OFFSETS.c.toFixed(2)}, 0)`}
                style={{ transformBox: 'fill-box', transformOrigin: 'center center', willChange: 'transform, opacity' }}
              >
                <path d={PATH_C} fill="currentColor" />
              </g>

              <g
                ref={(el) => {
                  letterRefs.current.h = el
                }}
                transform={`translate(${INITIAL_OFFSETS.h.toFixed(2)}, 0)`}
                style={{ transformBox: 'fill-box', transformOrigin: 'center center', willChange: 'transform, opacity' }}
              >
                <path d={PATH_H} fill="currentColor" />
              </g>

              {/* 'i' stretching seamlessly into uppercase 'I' */}
              <g
                ref={iGroupRef}
                transform={`translate(${INITIAL_OFFSETS.i.toFixed(2)}, 0)`}
              >
                <path
                  ref={iStemRef}
                  d={buildRoundedRectPath(6.2, 32, 11.6, 52, 1.2)}
                  fill="currentColor"
                />
                <path
                  ref={iDotRef}
                  d={buildRoundedRectPath(6.2, 14, 11.6, 11, 2.4)}
                  fill="currentColor"
                />
              </g>

              <g
                ref={(el) => {
                  letterRefs.current.e = el
                }}
                transform={`translate(${INITIAL_OFFSETS.e.toFixed(2)}, 0)`}
                style={{ transformBox: 'fill-box', transformOrigin: 'center center', willChange: 'transform, opacity' }}
              >
                <path d={PATH_E} fill="currentColor" fillRule="evenodd" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Subtle Skip Pill */}
      {canSkip && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed right-6 bottom-6 z-20 flex cursor-pointer items-center gap-1.5 rounded-full border border-gray-200 bg-white/90 px-3 py-1 font-mono text-[11px] text-gray-500 shadow-xs backdrop-blur-md transition-all hover:border-gray-400 hover:text-gray-950 active:scale-95"
          title="Skip intro animation (Esc)"
        >
          <span>Skip</span>
          <kbd className="rounded border border-gray-200 bg-gray-100 px-1 py-0.5 text-[9px] text-gray-600">
            Esc
          </kbd>
        </button>
      )}
    </div>
  )
}
