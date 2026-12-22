import { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { sounds } from '../utils/audio'
import { scheduleIdlePreload } from '../utils/imageCache'
import { PORTRAIT_SMOOTH_MASK_URI, PORTRAIT_STIPPLE_OVERLAY_URI } from '../utils/pixelFadeMask'

const MASK_URL = '/profile_picture/portrait_mask.webp'

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

/**
 * Option 2 (Upgraded) — Apple Spatial Studio Lighting + 3D Sculpture Float.
 * Pure, borderless executive portrait with zero frame, text, or badge:
 *   - Subtle ambient breathing float (paused on hover, disabled for reduced motion)
 *   - Dual-layer grounded spatial shadows (far ambient lift + tight near contact shadow)
 *   - 3-point cinema studio lighting (softbox key, directional silhouette rim catch, fill bounce)
 *   - Magnetic pull, 3D tilt, tactile press-squish, and elastic recoil on mouse leave
 */
export default function AppleDepthPortrait({ alt }) {
  const wrapperRef = useRef(null)
  const floatRef = useRef(null)
  const tiltRef = useRef(null)
  const shadowFarRef = useRef(null)
  const shadowNearRef = useRef(null)
  const rimContourRef = useRef(null)
  const fgRef = useRef(null)
  const keyLightRef = useRef(null)
  const fillLightRef = useRef(null)
  const breatheTweenRef = useRef(null)

  const stateRef = useRef({
    x: 0,
    y: 0,
    rotX: 0,
    rotY: 0,
    scale: 1,
    tX: 0,
    tY: 0,
    tRotX: 0,
    tRotY: 0,
    tScale: 1,
    pressScale: 1,
    shFarX: 0,
    shFarY: 0,
    shFarScale: 1,
    shFarAlpha: 0.3,
    tShFarX: 0,
    tShFarY: 0,
    tShFarScale: 1,
    tShFarAlpha: 0.3,
    shNearX: 0,
    shNearY: 0,
    tShNearX: 0,
    tShNearY: 0,
    rimX: 0,
    rimY: 0,
    rimAlpha: 0,
    tRimX: 0,
    tRimY: 0,
    tRimAlpha: 0,
    fgX: 0,
    fgY: 0,
    tFgX: 0,
    tFgY: 0,
    lightX: 50,
    lightY: 24,
    tLightX: 50,
    tLightY: 24,
    lightAlpha: 0,
    tLightAlpha: 0,
    hovering: false,
    tickerActive: false,
    reducedMotion: false,
    sweepTl: null,
    tickFn: null,
  })

  // Idle preload silhouette mask so cast shadows & rim contour lock cleanly
  useEffect(() => scheduleIdlePreload([MASK_URL]), [])

  const killRecoilTweens = useCallback(() => {
    const els = [
      tiltRef.current,
      shadowFarRef.current,
      shadowNearRef.current,
      rimContourRef.current,
      fgRef.current,
      keyLightRef.current,
      fillLightRef.current,
    ].filter(Boolean)
    els.forEach((el) => gsap.killTweensOf(el))
  }, [])

  const applyFrame = useCallback(() => {
    const s = stateRef.current
    const tiltEl = tiltRef.current
    const shadowFarEl = shadowFarRef.current
    const shadowNearEl = shadowNearRef.current
    const rimContourEl = rimContourRef.current
    const fgEl = fgRef.current
    const keyEl = keyLightRef.current
    const fillEl = fillLightRef.current

    if (s.reducedMotion) {
      if (tiltEl) tiltEl.style.transform = 'none'
      if (shadowFarEl) {
        shadowFarEl.style.transform = 'none'
        shadowFarEl.style.opacity = '0.3'
      }
      if (shadowNearEl) shadowNearEl.style.transform = 'none'
      if (rimContourEl) {
        rimContourEl.style.transform = 'none'
        rimContourEl.style.opacity = '0'
      }
      if (fgEl) fgEl.style.transform = 'none'
      if (keyEl) keyEl.style.opacity = '0'
      if (fillEl) fillEl.style.opacity = '0'
      return
    }

    if (tiltEl) {
      tiltEl.style.transform = `perspective(1000px) translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotateX(${s.rotX.toFixed(2)}deg) rotateY(${s.rotY.toFixed(2)}deg) scale(${s.scale.toFixed(4)})`
    }

    if (shadowFarEl) {
      shadowFarEl.style.transform = `translate3d(${s.shFarX.toFixed(2)}px, ${s.shFarY.toFixed(2)}px, 0) scale(${s.shFarScale.toFixed(4)})`
      shadowFarEl.style.opacity = clamp(s.shFarAlpha, 0, 1).toFixed(3)
    }

    if (shadowNearEl) {
      shadowNearEl.style.transform = `translate3d(${s.shNearX.toFixed(2)}px, ${s.shNearY.toFixed(2)}px, 0)`
    }

    if (rimContourEl) {
      rimContourEl.style.transform = `translate3d(${s.rimX.toFixed(2)}px, ${s.rimY.toFixed(2)}px, 0)`
      rimContourEl.style.opacity = clamp(s.rimAlpha, 0, 1).toFixed(3)
    }

    if (fgEl) {
      fgEl.style.transform = `translate3d(${s.fgX.toFixed(2)}px, ${s.fgY.toFixed(2)}px, 0)`
    }

    if (keyEl) {
      keyEl.style.background = `radial-gradient(64% 54% at ${s.lightX.toFixed(1)}% ${s.lightY.toFixed(1)}%, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.16) 42%, transparent 72%)`
      keyEl.style.opacity = clamp(s.lightAlpha, 0, 1).toFixed(3)
    }

    if (fillEl) {
      const fx = 100 - s.lightX
      const fy = 100 - s.lightY
      fillEl.style.background = `radial-gradient(54% 46% at ${fx.toFixed(1)}% ${fy.toFixed(1)}%, rgba(255,255,255,0.24) 0%, transparent 66%)`
      fillEl.style.opacity = clamp(s.lightAlpha * 0.9, 0, 1).toFixed(3)
    }
  }, [])

  const stopTicker = useCallback(() => {
    const s = stateRef.current
    if (!s.tickerActive || !s.tickFn) return
    gsap.ticker.remove(s.tickFn)
    s.tickerActive = false
  }, [])

  const ensureTicker = useCallback(() => {
    const s = stateRef.current
    if (s.tickerActive || s.reducedMotion) return

    const tickFn = (_time, deltaMs) => {
      const dt = Math.min(0.05, Math.max(0.001, (deltaMs || 16.6) / 1000))
      const k = 1 - Math.exp(-8.5 * dt)

      s.x += (s.tX - s.x) * k
      s.y += (s.tY - s.y) * k
      s.rotX += (s.tRotX - s.rotX) * k
      s.rotY += (s.tRotY - s.rotY) * k
      const targetS = s.tScale * s.pressScale
      s.scale += (targetS - s.scale) * (1 - Math.exp(-13 * dt))

      s.shFarX += (s.tShFarX - s.shFarX) * k
      s.shFarY += (s.tShFarY - s.shFarY) * k
      s.shFarScale += (s.tShFarScale - s.shFarScale) * k
      s.shFarAlpha += (s.tShFarAlpha - s.shFarAlpha) * k
      s.shNearX += (s.tShNearX - s.shNearX) * k
      s.shNearY += (s.tShNearY - s.shNearY) * k

      s.rimX += (s.tRimX - s.rimX) * k
      s.rimY += (s.tRimY - s.rimY) * k
      s.rimAlpha += (s.tRimAlpha - s.rimAlpha) * k

      s.fgX += (s.tFgX - s.fgX) * k
      s.fgY += (s.tFgY - s.fgY) * k

      s.lightX += (s.tLightX - s.lightX) * k
      s.lightY += (s.tLightY - s.lightY) * k
      s.lightAlpha += (s.tLightAlpha - s.lightAlpha) * k

      applyFrame()
    }

    s.tickFn = tickFn
    s.tickerActive = true
    gsap.ticker.add(tickFn)
  }, [applyFrame])

  const elasticReturnToRest = useCallback(() => {
    const s = stateRef.current
    stopTicker()

    // Reset internal mirrors cleanly so next hover starts smoothly
    s.x = 0
    s.y = 0
    s.rotX = 0
    s.rotY = 0
    s.scale = 1
    s.tX = 0
    s.tY = 0
    s.tRotX = 0
    s.tRotY = 0
    s.tScale = 1
    s.pressScale = 1
    s.shFarX = 0
    s.shFarY = 0
    s.shFarScale = 1
    s.shFarAlpha = 0.3
    s.tShFarX = 0
    s.tShFarY = 0
    s.tShFarScale = 1
    s.tShFarAlpha = 0.3
    s.shNearX = 0
    s.shNearY = 0
    s.tShNearX = 0
    s.tShNearY = 0
    s.rimX = 0
    s.rimY = 0
    s.rimAlpha = 0
    s.tRimX = 0
    s.tRimY = 0
    s.tRimAlpha = 0
    s.fgX = 0
    s.fgY = 0
    s.tFgX = 0
    s.tFgY = 0
    s.lightX = 50
    s.lightY = 24
    s.tLightX = 50
    s.tLightY = 24
    s.lightAlpha = 0
    s.tLightAlpha = 0

    if (s.reducedMotion) {
      applyFrame()
      return
    }

    killRecoilTweens()

    if (tiltRef.current) {
      gsap.to(tiltRef.current, {
        x: 0,
        y: 0,
        rotationX: 0,
        rotationY: 0,
        scale: 1,
        transformPerspective: 1000,
        duration: 0.78,
        ease: 'elastic.out(1, 0.62)',
        force3D: true,
        overwrite: 'auto',
      })
    }

    if (shadowFarRef.current) {
      gsap.to(shadowFarRef.current, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 0.3,
        duration: 0.78,
        ease: 'elastic.out(1, 0.62)',
        force3D: true,
        overwrite: 'auto',
      })
    }

    if (shadowNearRef.current) {
      gsap.to(shadowNearRef.current, {
        x: 0,
        y: 0,
        duration: 0.78,
        ease: 'elastic.out(1, 0.62)',
        force3D: true,
        overwrite: 'auto',
      })
    }

    if (rimContourRef.current) {
      gsap.to(rimContourRef.current, {
        x: 0,
        y: 0,
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        force3D: true,
        overwrite: 'auto',
      })
    }

    if (fgRef.current) {
      gsap.to(fgRef.current, {
        x: 0,
        y: 0,
        duration: 0.78,
        ease: 'elastic.out(1, 0.62)',
        force3D: true,
        overwrite: 'auto',
      })
    }

    if (keyLightRef.current) {
      gsap.to(keyLightRef.current, {
        opacity: 0,
        duration: 0.42,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    if (fillLightRef.current) {
      gsap.to(fillLightRef.current, {
        opacity: 0,
        duration: 0.42,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    breatheTweenRef.current?.resume()
  }, [applyFrame, killRecoilTweens, stopTicker])

  // Ambient breathing float + reduced-motion listener + unmount cleanup
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const s = stateRef.current

    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const setupBreathing = () => {
      breatheTweenRef.current?.kill()
      breatheTweenRef.current = null
      if (!s.reducedMotion && floatRef.current) {
        gsap.set(floatRef.current, { y: -2.5 })
        breatheTweenRef.current = gsap.to(floatRef.current, {
          y: 2.5,
          duration: 4.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          force3D: true,
        })
      } else if (floatRef.current) {
        gsap.set(floatRef.current, { y: 0 })
      }
    }

    const syncMotion = () => {
      s.reducedMotion = mqMotion.matches
      if (s.reducedMotion) {
        s.sweepTl?.kill()
        s.sweepTl = null
        killRecoilTweens()
        stopTicker()
        applyFrame()
      }
      setupBreathing()
    }

    syncMotion()
    mqMotion.addEventListener?.('change', syncMotion)

    return () => {
      mqMotion.removeEventListener?.('change', syncMotion)
      s.sweepTl?.kill()
      s.sweepTl = null
      breatheTweenRef.current?.kill()
      breatheTweenRef.current = null
      killRecoilTweens()
      stopTicker()
    }
  }, [applyFrame, killRecoilTweens, stopTicker])

  const updatePointerTarget = (e) => {
    const rect = wrapperRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return

    const s = stateRef.current
    const nx = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5)
    const ny = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5)

    // Magnetic drift + sculpted 3D perspective tilt
    s.tX = nx * 14 // ±7px
    s.tY = ny * 10 // ±5px
    s.tRotY = nx * 15 // ±7.5deg
    s.tRotX = -ny * 12 // ±6deg
    s.tScale = 1.03

    // Dual grounded shadows shifting opposite the cursor light
    s.tShFarX = -nx * 36 // ±18px
    s.tShFarY = -ny * 28 // ±14px
    s.tShFarScale = 1.05
    s.tShFarAlpha = 1
    s.tShNearX = -nx * 14 // ±7px
    s.tShNearY = -ny * 10 // ±5px

    // Directional silhouette rim highlight shifts toward light side (±3px)
    s.tRimX = nx * 6
    s.tRimY = ny * 4
    s.tRimAlpha = 0.55

    // Subtle foreground float for ~24px stereo depth against far shadow
    s.tFgX = nx * 12 // ±6px
    s.tFgY = ny * 8 // ±4px

    // Softbox key & opposite fill light coordinates
    s.tLightX = (nx + 0.5) * 100
    s.tLightY = (ny + 0.5) * 100
    s.tLightAlpha = 0.88
  }

  const handlePointerEnter = (e) => {
    if (e.pointerType === 'touch') return
    const s = stateRef.current
    s.sweepTl?.kill()
    s.sweepTl = null
    killRecoilTweens()
    breatheTweenRef.current?.pause()
    s.hovering = true
    sounds.play('hover')
    if (!s.reducedMotion) {
      updatePointerTarget(e)
      ensureTicker()
    }
  }

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return
    const s = stateRef.current
    if (!s.hovering) {
      killRecoilTweens()
      breatheTweenRef.current?.pause()
      s.hovering = true
    }
    if (!s.reducedMotion) {
      updatePointerTarget(e)
      ensureTicker()
    }
  }

  const handlePointerDown = (e) => {
    const s = stateRef.current
    if (e.pointerType === 'touch') {
      if (s.reducedMotion) return
      s.sweepTl?.kill()
      killRecoilTweens()
      breatheTweenRef.current?.pause()
      s.hovering = false
      sounds.play('hover')
      ensureTicker()

      const tl = gsap.timeline({
        onComplete: () => {
          s.sweepTl = null
          elasticReturnToRest()
        },
      })

      tl.to(s, {
        tX: -5,
        tY: -2,
        tRotY: -6.5,
        tRotX: 3,
        tScale: 1.03,
        tShFarX: 15,
        tShFarY: -9,
        tShFarScale: 1.05,
        tShFarAlpha: 0.95,
        tShNearX: 6,
        tShNearY: -4,
        tRimX: -2.8,
        tRimY: 1,
        tRimAlpha: 0.52,
        tFgX: -4,
        tFgY: 2,
        tLightX: 18,
        tLightY: 26,
        tLightAlpha: 0.85,
        duration: 0.58,
        ease: 'power2.out',
      }).to(s, {
        tX: 5,
        tY: 2,
        tRotY: 6.5,
        tRotX: -2.5,
        tShFarX: -15,
        tShFarY: 9,
        tShNearX: -6,
        tShNearY: 4,
        tRimX: 2.8,
        tRimY: -1,
        tFgX: 4,
        tFgY: -2,
        tLightX: 82,
        tLightY: 36,
        duration: 0.77,
        ease: 'power2.inOut',
      })

      s.sweepTl = tl
      return
    }

    // Desktop tactile press-squish
    if (!s.reducedMotion) {
      s.pressScale = 0.985
      sounds.play('tick')
      ensureTicker()
    }
  }

  const handlePointerUp = (e) => {
    if (e.pointerType === 'touch') return
    stateRef.current.pressScale = 1
    if (stateRef.current.hovering) ensureTicker()
  }

  const handlePointerLeave = (e) => {
    if (e.pointerType === 'touch') return
    const s = stateRef.current
    s.hovering = false
    s.pressScale = 1
    elasticReturnToRest()
  }

  return (
    <div
      ref={wrapperRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      style={{
        maskImage: PORTRAIT_SMOOTH_MASK_URI,
        WebkitMaskImage: PORTRAIT_SMOOTH_MASK_URI,
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
      }}
      className="pointer-events-auto relative mx-auto aspect-[4/5] w-[225px] select-none sm:w-[270px] lg:mr-0 lg:ml-auto lg:w-full lg:max-w-[345px]"
    >
      <div ref={floatRef} className="relative h-full w-full will-change-transform">
        <div
          ref={tiltRef}
          className="relative h-full w-full will-change-transform"
          style={{ transformOrigin: 'center center' }}
        >
          {/* Far Ambient Lift Shadow */}
          <div
            ref={shadowFarRef}
            aria-hidden="true"
            style={{
              opacity: 0.3,
              maskImage: `url('${MASK_URL}')`,
              WebkitMaskImage: `url('${MASK_URL}')`,
              maskSize: '100% 100%',
              WebkitMaskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
            }}
            className="pointer-events-none absolute inset-0 z-0 will-change-transform"
          >
            <div className="h-full w-full bg-black/[0.13] blur-2xl dark:bg-white/[0.075]" />
          </div>

          {/* Near Tight Contact Shadow */}
          <div
            ref={shadowNearRef}
            aria-hidden="true"
            style={{
              maskImage: `url('${MASK_URL}')`,
              WebkitMaskImage: `url('${MASK_URL}')`,
              maskSize: '100% 100%',
              WebkitMaskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
            }}
            className="pointer-events-none absolute inset-0 z-0 will-change-transform"
          >
            <div className="h-full w-full bg-black/[0.11] blur-lg dark:bg-white/[0.06]" />
          </div>

          {/* Directional Silhouette Contour Rim Highlight */}
          <div
            ref={rimContourRef}
            aria-hidden="true"
            style={{
              opacity: 0,
              maskImage: `url('${MASK_URL}')`,
              WebkitMaskImage: `url('${MASK_URL}')`,
              maskSize: '100% 100%',
              WebkitMaskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
            }}
            className="pointer-events-none absolute inset-0 z-[5] will-change-transform"
          >
            <div className="h-full w-full bg-white/75 blur-[2px] dark:bg-white/45" />
          </div>

          {/* Foreground Cutout Portrait + Softbox Key & Opposite Fill Bounce */}
          <div
            ref={fgRef}
            style={{
              maskImage: `url('${MASK_URL}')`,
              WebkitMaskImage: `url('${MASK_URL}')`,
              maskSize: '100% 100%',
              WebkitMaskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
            }}
            className="relative z-10 h-full w-full will-change-transform"
          >
            <img
              src="/profile_picture/portrait_light.webp"
              alt={alt}
              width={800}
              height={1000}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover object-top dark:hidden"
            />
            <img
              src="/profile_picture/portrait_dark.webp"
              alt={alt}
              width={800}
              height={1000}
              decoding="async"
              fetchPriority="high"
              className="hidden h-full w-full object-cover object-top dark:block"
            />

            {/* Softbox Key-Light */}
            <div
              ref={keyLightRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 mix-blend-soft-light"
            />

            {/* Opposite Studio Fill Bounce */}
            <div
              ref={fillLightRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 mix-blend-overlay"
            />
          </div>

          {/* Whisper-Subtle Lower Stipple Fade Texture */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage: PORTRAIT_STIPPLE_OVERLAY_URI,
              maskImage: 'linear-gradient(to bottom, transparent 48%, rgba(0,0,0,0.45) 75%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 48%, rgba(0,0,0,0.45) 75%, transparent 100%)',
            }}
            className="pointer-events-none absolute inset-0 z-20 opacity-60 dark:invert"
          />
        </div>
      </div>
    </div>
  )
}
