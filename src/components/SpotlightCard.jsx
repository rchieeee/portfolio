import { useRef } from 'react'

export default function SpotlightCard({
  children,
  className = '',
  interactive = false,
  tilt: _tilt = false,
  spotlightColor: _spotlightColor,
  spotlightColorLight: _spotlightColorLight,
  onPointerMove: externalPointerMove,
  onPointerLeave: externalPointerLeave,
  ...props
}) {
  const cardRef = useRef(null)
  const radiusClass = /\brounded-/.test(className) ? '' : 'rounded-[28px]'

  const handlePointerMove = (e) => {
    externalPointerMove?.(e)
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--rim-x', `${Math.round(e.clientX - rect.left)}px`)
    el.style.setProperty('--rim-y', `${Math.round(e.clientY - rect.top)}px`)
    el.style.setProperty('--rim-opacity', '1')
  }

  const handlePointerLeave = (e) => {
    externalPointerLeave?.(e)
    const el = cardRef.current
    if (!el) return
    el.style.setProperty('--rim-opacity', '0')
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`apple-glass apple-glass-rim ${radiusClass} ${
        interactive ? 'apple-glass-interactive' : ''
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  )
}
