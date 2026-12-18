import { useEffect, useState } from 'react'

export default function KineticTypeText({
  text = '',
  active = true,
  delayMs = 200,
  speedMs = 20,
  charsPerTick = 2,
  className = '',
}) {
  const [visibleCount, setVisibleCount] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return text.length
    }
    return active ? 0 : text.length
  })

  const [showCaret, setShowCaret] = useState(active)

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !active) {
      setVisibleCount(text.length)
      setShowCaret(false)
      return undefined
    }

    setVisibleCount(0)
    setShowCaret(true)

    let intervalId = null
    let hideTimerId = null

    const startTimerId = setTimeout(() => {
      intervalId = setInterval(() => {
        setVisibleCount((prev) => {
          const next = Math.min(text.length, prev + charsPerTick)
          if (next >= text.length) {
            if (intervalId) {
              clearInterval(intervalId)
              intervalId = null
            }
            hideTimerId = setTimeout(() => setShowCaret(false), 450)
          }
          return next
        })
      }, speedMs)
    }, delayMs)

    return () => {
      clearTimeout(startTimerId)
      if (intervalId) clearInterval(intervalId)
      if (hideTimerId) clearTimeout(hideTimerId)
    }
  }, [text, active, delayMs, speedMs, charsPerTick])

  const renderedText = text.slice(0, visibleCount)

  return (
    <span className={`relative block ${className}`}>
      <span className="sr-only">{text}</span>
      {/* Invisible full copy locks box dimensions so 0px layout shift occurs during typing */}
      <span aria-hidden="true" className="invisible select-none">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {renderedText}
        {showCaret && <span className="kinetic-caret" />}
      </span>
    </span>
  )
}
