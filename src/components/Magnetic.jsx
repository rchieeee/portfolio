import { useEffect, useRef } from 'react'
import gsap from 'gsap'

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export default function Magnetic({
  children,
  strength = 0.24,
  maxOffset = 5.5,
  pressScale = 0.96,
  className = '',
}) {
  const wrapRef = useRef(null)

  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof window === 'undefined') return undefined

    const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!canHoverFine || prefersReduced) return undefined

    const handlePointerMove = (e) => {
      const rect = el.getBoundingClientRect()
      const dx = clamp((e.clientX - (rect.left + rect.width / 2)) * strength, -maxOffset, maxOffset)
      const dy = clamp((e.clientY - (rect.top + rect.height / 2)) * strength, -maxOffset, maxOffset)

      gsap.to(el, {
        x: dx,
        y: dy,
        duration: 0.28,
        ease: 'power3.out',
        force3D: true,
        overwrite: 'auto',
      })
    }

    const handlePointerDown = () => {
      gsap.to(el, {
        scale: pressScale,
        duration: 0.12,
        ease: 'power2.out',
        force3D: true,
        overwrite: 'auto',
      })
    }

    const handlePointerUp = () => {
      gsap.to(el, {
        scale: 1,
        duration: 0.34,
        ease: 'elastic.out(1, 0.55)',
        force3D: true,
        overwrite: 'auto',
      })
    }

    const handlePointerLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.62,
        ease: 'elastic.out(1, 0.5)',
        force3D: true,
        overwrite: 'auto',
      })
    }

    el.addEventListener('pointermove', handlePointerMove)
    el.addEventListener('pointerdown', handlePointerDown)
    el.addEventListener('pointerup', handlePointerUp)
    el.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      el.removeEventListener('pointermove', handlePointerMove)
      el.removeEventListener('pointerdown', handlePointerDown)
      el.removeEventListener('pointerup', handlePointerUp)
      el.removeEventListener('pointerleave', handlePointerLeave)
      gsap.killTweensOf(el)
    }
  }, [strength, maxOffset, pressScale])

  return (
    <span ref={wrapRef} className={`magnetic-wrap inline-flex ${className}`}>
      {children}
    </span>
  )
}
