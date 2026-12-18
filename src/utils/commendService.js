import { useCallback, useEffect, useRef, useState } from 'react'
import { FIREBASE_DB_URL } from './leaderboardService'

const LOCAL_COUNT_KEY = 'archie_portfolio_commend_count'
const LOCAL_COMMENDED_KEY = 'archie_portfolio_commended'
const BROADCAST_NAME = 'archie_portfolio_commend'

function getCommendUrls() {
  const cleanUrl = (FIREBASE_DB_URL || '').replace(/\/$/, '')
  return {
    nodeUrl: cleanUrl ? `${cleanUrl}/leaderboard/__commend__.json` : '',
    winsUrl: cleanUrl ? `${cleanUrl}/leaderboard/__commend__/wins.json` : '',
  }
}

function readCachedCount() {
  try {
    const raw = localStorage.getItem(LOCAL_COUNT_KEY)
    const parsed = raw ? parseInt(raw, 10) : NaN
    return !Number.isNaN(parsed) && parsed >= 0 ? parsed : null
  } catch {
    return null
  }
}

function writeCachedCount(count) {
  try {
    if (typeof count === 'number' && !Number.isNaN(count) && count >= 0) {
      localStorage.setItem(LOCAL_COUNT_KEY, String(count))
    }
  } catch {}
}

function readHasCommended() {
  try {
    return localStorage.getItem(LOCAL_COMMENDED_KEY) === 'true'
  } catch {
    return false
  }
}

function markCommended() {
  try {
    localStorage.setItem(LOCAL_COMMENDED_KEY, 'true')
  } catch {}
}

function broadcastCount(count) {
  if (typeof BroadcastChannel === 'undefined') return
  try {
    const bc = new BroadcastChannel(BROADCAST_NAME)
    bc.postMessage({ count })
    bc.close()
  } catch {}
}

export async function fetchCommendCount() {
  const { winsUrl } = getCommendUrls()
  if (!winsUrl) return readCachedCount() ?? 0

  try {
    const res = await fetch(winsUrl, { headers: { Accept: 'application/json' }, cache: 'no-store' })
    if (!res.ok) return readCachedCount() ?? 0
    const data = await res.json()
    const num = typeof data === 'number' ? data : 0
    writeCachedCount(num)
    return num
  } catch {
    return readCachedCount() ?? 0
  }
}

// Non-blocking periodic sync + BroadcastChannel (avoids holding an open SSE connection idle)
export function subscribeCommendCount(onCount) {
  const { winsUrl } = getCommendUrls()
  let closed = false
  let bc = null

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      bc = new BroadcastChannel(BROADCAST_NAME)
      bc.onmessage = (evt) => {
        const val = evt?.data?.count
        if (!closed && typeof val === 'number' && val >= 0) {
          writeCachedCount(val)
          onCount(val)
        }
      }
    } catch {}
  }

  const intervalId = winsUrl
    ? setInterval(() => {
        if (!closed && typeof document !== 'undefined' && document.visibilityState === 'visible') {
          fetchCommendCount().then((latest) => {
            if (!closed && typeof latest === 'number') {
              onCount(latest)
            }
          })
        }
      }, 15000)
    : null

  return () => {
    closed = true
    if (intervalId) clearInterval(intervalId)
    if (bc) {
      try {
        bc.close()
      } catch {}
    }
  }
}

export async function incrementCommendCount(delta = 1, { keepalive = false } = {}) {
  const safeDelta = Math.max(1, Math.floor(delta))
  const { nodeUrl, winsUrl } = getCommendUrls()
  if (!nodeUrl) {
    const nextLocal = (readCachedCount() ?? 0) + safeDelta
    writeCachedCount(nextLocal)
    broadcastCount(nextLocal)
    return nextLocal
  }

  try {
    const patchRes = await fetch(nodeUrl, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      keepalive,
      body: JSON.stringify({
        name: '__commend__',
        diff: 'meta',
        wins: { '.sv': { increment: safeDelta } },
        updatedAt: Date.now(),
      }),
    })

    if (patchRes.ok) {
      const result = await patchRes.json()
      if (typeof result?.wins === 'number') {
        writeCachedCount(result.wins)
        broadcastCount(result.wins)
        return result.wins
      }
    }
  } catch {}

  try {
    let current = readCachedCount() ?? 0
    if (winsUrl) {
      const getRes = await fetch(winsUrl, { cache: 'no-store' })
      if (getRes.ok) {
        const existing = await getRes.json()
        if (typeof existing === 'number') current = existing
      }
    }
    const nextCount = current + safeDelta
    const putRes = await fetch(nodeUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      keepalive,
      body: JSON.stringify({
        name: '__commend__',
        diff: 'meta',
        wins: nextCount,
        updatedAt: Date.now(),
      }),
    })
    if (putRes.ok) {
      writeCachedCount(nextCount)
      broadcastCount(nextCount)
      return nextCount
    }
  } catch {}

  const fallbackNext = (readCachedCount() ?? 0) + safeDelta
  writeCachedCount(fallbackNext)
  broadcastCount(fallbackNext)
  return fallbackNext
}

export function useCommendCounter() {
  const [count, setCount] = useState(() => readCachedCount() ?? 0)
  const [hasCommended, setHasCommended] = useState(() => readHasCommended())
  const [isLoaded, setIsLoaded] = useState(() => readCachedCount() !== null)

  const queuedDeltaRef = useRef(0)
  const flushTimerRef = useRef(null)
  const inFlightWritesRef = useRef(0)

  const flushQueue = useCallback(async ({ keepalive = false } = {}) => {
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current)
      flushTimerRef.current = null
    }

    const delta = queuedDeltaRef.current
    if (delta <= 0) return null

    queuedDeltaRef.current = 0
    inFlightWritesRef.current += 1

    const syncedCount = await incrementCommendCount(delta, { keepalive })
    inFlightWritesRef.current = Math.max(0, inFlightWritesRef.current - 1)

    if (typeof syncedCount === 'number' && !keepalive) {
      setCount((prev) => {
        const next = Math.max(prev, syncedCount)
        writeCachedCount(next)
        return next
      })
    }
    return syncedCount
  }, [])

  useEffect(() => {
    let mounted = true

    fetchCommendCount().then((initial) => {
      if (!mounted) return
      setCount((prev) =>
        queuedDeltaRef.current > 0 || inFlightWritesRef.current > 0 ? Math.max(prev, initial) : initial
      )
      setIsLoaded(true)
    })

    const unsubscribe = subscribeCommendCount((liveCount) => {
      if (!mounted) return
      setCount((prev) =>
        queuedDeltaRef.current > 0 || inFlightWritesRef.current > 0 ? Math.max(prev, liveCount) : liveCount
      )
      setIsLoaded(true)
    })

    const handlePageHide = () => {
      if (queuedDeltaRef.current > 0) {
        flushQueue({ keepalive: true })
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && queuedDeltaRef.current > 0) {
        flushQueue({ keepalive: true })
      }
    }

    window.addEventListener('pagehide', handlePageHide)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      mounted = false
      window.removeEventListener('pagehide', handlePageHide)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      unsubscribe()
      if (queuedDeltaRef.current > 0) {
        flushQueue({ keepalive: true })
      }
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current)
        flushTimerRef.current = null
      }
    }
  }, [flushQueue])

  const triggerCommend = useCallback(() => {
    setHasCommended(true)
    markCommended()

    setCount((prev) => {
      const next = prev + 1
      writeCachedCount(next)
      broadcastCount(next)
      return next
    })

    queuedDeltaRef.current += 1
    if (queuedDeltaRef.current >= 15) {
      flushQueue()
    } else {
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current)
      }
      flushTimerRef.current = setTimeout(() => {
        flushQueue()
      }, 220)
    }
  }, [flushQueue])

  return {
    count,
    isLoaded,
    hasCommended,
    triggerCommend,
  }
}
