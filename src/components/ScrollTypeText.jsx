import { useEffect, useRef, useState } from 'react'

export default function ScrollTypeText({
  text = '',
  speedMs = 24,
  charsPerTick = 1,
  className = '',
}) {
  const containerRef = useRef(null)
  const [visibleCount, setVisibleCount] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return text.length
    }
    return 0
  })
  const [showCaret, setShowCaret] = useState(false)
  const hasTriggeredRef = useRef(false)

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setVisibleCount(text.length)
      setShowCaret(false)
      return undefined
    }

    const el = containerRef.current
    if (!el) return undefined

    let intervalId = null
    let hideTimerId = null

    const startTyping = () => {
      if (hasTriggeredRef.current) return
      hasTriggeredRef.current = true
      setVisibleCount(0)
      setShowCaret(true)

      intervalId = setInterval(() => {
        setVisibleCount((prev) => {
          const next = Math.min(text.length, prev + charsPerTick)
          if (next >= text.length) {
            if (intervalId) {
              clearInterval(intervalId)
              intervalId = null
            }
            hideTimerId = setTimeout(() => setShowCaret(false), 400)
          }
          return next
        })
      }, speedMs)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startTyping()
            observer.disconnect()
          }
        })
      },
      { threshold: 0.2, rootMargin: '0px 0px -20px 0px' }
    )

    observer.observe(el)

    return () => {
      observer.disconnect()
      if (intervalId) clearInterval(intervalId)
      if (hideTimerId) clearTimeout(hideTimerId)
    }
  }, [text, speedMs, charsPerTick])

  const renderedText = text.slice(0, visibleCount)

  return (
    <span ref={containerRef} className={`relative inline-block ${className}`}>
      <span className="sr-only">{text}</span>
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
