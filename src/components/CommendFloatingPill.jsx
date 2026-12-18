import { useCallback, useEffect, useRef, useState } from 'react'
import { sounds } from '../utils/audio'

export default function CommendFloatingPill({ commendState, hidden = false, visible = true }) {
  const [floatingPuffs, setFloatingPuffs] = useState([])
  const [isHolding, setIsHolding] = useState(false)

  const holdTimeoutRef = useRef(null)
  const pointerResetTimeoutRef = useRef(null)
  const puffTimeoutsRef = useRef(new Set())
  const pointerHandledRef = useRef(false)
  const triggerCommendRef = useRef(commendState?.triggerCommend)

  triggerCommendRef.current = commendState?.triggerCommend

  const stopHold = useCallback(() => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current)
      holdTimeoutRef.current = null
    }
    setIsHolding(false)
    if (pointerHandledRef.current && !pointerResetTimeoutRef.current) {
      pointerResetTimeoutRef.current = setTimeout(() => {
        pointerHandledRef.current = false
        pointerResetTimeoutRef.current = null
      }, 80)
    }
  }, [])

  useEffect(() => {
    if (hidden || !visible) {
      stopHold()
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
    const puffTimers = puffTimeoutsRef.current
    return () => {
      if (holdTimeoutRef.current) {
        clearTimeout(holdTimeoutRef.current)
        holdTimeoutRef.current = null
      }
      if (pointerResetTimeoutRef.current) {
        clearTimeout(pointerResetTimeoutRef.current)
        pointerResetTimeoutRef.current = null
      }
      puffTimers.forEach((timerId) => clearTimeout(timerId))
      puffTimers.clear()
    }
  }, [])

  const fireCommend = useCallback(() => {
    sounds.play('tick')
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    setFloatingPuffs((prev) => [...prev.slice(-5), id])
    const puffTimer = setTimeout(() => {
      puffTimeoutsRef.current.delete(puffTimer)
      setFloatingPuffs((prev) => prev.filter((item) => item !== id))
    }, 680)
    puffTimeoutsRef.current.add(puffTimer)

    triggerCommendRef.current?.()
  }, [])

  if (hidden || !commendState) return null

  const { count = 0, isLoaded = true, hasCommended = false } = commendState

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
    setIsHolding(true)

    fireCommend()

    let holdTicks = 0
    const scheduleNextHoldTick = () => {
      const nextDelay = holdTicks >= 5 ? 60 : 105
      holdTimeoutRef.current = setTimeout(() => {
        holdTicks += 1
        fireCommend()
        scheduleNextHoldTick()
      }, nextDelay)
    }

    holdTimeoutRef.current = setTimeout(() => {
      fireCommend()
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
    fireCommend()
  }

  return (
    <div
      className={`fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6 transition-all duration-400 ease-out ${
        visible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-4 scale-95 pointer-events-none'
      }`}
      aria-hidden={!visible}
    >
      {/* Tactile floating +1 feedback */}
      {floatingPuffs.map((puffId) => (
        <span
          key={puffId}
          aria-hidden="true"
          className="say-hi-float pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 text-[11px] font-semibold tracking-tight text-[#1d1d1f] tabular-nums dark:text-[#f5f5f7]"
        >
          +1
        </span>
      ))}

      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onPointerDown={handlePointerDown}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onBlur={stopHold}
        onClick={handleClick}
        onContextMenu={(e) => e.preventDefault()}
        title="Tap or hold to commend this portfolio (unlimited · synced live via Firebase)"
        aria-label={`Commend this portfolio, current count ${count}`}
        className={`apple-glass-bar inline-flex cursor-pointer select-none touch-none items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-[#1d1d1f] transition-all hover:scale-[1.03] active:scale-[0.95] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-[12.5px] dark:text-[#f5f5f7] ${
          isHolding
            ? 'scale-[0.94] ring-2 ring-[#1d1d1f]/20 dark:ring-[#f5f5f7]/25'
            : ''
        }`}
      >
        {/* Minimal 4-point sparkle icon */}
        <svg
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-300 ${
            hasCommended ? 'scale-110 text-[#1f9d55] dark:text-[#34c759]' : 'text-[#1d1d1f] dark:text-[#f5f5f7]'
          }`}
          viewBox="0 0 16 16"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M8 1.2L9.45 6.55L14.8 8L9.45 9.45L8 14.8L6.55 9.45L1.2 8L6.55 6.55Z" />
        </svg>

        <span className="sr-only">{hasCommended ? 'commended' : 'commend'}</span>
        <span aria-hidden="true" className="hidden sm:inline">
          {hasCommended ? 'commended' : 'commend'}
        </span>

        <span className="hidden h-3 w-px bg-black/15 sm:inline-block dark:bg-white/20" aria-hidden="true" />

        <span className="font-semibold tabular-nums">
          {isLoaded ? count.toLocaleString() : '—'}
        </span>
      </button>
    </div>
  )
}
