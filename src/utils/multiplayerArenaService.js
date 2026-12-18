import { FIREBASE_DB_URL } from './leaderboardService'

const VISITOR_ID_KEY = 'archie_arcade_visitor_id'
const ACTIVE_TTL_MS = 28000
const CHALLENGE_TTL_MS = 45000
const ARCADE_BC_NAME = 'archie_arcade_v1'

function getArcadeBaseUrl() {
  const cleanUrl = (FIREBASE_DB_URL || '').replace(/\/$/, '')
  return cleanUrl ? `${cleanUrl}/leaderboard/__arcade__` : ''
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  if (typeof AbortController === 'undefined' || options.keepalive) {
    return fetch(url, options)
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

function emitBroadcast(channelEvent, payload) {
  if (typeof BroadcastChannel === 'undefined') return
  try {
    const bc = new BroadcastChannel(ARCADE_BC_NAME)
    bc.postMessage({ type: channelEvent, payload, ts: Date.now() })
    bc.close()
  } catch {}
}

function listenBroadcast(channelEvent, handler) {
  if (typeof BroadcastChannel === 'undefined') return () => {}
  let bc = null
  try {
    bc = new BroadcastChannel(ARCADE_BC_NAME)
    bc.onmessage = (evt) => {
      if (evt?.data?.type === channelEvent) {
        handler(evt.data.payload)
      }
    }
  } catch {}
  return () => {
    if (bc) {
      try {
        bc.close()
      } catch {}
    }
  }
}

export function getOrCreateVisitorId() {
  try {
    const existing = sessionStorage.getItem(VISITOR_ID_KEY)
    if (existing) return existing
    const fresh = `v_${Math.random().toString(36).slice(2, 8)}`
    sessionStorage.setItem(VISITOR_ID_KEY, fresh)
    return fresh
  } catch {
    return `v_${Math.random().toString(36).slice(2, 8)}`
  }
}

export function generateRoomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 6; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return out
}

export function buildInviteUrl(code) {
  if (typeof window === 'undefined') return ''
  return `${window.location.origin}/?join=${encodeURIComponent(code)}`
}

// ── 1. Live Visitor Presence (Zero Idle SSE Sockets) ──
export async function heartbeatPresence(visitorId, name, status = 'idle') {
  const base = getArcadeBaseUrl()
  const record = {
    id: visitorId,
    name: name?.trim() || 'Guest',
    status,
    lastSeen: Date.now(),
  }
  emitBroadcast('presence_ping', record)
  if (!base || !visitorId) return
  try {
    await fetchWithTimeout(`${base}/presence/${visitorId}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    })
  } catch {}
}

export async function removePresence(visitorId, { keepalive = false } = {}) {
  const base = getArcadeBaseUrl()
  emitBroadcast('presence_remove', { id: visitorId })
  if (!base || !visitorId) return
  try {
    await fetchWithTimeout(`${base}/presence/${visitorId}.json`, {
      method: 'DELETE',
      keepalive,
    })
  } catch {}
}

export function subscribeOnlineVisitors(visitorId, onVisitors) {
  const base = getArcadeBaseUrl()
  let closed = false
  const localCache = new Map()

  const emitMerged = (remoteMap) => {
    if (closed) return
    const merged = new Map()
    const now = Date.now()
    if (remoteMap && typeof remoteMap === 'object') {
      Object.values(remoteMap).forEach((v) => {
        if (v && v.id) merged.set(v.id, v)
      })
    }
    localCache.forEach((v, id) => {
      const existing = merged.get(id)
      if (!existing || (v.lastSeen || 0) >= (existing.lastSeen || 0)) {
        merged.set(id, v)
      }
    })
    const active = Array.from(merged.values())
      .filter((v) => v && v.id && v.id !== visitorId && now - (v.lastSeen || 0) < ACTIVE_TTL_MS)
      .sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0))
    onVisitors(active)
  }

  let lastRemoteMap = null
  const fetchSnapshot = async () => {
    if (!base) {
      emitMerged(null)
      return
    }
    try {
      const res = await fetchWithTimeout(`${base}/presence.json`, { cache: 'no-store' })
      if (res.ok && !closed) {
        lastRemoteMap = await res.json()
        emitMerged(lastRemoteMap)
      }
    } catch {
      emitMerged(lastRemoteMap)
    }
  }

  const unsubPing = listenBroadcast('presence_ping', (rec) => {
    if (rec?.id && rec.id !== visitorId) {
      localCache.set(rec.id, rec)
      emitMerged(lastRemoteMap)
    }
  })

  const unsubRemove = listenBroadcast('presence_remove', (info) => {
    if (info?.id) {
      localCache.delete(info.id)
      emitMerged(lastRemoteMap)
    }
  })

  fetchSnapshot()
  const intervalId = setInterval(fetchSnapshot, 4000)

  return () => {
    closed = true
    clearInterval(intervalId)
    unsubPing()
    unsubRemove()
  }
}

// ── 2. Direct Visitor-to-Visitor Challenge Flow ──
export async function createRoom(hostId, hostName, providedCode = null) {
  const base = getArcadeBaseUrl()
  if (!base) return { error: 'Multiplayer service unavailable' }

  const code = (providedCode || generateRoomCode()).toUpperCase()
  const room = {
    code,
    hostId,
    hostName: hostName?.trim() || 'Host',
    guestId: null,
    guestName: null,
    status: 'waiting',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }

  try {
    const res = await fetchWithTimeout(`${base}/rooms/${code}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(room),
    })
    if (!res.ok) return { error: 'Could not create lobby.' }
    emitBroadcast(`room_${code}`, room)
    return { code, inviteUrl: buildInviteUrl(code), room }
  } catch {
    return { error: 'Network error creating lobby.' }
  }
}

export async function joinRoom(code, guestId, guestName) {
  const base = getArcadeBaseUrl()
  const cleanCode = String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
  if (!base || cleanCode.length < 4) return { error: 'Invalid room code.' }

  try {
    const getRes = await fetchWithTimeout(`${base}/rooms/${cleanCode}.json`, { cache: 'no-store' })
    if (!getRes.ok) return { error: 'Lobby not found.' }
    const existing = await getRes.json()
    if (!existing || existing.status === 'ended') {
      return { error: 'Lobby expired or already closed.' }
    }
    if (existing.guestId && existing.guestId !== guestId && existing.status === 'playing') {
      return { error: 'Lobby already has an active player.' }
    }

    const patch = {
      guestId,
      guestName: guestName?.trim() || 'Challenger',
      status: 'playing',
      updatedAt: Date.now(),
    }
    const patchRes = await fetchWithTimeout(`${base}/rooms/${cleanCode}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
    if (!patchRes.ok) return { error: 'Could not join lobby.' }
    const mergedRoom = { ...existing, ...patch }
    emitBroadcast(`room_${cleanCode}`, mergedRoom)
    return { code: cleanCode, room: mergedRoom }
  } catch {
    return { error: 'Network error joining lobby.' }
  }
}

export async function leaveRoom(code, { keepalive = false } = {}) {
  const base = getArcadeBaseUrl()
  emitBroadcast(`room_${code}`, { code, status: 'ended', updatedAt: Date.now() })
  if (!base || !code) return
  try {
    await fetchWithTimeout(`${base}/rooms/${code}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      keepalive,
      body: JSON.stringify({ status: 'ended', updatedAt: Date.now() }),
    })
  } catch {}
}

export function subscribeRoom(code, onRoom) {
  const base = getArcadeBaseUrl()
  if (!base || !code) return () => {}

  let closed = false

  const fetchRoom = async () => {
    try {
      const res = await fetchWithTimeout(`${base}/rooms/${code}.json`, { cache: 'no-store' })
      if (!res.ok || closed) return
      const data = await res.json()
      if (!closed) onRoom(data || null)
    } catch {}
  }

  const unsubLocal = listenBroadcast(`room_${code}`, (room) => {
    if (!closed && room) onRoom(room)
  })

  fetchRoom()
  const intervalId = setInterval(fetchRoom, 900)

  return () => {
    closed = true
    clearInterval(intervalId)
    unsubLocal()
  }
}

export async function sendChallenge({ fromId, fromName, toId, toName, roomCode }) {
  const base = getArcadeBaseUrl()
  if (!base || !toId) return { error: 'Challenge target unavailable.' }

  const roomResult = await createRoom(fromId, fromName, roomCode)
  if (roomResult.error) return roomResult

  const challenge = {
    id: `${fromId}_${Date.now()}`,
    fromId,
    fromName: fromName?.trim() || 'Challenger',
    toId,
    toName: toName?.trim() || 'Visitor',
    roomCode: roomResult.code,
    status: 'pending',
    createdAt: Date.now(),
  }

  try {
    const res = await fetchWithTimeout(`${base}/challenges/${toId}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(challenge),
    })
    if (!res.ok) return { error: 'Failed to send challenge.' }
    emitBroadcast(`challenge_${toId}`, challenge)
    return { ok: true, challenge, roomCode: roomResult.code }
  } catch {
    return { error: 'Network error sending challenge.' }
  }
}

export async function clearChallenge(toId) {
  const base = getArcadeBaseUrl()
  emitBroadcast(`challenge_${toId}`, null)
  if (!base || !toId) return
  try {
    await fetchWithTimeout(`${base}/challenges/${toId}.json`, { method: 'DELETE' })
  } catch {}
}

export async function respondToChallenge(toId, roomCode, guestId, guestName, accepted) {
  const base = getArcadeBaseUrl()
  if (!base || !toId) return { error: 'Invalid challenge' }

  let room = null
  if (accepted) {
    const joined = await joinRoom(roomCode, guestId, guestName)
    if (joined.error) return joined
    room = joined.room
  }

  const update = {
    status: accepted ? 'accepted' : 'declined',
    respondedAt: Date.now(),
  }

  try {
    await fetchWithTimeout(`${base}/challenges/${toId}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(update),
    })
    emitBroadcast(`challenge_status_${toId}`, update)
    emitBroadcast(`challenge_${toId}`, null)
    return { ok: true, roomCode, room }
  } catch {
    return { error: 'Failed to update challenge status.' }
  }
}

export function subscribeIncomingChallenge(visitorId, onChallenge) {
  const base = getArcadeBaseUrl()
  if (!base || !visitorId) return () => {}

  let closed = false

  const handleData = (raw) => {
    if (closed) return
    if (!raw || raw.status !== 'pending' || Date.now() - (raw.createdAt || 0) > CHALLENGE_TTL_MS) {
      onChallenge(null)
      return
    }
    onChallenge(raw)
  }

  const fetchSnapshot = async () => {
    try {
      const res = await fetchWithTimeout(`${base}/challenges/${visitorId}.json`, { cache: 'no-store' })
      if (res.ok) handleData(await res.json())
    } catch {}
  }

  const unsubLocal = listenBroadcast(`challenge_${visitorId}`, handleData)
  fetchSnapshot()
  const intervalId = setInterval(fetchSnapshot, 1800)

  return () => {
    closed = true
    clearInterval(intervalId)
    unsubLocal()
  }
}

export function subscribeChallengeStatus(toId, onStatus) {
  const base = getArcadeBaseUrl()
  if (!base || !toId) return () => {}

  let closed = false

  const fetchSnapshot = async () => {
    try {
      const res = await fetchWithTimeout(`${base}/challenges/${toId}.json`, { cache: 'no-store' })
      if (res.ok && !closed) onStatus(await res.json())
    } catch {}
  }

  const unsubLocal = listenBroadcast(`challenge_status_${toId}`, (st) => {
    if (!closed) onStatus(st)
  })
  const intervalId = setInterval(fetchSnapshot, 1000)

  return () => {
    closed = true
    clearInterval(intervalId)
    unsubLocal()
  }
}

// ── 3. Real-Time Match State Sync (Single Active-Match SSE + BroadcastChannel) ──
export function publishHostState(code, state) {
  emitBroadcast(`host_state_${code}`, state)
  const base = getArcadeBaseUrl()
  if (!base || !code) return
  fetch(`${base}/rooms/${code}/hostState.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  }).catch(() => {})
}

export function publishGuestInput(code, input) {
  emitBroadcast(`guest_input_${code}`, input)
  const base = getArcadeBaseUrl()
  if (!base || !code) return
  fetch(`${base}/rooms/${code}/guestInput.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).catch(() => {})
}

export function subscribeHostState(code, onState) {
  const base = getArcadeBaseUrl()
  if (!base || !code) return () => {}

  let closed = false
  let source = null
  const url = `${base}/rooms/${code}/hostState.json`

  const unsubLocal = listenBroadcast(`host_state_${code}`, (st) => {
    if (!closed && st) onState(st)
  })

  if (typeof EventSource !== 'undefined') {
    try {
      source = new EventSource(url)
      const handle = (e) => {
        if (closed) return
        try {
          const parsed = JSON.parse(e.data)
          if (parsed?.data && typeof parsed.data === 'object') {
            onState(parsed.data)
          }
        } catch {}
      }
      source.addEventListener('put', handle)
      source.addEventListener('patch', handle)
    } catch {}
  }

  return () => {
    closed = true
    unsubLocal()
    if (source) {
      try {
        source.close()
      } catch {}
    }
  }
}

export function subscribeGuestInput(code, onInput) {
  const base = getArcadeBaseUrl()
  if (!base || !code) return () => {}

  let closed = false
  let source = null
  const url = `${base}/rooms/${code}/guestInput.json`

  const unsubLocal = listenBroadcast(`guest_input_${code}`, (inp) => {
    if (!closed && inp) onInput(inp)
  })

  if (typeof EventSource !== 'undefined') {
    try {
      source = new EventSource(url)
      const handle = (e) => {
        if (closed) return
        try {
          const parsed = JSON.parse(e.data)
          if (parsed?.data && typeof parsed.data === 'object') {
            onInput(parsed.data)
          }
        } catch {}
      }
      source.addEventListener('put', handle)
      source.addEventListener('patch', handle)
    } catch {}
  }

  return () => {
    closed = true
    unsubLocal()
    if (source) {
      try {
        source.close()
      } catch {}
    }
  }
}
