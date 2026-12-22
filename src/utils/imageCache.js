const loadedUrls = new Set()
const inFlight = new Map()

/**
 * Checks whether an image URL has already finished loading and decoding in this session.
 * @param {string | undefined | null} src
 * @returns {boolean}
 */
export function isImageLoaded(src) {
  return Boolean(src && loadedUrls.has(src))
}

/**
 * Marks an image URL as loaded in the session cache and clears any pending handle.
 * @param {string | undefined | null} src
 */
export function markImageLoaded(src) {
  if (!src) return
  loadedUrls.add(src)
  inFlight.delete(src)
}

/**
 * Prefetches and asynchronously decodes an image so it renders instantaneously on demand.
 * Deduplicates concurrent requests for the same URL and fails gracefully.
 * @param {string | undefined | null} src
 * @returns {Promise<void>}
 */
export function preloadImage(src) {
  if (!src || typeof Image === 'undefined' || loadedUrls.has(src)) {
    return Promise.resolve()
  }

  if (inFlight.has(src)) {
    return inFlight.get(src)
  }

  const promise = new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'

    const finish = () => {
      markImageLoaded(src)
      resolve()
    }

    const fail = () => {
      inFlight.delete(src)
      resolve()
    }

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish)
      } else {
        finish()
      }
    }
    img.onerror = fail
    img.src = src

    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish)
      } else {
        finish()
      }
    }
  })

  inFlight.set(src, promise)
  return promise
}

/**
 * Preloads a batch of image URLs concurrently.
 * @param {Array<string | undefined | null>} urls
 */
export function preloadBatch(urls) {
  if (!Array.isArray(urls)) return
  urls.filter(Boolean).forEach((url) => {
    preloadImage(url)
  })
}

/**
 * Schedules background image preloading during browser idle time so initial render and scroll stay instantaneous.
 * Returns a cancel function safe to call from React effect cleanups.
 * @param {Array<string | undefined | null>} urls
 * @returns {() => void}
 */
export function scheduleIdlePreload(urls) {
  if (typeof window === 'undefined' || !Array.isArray(urls) || urls.length === 0) {
    return () => {}
  }

  let cancelled = false
  const run = () => {
    if (!cancelled) preloadBatch(urls)
  }

  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(run, { timeout: 2000 })
    return () => {
      cancelled = true
      window.cancelIdleCallback?.(id)
    }
  }

  const timer = window.setTimeout(run, 600)
  return () => {
    cancelled = true
    window.clearTimeout(timer)
  }
}
