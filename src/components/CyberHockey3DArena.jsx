import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { sounds } from '../utils/audio'
import {
  publishGuestInput,
  publishHostState,
  subscribeGuestInput,
  subscribeHostState,
} from '../utils/multiplayerArenaService'
import { HOCKEY_DIFFICULTIES as DIFFICULTIES, remotionSpring, stepSpring } from '../utils/springMotion'

const WINNING_SCORE = 5
const WORLD_W = 8.8
const WORLD_L = 12.4
const HALF_W = WORLD_W / 2
const HALF_L = WORLD_L / 2
const PADDLE_R = 0.50
const PUCK_R = 0.23
const GOAL_W = 3.12
const HALF_GOAL_W = GOAL_W / 2
const CORNER_CUT = 0.76
const TRAIL_LEN = 12
const MAX_PARTICLES = 90

function createRinkTexture(dark) {
  const w = 1024
  const h = 1440
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, 0, h)
  if (dark) {
    grad.addColorStop(0, '#07090f')
    grad.addColorStop(0.5, '#0e1424')
    grad.addColorStop(1, '#07090f')
  } else {
    grad.addColorStop(0, '#f8fafc')
    grad.addColorStop(0.5, '#eef2f6')
    grad.addColorStop(1, '#f8fafc')
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.045)'
  ctx.lineWidth = 2
  const stepX = w / 11
  const stepY = h / 15
  for (let x = stepX; x < w; x += stepX) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = stepY; y < h; y += stepY) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }

  ctx.strokeStyle = dark ? 'rgba(16, 185, 129, 0.45)' : 'rgba(5, 150, 105, 0.38)'
  ctx.lineWidth = 5
  ctx.setLineDash([20, 14])
  ctx.beginPath()
  ctx.moveTo(0, h / 2)
  ctx.lineTo(w, h / 2)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.strokeStyle = dark ? 'rgba(16, 185, 129, 0.34)' : 'rgba(5, 150, 105, 0.32)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 126, 0, Math.PI * 2)
  ctx.stroke()

  ctx.fillStyle = dark ? 'rgba(56, 189, 248, 0.58)' : 'rgba(5, 150, 105, 0.48)'
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 11, 0, Math.PI * 2)
  ctx.fill()

  const creaseR = 154
  ctx.strokeStyle = dark ? 'rgba(244, 63, 94, 0.52)' : 'rgba(225, 29, 72, 0.44)'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(w / 2, 0, creaseR, 0, Math.PI)
  ctx.stroke()

  ctx.strokeStyle = dark ? 'rgba(16, 185, 129, 0.52)' : 'rgba(5, 150, 105, 0.44)'
  ctx.beginPath()
  ctx.arc(w / 2, h, creaseR, Math.PI, Math.PI * 2)
  ctx.stroke()

  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function buildMalletGroup(primaryHex, accentHex, innerHex) {
  const group = new THREE.Group()

  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  })
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(PADDLE_R * 1.1, 32), shadowMat)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.006
  group.add(shadow)

  const baseMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    roughness: 0.25,
    metalness: 0.28,
  })
  const base = new THREE.Mesh(new THREE.CylinderGeometry(PADDLE_R, PADDLE_R * 1.05, 0.17, 36), baseMat)
  base.position.y = 0.085
  base.castShadow = true
  group.add(base)

  const ringMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.4,
  })
  const ring = new THREE.Mesh(new THREE.TorusGeometry(PADDLE_R * 0.68, 0.044, 12, 32), ringMat)
  ring.rotation.x = Math.PI / 2
  ring.position.y = 0.175
  group.add(ring)

  const gripMat = new THREE.MeshStandardMaterial({
    color: innerHex,
    roughness: 0.32,
    metalness: 0.22,
  })
  const gripStem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.23, 24), gripMat)
  gripStem.position.y = 0.25
  gripStem.castShadow = true
  group.add(gripStem)

  const gripCap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), baseMat)
  gripCap.scale.set(1, 0.6, 1)
  gripCap.position.y = 0.36
  gripCap.castShadow = true
  group.add(gripCap)

  return { group, shadowMat, baseMat, ringMat, gripMat }
}

function predictInterceptX(px, pz, vx, vz, targetZ, reactionFactor) {
  if (vz >= -0.35) return 0
  const travelTime = Math.min(1.4, (pz - targetZ) / Math.abs(vz))
  const rawX = px + vx * travelTime * reactionFactor
  const wallLimit = HALF_W - PUCK_R - 0.1
  let wrappedX = rawX
  for (let b = 0; b < 3; b++) {
    if (wrappedX < -wallLimit) {
      wrappedX = -wallLimit + (-wallLimit - wrappedX)
    } else if (wrappedX > wallLimit) {
      wrappedX = wallLimit - (wrappedX - wallLimit)
    } else {
      break
    }
  }
  return Math.max(-wallLimit, Math.min(wallLimit, wrappedX))
}

export default function CyberHockey3DArena({
  mode = 'ai', // 'ai' | 'host' | 'guest'
  roomCode = null,
  phase = 'playing', // 'playing' | 'scored' | 'gameover'
  difficulty = 'balanced',
  cameraView = '3d', // '3d' | 'top'
  fullscreen = false,
  isDark = false,
  matchToken = 0,
  onScoreEvent,
  onStatsUpdate,
  onContextError,
  onRestartRequested,
}) {
  const mountRef = useRef(null)
  const rendererRef = useRef(null)
  const cameraRef = useRef(null)

  const modeRef = useRef(mode)
  const roomCodeRef = useRef(roomCode)
  const phaseRef = useRef(phase)
  const difficultyRef = useRef(difficulty)
  const cameraViewRef = useRef(cameraView)
  const isDarkRef = useRef(isDark)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])
  useEffect(() => {
    roomCodeRef.current = roomCode
  }, [roomCode])
  useEffect(() => {
    phaseRef.current = phase
  }, [phase])
  useEffect(() => {
    difficultyRef.current = difficulty
  }, [difficulty])
  useEffect(() => {
    cameraViewRef.current = cameraView
  }, [cameraView])
  useEffect(() => {
    isDarkRef.current = isDark
  }, [isDark])

  const onScoreEventRef = useRef(onScoreEvent)
  const onStatsUpdateRef = useRef(onStatsUpdate)
  const onContextErrorRef = useRef(onContextError)
  const onRestartRef = useRef(onRestartRequested)
  useEffect(() => {
    onScoreEventRef.current = onScoreEvent
    onStatsUpdateRef.current = onStatsUpdate
    onContextErrorRef.current = onContextError
    onRestartRef.current = onRestartRequested
  }, [onScoreEvent, onStatsUpdate, onContextError, onRestartRequested])

  // Remote net sync refs for 1v1 Host/Guest play
  const remoteGuestTargetRef = useRef({ x: 0, z: HALF_L - 1.5, hasData: false })
  const latestHostSnapshotRef = useRef(null)
  const lastGuestEmitRef = useRef(0)
  const lastHostEmitRef = useRef(0)

  const simRef = useRef({
    puck: { x: 0, z: 0, vx: 0, vz: 6.2 },
    player: { x: 0, z: HALF_L - 1.5, vx: 0, vz: 0, targetX: 0, targetZ: HALF_L - 1.5 },
    ai: { x: 0, z: -HALF_L + 1.5, vx: 0, vz: 0 },
    playerScore: 0,
    aiScore: 0,
    rally: 0,
    maxRally: 0,
    freezeTimer: 0,
    aiRetreatTimer: 0,
    rapidHitCount: 0,
    lastPaddleHitTime: 0,
    centerStallTimer: 0,
    shakeMag: 0,
    playerTiltX: { value: 0, velocity: 0 },
    playerTiltZ: { value: 0, velocity: 0 },
    aiTiltX: { value: 0, velocity: 0 },
    aiTiltZ: { value: 0, velocity: 0 },
    camX: { value: 0, velocity: 0 },
    camY: { value: 12.6, velocity: 0 },
    camZ: { value: 10.6, velocity: 0 },
    camLookZ: { value: 0.2, velocity: 0 },
    keys: { up: false, down: false, left: false, right: false },
    controlMode: 'pointer',
    trail: [],
    sparks: [],
    shockwave: { active: false, frame: 0, x: 0, z: 0, color: 0x38bdf8 },
    cornerFlashes: [0, 0, 0, 0],
    wallFlashes: [0, 0, 0, 0], // left, right, top, bottom
    lastStatsEmit: 0,
    lastGuestPhase: 'playing',
  })

  // Subscribe to Firebase guest inputs when acting as Host, or host state when acting as Guest
  useEffect(() => {
    if (!roomCode) return undefined

    if (mode === 'host') {
      return subscribeGuestInput(roomCode, (input) => {
        if (typeof input?.x === 'number' && typeof input?.z === 'number') {
          remoteGuestTargetRef.current = {
            x: -Math.max(-HALF_W + PADDLE_R + 0.08, Math.min(HALF_W - PADDLE_R - 0.08, input.x)),
            z: -Math.max(PADDLE_R + 0.14, Math.min(HALF_L - PADDLE_R - 0.08, input.z)),
            hasData: true,
          }
        }
      })
    }

    if (mode === 'guest') {
      return subscribeHostState(roomCode, (snapshot) => {
        if (snapshot && typeof snapshot.px === 'number') {
          latestHostSnapshotRef.current = snapshot
        }
      })
    }

    return undefined
  }, [mode, roomCode])

  // Imperative match reset when matchToken bumps
  const lastTokenRef = useRef(-1)
  useEffect(() => {
    if (lastTokenRef.current === matchToken) return
    lastTokenRef.current = matchToken
    const s = simRef.current
    s.playerScore = 0
    s.aiScore = 0
    s.rally = 0
    s.maxRally = 0
    s.freezeTimer = 0
    s.aiRetreatTimer = 0
    s.rapidHitCount = 0
    s.lastPaddleHitTime = 0
    s.centerStallTimer = 0
    s.shakeMag = 0
    s.trail = []
    s.sparks = []
    s.shockwave.active = false
    s.cornerFlashes = [0, 0, 0, 0]
    s.wallFlashes = [0, 0, 0, 0]
    s.lastGuestPhase = 'playing'
    latestHostSnapshotRef.current = null

    s.puck.x = 0
    s.puck.z = 0
    s.puck.vx = (Math.random() - 0.5) * 4.4
    s.puck.vz = Math.random() > 0.5 ? 6.2 : -6.2

    s.player.x = 0
    s.player.z = HALF_L - 1.5
    s.player.targetX = 0
    s.player.targetZ = HALF_L - 1.5
    s.player.vx = 0
    s.player.vz = 0

    s.ai.x = 0
    s.ai.z = -HALF_L + 1.5
    s.ai.vx = 0
    s.ai.vz = 0

    if (modeRef.current === 'host' && roomCodeRef.current) {
      publishHostState(roomCodeRef.current, {
        px: 0,
        pz: 0,
        pvx: s.puck.vx,
        pvz: s.puck.vz,
        hx: 0,
        hz: HALF_L - 1.5,
        hs: 0,
        gs: 0,
        rally: 0,
        kmh: Math.round(Math.hypot(s.puck.vx, s.puck.vz) * 12.5),
        phase: 'playing',
        winner: null,
        ts: Date.now(),
      })
    }

    onStatsUpdateRef.current?.({
      rally: 0,
      puckKmh: Math.round(Math.hypot(s.puck.vx, s.puck.vz) * 12.5),
      maxRally: 0,
    })
  }, [matchToken])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return
      const k = e.key.toLowerCase()
      const s = simRef.current
      if (k === 'w' || k === 'arrowup') {
        s.keys.up = true
        s.controlMode = 'keyboard'
      } else if (k === 's' || k === 'arrowdown') {
        s.keys.down = true
        s.controlMode = 'keyboard'
      } else if (k === 'a' || k === 'arrowleft') {
        s.keys.left = true
        s.controlMode = 'keyboard'
      } else if (k === 'd' || k === 'arrowright') {
        s.keys.right = true
        s.controlMode = 'keyboard'
      } else if (k === 'r' && modeRef.current !== 'guest') {
        onRestartRef.current?.()
      }
    }

    const handleKeyUp = (e) => {
      const k = e.key.toLowerCase()
      const keys = simRef.current.keys
      if (k === 'w' || k === 'arrowup') keys.up = false
      if (k === 's' || k === 'arrowdown') keys.down = false
      if (k === 'a' || k === 'arrowleft') keys.left = false
      if (k === 'd' || k === 'arrowright') keys.right = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  // Raycaster helper onto exact ice surface y = 0
  const raycasterRef = useRef(new THREE.Raycaster())
  const icePlaneRef = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0))
  const hitPointRef = useRef(new THREE.Vector3())

  const handlePointer = (clientX, clientY) => {
    const renderer = rendererRef.current
    const camera = cameraRef.current
    if (!renderer || !camera) return

    const rect = renderer.domElement.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    )

    raycasterRef.current.setFromCamera(ndc, camera)
    const hit = raycasterRef.current.ray.intersectPlane(icePlaneRef.current, hitPointRef.current)
    if (!hit) return

    const s = simRef.current
    s.controlMode = 'pointer'
    const nextX = Math.max(-HALF_W + PADDLE_R + 0.08, Math.min(HALF_W - PADDLE_R - 0.08, hit.x))
    const nextZ = Math.max(PADDLE_R + 0.14, Math.min(HALF_L - PADDLE_R - 0.08, hit.z))
    s.player.targetX = nextX
    s.player.targetZ = nextZ

    if (modeRef.current === 'guest' && roomCodeRef.current) {
      const now = performance.now()
      if (now - lastGuestEmitRef.current > 36) {
        lastGuestEmitRef.current = now
        publishGuestInput(roomCodeRef.current, { x: nextX, z: nextZ, ts: Date.now() })
      }
    }
  }

  // Persistent Three.js WebGL Arena Scene & Substep Physics Loop
  useEffect(() => {
    const container = mountRef.current
    if (!container) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      onContextErrorRef.current?.()
      return undefined
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.setSize(container.clientWidth || 440, container.clientHeight || 560, false)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    container.innerHTML = ''
    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      39,
      (container.clientWidth || 440) / (container.clientHeight || 560),
      0.1,
      80
    )
    camera.position.set(0, 12.6, 10.6)
    camera.lookAt(0, -0.2, 0.2)
    cameraRef.current = camera

    // Crisp Apple Studio Three-Point Lighting + Shadows
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 1.35)
    scene.add(hemiLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5)
    keyLight.position.set(5, 15, 7)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.near = 2
    keyLight.shadow.camera.far = 32
    keyLight.shadow.camera.left = -7
    keyLight.shadow.camera.right = 7
    keyLight.shadow.camera.top = 9
    keyLight.shadow.camera.bottom = -9
    keyLight.shadow.bias = -0.0005
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.7)
    rimLight.position.set(-6, 9, -8)
    scene.add(rimLight)

    // ── Ice Rink Table Surface ──
    const initialDark = isDarkRef.current
    let cachedDarkTheme = initialDark
    let rinkTex = createRinkTexture(initialDark)
    const tableMat = new THREE.MeshStandardMaterial({
      map: rinkTex,
      roughness: 0.32,
      metalness: 0.12,
    })
    const tableMesh = new THREE.Mesh(new THREE.BoxGeometry(WORLD_W, 0.28, WORLD_L), tableMat)
    tableMesh.position.y = -0.14
    tableMesh.receiveShadow = true
    scene.add(tableMesh)

    // ── Perimeter Rails & Recessed 3D Goal Pockets ──
    const railMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0x1e293b : 0xd8dee9,
      roughness: 0.35,
      metalness: 0.65,
    })

    const RAIL_H = 0.44
    const RAIL_T = 0.28
    const sideSegmentLen = (WORLD_W - GOAL_W) / 2

    const railSpecs = [
      { w: RAIL_T, h: RAIL_H, l: WORLD_L + RAIL_T * 2, x: -HALF_W - RAIL_T / 2, z: 0 },
      { w: RAIL_T, h: RAIL_H, l: WORLD_L + RAIL_T * 2, x: HALF_W + RAIL_T / 2, z: 0 },
      { w: sideSegmentLen, h: RAIL_H, l: RAIL_T, x: -HALF_W + sideSegmentLen / 2, z: -HALF_L - RAIL_T / 2 },
      { w: sideSegmentLen, h: RAIL_H, l: RAIL_T, x: HALF_W - sideSegmentLen / 2, z: -HALF_L - RAIL_T / 2 },
      { w: sideSegmentLen, h: RAIL_H, l: RAIL_T, x: -HALF_W + sideSegmentLen / 2, z: HALF_L + RAIL_T / 2 },
      { w: sideSegmentLen, h: RAIL_H, l: RAIL_T, x: HALF_W - sideSegmentLen / 2, z: HALF_L + RAIL_T / 2 },
      // Recessed Goal Back Walls
      { w: GOAL_W + 0.36, h: 0.32, l: 0.16, x: 0, z: -HALF_L - 0.34 },
      { w: GOAL_W + 0.36, h: 0.32, l: 0.16, x: 0, z: HALF_L + 0.34 },
    ]

    const railGeoms = []
    railSpecs.forEach((sp) => {
      const geom = new THREE.BoxGeometry(sp.w, sp.h, sp.l)
      railGeoms.push(geom)
      const mesh = new THREE.Mesh(geom, railMat)
      mesh.position.set(sp.x, sp.h / 2 - 0.14, sp.z)
      mesh.castShadow = true
      mesh.receiveShadow = true
      scene.add(mesh)
    })

    // Inner Glowing Wall Impact Trim Strips (left, right, top shoulders, bottom shoulders)
    const wallGlowMats = [0, 1, 2, 3].map(
      () =>
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.15,
          roughness: 0.25,
        })
    )
    const wallStripSpecs = [
      { idx: 0, w: 0.04, h: 0.06, l: WORLD_L, x: -HALF_W + 0.01, z: 0 },
      { idx: 1, w: 0.04, h: 0.06, l: WORLD_L, x: HALF_W - 0.01, z: 0 },
      { idx: 2, w: sideSegmentLen, h: 0.06, l: 0.04, x: -HALF_W + sideSegmentLen / 2, z: -HALF_L + 0.01 },
      { idx: 2, w: sideSegmentLen, h: 0.06, l: 0.04, x: HALF_W - sideSegmentLen / 2, z: -HALF_L + 0.01 },
      { idx: 3, w: sideSegmentLen, h: 0.06, l: 0.04, x: -HALF_W + sideSegmentLen / 2, z: HALF_L - 0.01 },
      { idx: 3, w: sideSegmentLen, h: 0.06, l: 0.04, x: HALF_W - sideSegmentLen / 2, z: HALF_L - 0.01 },
    ]
    const wallStripGeoms = []
    wallStripSpecs.forEach((ws) => {
      const g = new THREE.BoxGeometry(ws.w, ws.h, ws.l)
      wallStripGeoms.push(g)
      const m = new THREE.Mesh(g, wallGlowMats[ws.idx])
      m.position.set(ws.x, 0.06, ws.z)
      scene.add(m)
    })

    // Luminous Goal Mouth Bars
    const aiGoalStripMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    })
    const playerGoalStripMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    })
    const stripGeom = new THREE.BoxGeometry(GOAL_W, 0.06, 0.12)
    const aiGoalStrip = new THREE.Mesh(stripGeom, aiGoalStripMat)
    aiGoalStrip.position.set(0, 0.02, -HALF_L)
    scene.add(aiGoalStrip)

    const playerGoalStrip = new THREE.Mesh(stripGeom, playerGoalStripMat)
    playerGoalStrip.position.set(0, 0.02, HALF_L)
    scene.add(playerGoalStrip)

    // 45° Corner Bevel Deflectors
    const bumperLength = Math.SQRT2 * CORNER_CUT
    const cornerGeom = new THREE.BoxGeometry(bumperLength, 0.3, 0.14)
    const cornerSpecs = [
      { x: -HALF_W + CORNER_CUT / 2, z: -HALF_L + CORNER_CUT / 2, ry: Math.PI / 4 },
      { x: HALF_W - CORNER_CUT / 2, z: -HALF_L + CORNER_CUT / 2, ry: -Math.PI / 4 },
      { x: -HALF_W + CORNER_CUT / 2, z: HALF_L - CORNER_CUT / 2, ry: -Math.PI / 4 },
      { x: HALF_W - CORNER_CUT / 2, z: HALF_L - CORNER_CUT / 2, ry: Math.PI / 4 },
    ]
    const cornerMats = []
    cornerSpecs.forEach((c) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.5,
        roughness: 0.25,
        metalness: 0.4,
      })
      cornerMats.push(mat)
      const mesh = new THREE.Mesh(cornerGeom, mat)
      mesh.position.set(c.x, 0.14, c.z)
      mesh.rotation.y = c.ry
      scene.add(mesh)
    })

    // ── 3D Mallets ──
    const playerMallet = buildMalletGroup(0x10b981, 0xa7f3d0, 0x047857)
    playerMallet.group.position.set(0, 0, HALF_L - 1.5)
    scene.add(playerMallet.group)

    const aiMallet = buildMalletGroup(0xf43f5e, 0xfecdd3, 0xbe123c)
    aiMallet.group.position.set(0, 0, -HALF_L + 1.5)
    scene.add(aiMallet.group)

    // ── 3D Glowing Puck + Dynamic PointLight ──
    const puckGroup = new THREE.Group()
    const puckBodyMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0xf8fafc : 0x0f172a,
      roughness: 0.2,
      metalness: 0.38,
    })
    const puckBody = new THREE.Mesh(new THREE.CylinderGeometry(PUCK_R, PUCK_R * 1.03, 0.12, 32), puckBodyMat)
    puckBody.position.y = 0.06
    puckBody.castShadow = true
    puckGroup.add(puckBody)

    const puckCoreMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.5,
      roughness: 0.15,
    })
    const puckCore = new THREE.Mesh(new THREE.TorusGeometry(PUCK_R * 0.56, 0.028, 10, 28), puckCoreMat)
    puckCore.rotation.x = Math.PI / 2
    puckCore.position.y = 0.122
    puckGroup.add(puckCore)

    const puckLight = new THREE.PointLight(0x38bdf8, 2.5, 6.2, 1.5)
    puckLight.position.set(0, 0.58, 0)
    puckGroup.add(puckLight)

    scene.add(puckGroup)

    // ── Preallocated 3D Trail & Sparks ──
    const trailGeom = new THREE.CircleGeometry(PUCK_R * 0.92, 20)
    const trailMeshes = []
    const trailMats = []
    for (let i = 0; i < TRAIL_LEN; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
      const mesh = new THREE.Mesh(trailGeom, mat)
      mesh.rotation.x = -Math.PI / 2
      mesh.position.y = 0.014
      mesh.visible = false
      scene.add(mesh)
      trailMats.push(mat)
      trailMeshes.push(mesh)
    }

    const sparkGeom = new THREE.BoxGeometry(0.085, 0.085, 0.085)
    const sparkMeshes = []
    const sparkMats = []
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
      })
      const mesh = new THREE.Mesh(sparkGeom, mat)
      mesh.visible = false
      scene.add(mesh)
      sparkMats.push(mat)
      sparkMeshes.push(mesh)
    }

    const shockMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const shockMesh = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 10, 40), shockMat)
    shockMesh.rotation.x = Math.PI / 2
    shockMesh.position.y = 0.04
    shockMesh.visible = false
    scene.add(shockMesh)

    const spawnSparks = (x, z, colorHex = 0x38bdf8, count = 14) => {
      const s = simRef.current
      for (let i = 0; i < count; i++) {
        if (s.sparks.length >= MAX_PARTICLES) s.sparks.shift()
        const angle = Math.random() * Math.PI * 2
        const speed = 2.4 + Math.random() * 6.5
        s.sparks.push({
          x,
          y: 0.14,
          z,
          vx: Math.cos(angle) * speed,
          vy: 2.2 + Math.random() * 4.4,
          vz: Math.sin(angle) * speed,
          life: 1,
          decay: 1.4 + Math.random() * 1.1,
          color: colorHex,
        })
      }
    }

    const triggerShockwave = (x, z, colorHex) => {
      const sw = simRef.current.shockwave
      sw.active = true
      sw.frame = 0
      sw.x = x
      sw.z = z
      sw.color = colorHex
    }

    const serveNextPuck = (servedTo) => {
      const s = simRef.current
      s.puck.x = 0
      s.puck.z = 0
      s.puck.vx = (Math.random() - 0.5) * 4.2
      s.puck.vz = servedTo === 'player' ? 6.2 : -6.2
      s.player.targetX = 0
      s.player.targetZ = HALF_L - 1.5
      s.ai.x = 0
      s.ai.z = -HALF_L + 1.5
      s.ai.vx = 0
      s.ai.vz = 0
      s.rally = 0
      s.trail = []
      s.centerStallTimer = 0
    }

    const handleResize = () => {
      if (!container) return
      const w = Math.max(240, container.clientWidth)
      const h = Math.max(280, container.clientHeight)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null
    if (resizeObserver) resizeObserver.observe(container)

    let mounted = true
    let animId = 0
    let lastTimestamp = performance.now()

    const animate = (now) => {
      if (!mounted) return
      animId = requestAnimationFrame(animate)

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000))
      lastTimestamp = now

      const s = simRef.current
      const dark = isDarkRef.current
      const currentMode = modeRef.current

      if (dark !== cachedDarkTheme) {
        cachedDarkTheme = dark
        const oldTex = rinkTex
        rinkTex = createRinkTexture(dark)
        tableMat.map = rinkTex
        tableMat.needsUpdate = true
        oldTex.dispose()
        railMat.color.setHex(dark ? 0x1e293b : 0xd8dee9)
        puckBodyMat.color.setHex(dark ? 0xf8fafc : 0x0f172a)
      }

      for (let c = 0; c < 4; c++) {
        if (s.cornerFlashes[c] > 0) s.cornerFlashes[c] = Math.max(0, s.cornerFlashes[c] - dt * 4.5)
        cornerMats[c].emissiveIntensity = 0.5 + s.cornerFlashes[c] * 1.6
        if (s.wallFlashes[c] > 0) s.wallFlashes[c] = Math.max(0, s.wallFlashes[c] - dt * 5.0)
        wallGlowMats[c].emissiveIntensity = 0.14 + s.wallFlashes[c] * 1.8
      }

      // ── GUEST RENDERING & INPUT STREAMING MODE ──
      if (currentMode === 'guest') {
        const snap = latestHostSnapshotRef.current
        const prevPX = s.player.x
        const prevPZ = s.player.z
        if (s.controlMode === 'keyboard') {
          const kbSpeed = 10.2
          if (s.keys.left) s.player.x -= kbSpeed * dt
          if (s.keys.right) s.player.x += kbSpeed * dt
          if (s.keys.up) s.player.z -= kbSpeed * dt
          if (s.keys.down) s.player.z += kbSpeed * dt
          s.player.targetX = s.player.x
          s.player.targetZ = s.player.z
          if (roomCodeRef.current && now - lastGuestEmitRef.current > 38) {
            lastGuestEmitRef.current = now
            publishGuestInput(roomCodeRef.current, { x: s.player.x, z: s.player.z, ts: Date.now() })
          }
        } else {
          const alpha = 1 - Math.exp(-90 * dt)
          s.player.x += (s.player.targetX - s.player.x) * alpha
          s.player.z += (s.player.targetZ - s.player.z) * alpha
        }
        s.player.x = Math.max(-HALF_W + PADDLE_R + 0.08, Math.min(HALF_W - PADDLE_R - 0.08, s.player.x))
        s.player.z = Math.max(PADDLE_R + 0.14, Math.min(HALF_L - PADDLE_R - 0.08, s.player.z))
        s.player.vx = (s.player.x - prevPX) / dt
        s.player.vz = (s.player.z - prevPZ) / dt

        if (snap) {
          const lerpFactor = 1 - Math.exp(-26 * dt)
          const targetAiX = -snap.hx
          const targetAiZ = -snap.hz
          const prevAiX = s.ai.x
          const prevAiZ = s.ai.z
          s.ai.x += (targetAiX - s.ai.x) * lerpFactor
          s.ai.z += (targetAiZ - s.ai.z) * lerpFactor
          s.ai.vx = (s.ai.x - prevAiX) / dt
          s.ai.vz = (s.ai.z - prevAiZ) / dt

          // Dead-reckoning extrapolation for remote puck
          const ageSec = Math.min(0.12, Math.max(0, (Date.now() - (snap.ts || Date.now())) / 1000))
          const targetPuckX = -snap.px + (-snap.pvx || 0) * ageSec
          const targetPuckZ = -snap.pz + (-snap.pvz || 0) * ageSec
          s.puck.x += (targetPuckX - s.puck.x) * Math.min(1, lerpFactor * 1.15)
          s.puck.z += (targetPuckZ - s.puck.z) * Math.min(1, lerpFactor * 1.15)
          s.puck.x = Math.max(-HALF_W + PUCK_R, Math.min(HALF_W - PUCK_R, s.puck.x))
          s.puck.z = Math.max(-HALF_L + PUCK_R, Math.min(HALF_L - PUCK_R, s.puck.z))
          s.puck.vx = -snap.pvx || 0
          s.puck.vz = -snap.pvz || 0
          s.rally = snap.rally || 0

          if (snap.phase !== s.lastGuestPhase) {
            s.lastGuestPhase = snap.phase
            if (snap.phase === 'playing') {
              onScoreEventRef.current?.({ resumePlay: true })
            } else if (snap.phase === 'scored' || snap.phase === 'gameover') {
              const guestScore = snap.gs || 0
              const hostScore = snap.hs || 0
              const guestScored = guestScore > s.playerScore
              s.playerScore = guestScore
              s.aiScore = hostScore
              sounds.play(guestScored ? 'chime' : 'droplet')
              triggerShockwave(0, guestScored ? -HALF_L + 0.4 : HALF_L - 0.4, guestScored ? 0x10b981 : 0xf43f5e)
              spawnSparks(0, guestScored ? -HALF_L + 0.4 : HALF_L - 0.4, guestScored ? 0x10b981 : 0xf43f5e, 34)
              onScoreEventRef.current?.({
                scorer: guestScored ? 'player' : 'ai',
                playerScore: guestScore,
                aiScore: hostScore,
                isGameOver: snap.phase === 'gameover',
                winner: snap.winner === 'host' ? 'ai' : snap.winner === 'guest' ? 'player' : null,
              })
            }
          }
          if (now - s.lastStatsEmit > 90) {
            s.lastStatsEmit = now
            onStatsUpdateRef.current?.({ rally: s.rally, puckKmh: snap.kmh || 0, maxRally: s.rally })
          }
        }

        s.trail.unshift({ x: s.puck.x, z: s.puck.z })
        if (s.trail.length > TRAIL_LEN) s.trail.pop()
      } else if (s.freezeTimer > 0) {
        s.freezeTimer -= dt
        if (s.freezeTimer <= 0 && phaseRef.current !== 'gameover') {
          s.freezeTimer = 0
          onScoreEventRef.current?.({ resumePlay: true })
        }
      } else if (phaseRef.current === 'playing') {
        // ── AUTHORITATIVE 4-SUBSTEP PHYSICS ENGINE ('ai' or 'host') ──
        const SUBSTEPS = 4
        const subDt = dt / SUBSTEPS
        const diffCfg = DIFFICULTIES.find((d) => d.id === difficultyRef.current) || DIFFICULTIES[1]
        const CORNER_LIMIT = CORNER_CUT + PUCK_R * Math.SQRT2

        for (let stepIdx = 0; stepIdx < SUBSTEPS; stepIdx++) {
          // 1. Bottom Player Mallet (zero-delay instant pointer tracking)
          const prevPX = s.player.x
          const prevPZ = s.player.z
          if (s.controlMode === 'keyboard') {
            const kbSpeed = 10.2
            if (s.keys.left) s.player.x -= kbSpeed * subDt
            if (s.keys.right) s.player.x += kbSpeed * subDt
            if (s.keys.up) s.player.z -= kbSpeed * subDt
            if (s.keys.down) s.player.z += kbSpeed * subDt
          } else {
            const glideAlpha = 1 - Math.exp(-95 * subDt)
            s.player.x += (s.player.targetX - s.player.x) * glideAlpha
            s.player.z += (s.player.targetZ - s.player.z) * glideAlpha
          }
          s.player.x = Math.max(-HALF_W + PADDLE_R + 0.08, Math.min(HALF_W - PADDLE_R - 0.08, s.player.x))
          s.player.z = Math.max(PADDLE_R + 0.14, Math.min(HALF_L - PADDLE_R - 0.08, s.player.z))
          s.player.vx = Math.max(-26, Math.min(26, (s.player.x - prevPX) / subDt))
          s.player.vz = Math.max(-26, Math.min(26, (s.player.z - prevPZ) / subDt))

          // 2. Top Opponent Mallet (Remote Guest in 'host' mode OR Archie AI in 'ai' mode)
          const prevAiX = s.ai.x
          const prevAiZ = s.ai.z
          if (currentMode === 'host') {
            const remote = remoteGuestTargetRef.current
            if (remote.hasData) {
              const netAlpha = 1 - Math.exp(-32 * subDt)
              s.ai.x += (remote.x - s.ai.x) * netAlpha
              s.ai.z += (remote.z - s.ai.z) * netAlpha
            }
            s.ai.x = Math.max(-HALF_W + PADDLE_R + 0.08, Math.min(HALF_W - PADDLE_R - 0.08, s.ai.x))
            s.ai.z = Math.max(-HALF_L + PADDLE_R + 0.08, Math.min(-PADDLE_R - 0.14, s.ai.z))
          } else {
            let aiTargetX = 0
            let aiTargetZ = -HALF_L + 1.55

            if (s.aiRetreatTimer > 0) {
              s.aiRetreatTimer = Math.max(0, s.aiRetreatTimer - subDt)
              aiTargetX = 0
              aiTargetZ = -HALF_L + 1.4
            } else if (s.puck.z < 2.2) {
              const inTopLeftCorner = s.puck.z < -HALF_L + 2.0 && s.puck.x < -HALF_W + 1.9
              const inTopRightCorner = s.puck.z < -HALF_L + 2.0 && s.puck.x > HALF_W - 1.9

              if (inTopLeftCorner) {
                aiTargetX = Math.max(-2.1, s.puck.x + 1.1)
                aiTargetZ = Math.max(-HALF_L + 1.5, s.puck.z + 0.9)
              } else if (inTopRightCorner) {
                aiTargetX = Math.min(2.1, s.puck.x - 1.1)
                aiTargetZ = Math.max(-HALF_L + 1.5, s.puck.z + 0.9)
              } else if (s.puck.z < s.ai.z + 0.25) {
                aiTargetX = s.puck.x * 0.45
                aiTargetZ = -HALF_L + 1.25
              } else if (s.puck.z < -0.2) {
                const attackZ = Math.max(-HALF_L + 1.0, Math.min(-PADDLE_R - 0.16, s.puck.z - 0.34))
                aiTargetX = predictInterceptX(
                  s.puck.x,
                  s.puck.z,
                  s.puck.vx,
                  s.puck.vz,
                  attackZ,
                  diffCfg.aiReaction
                )
                aiTargetZ = attackZ
              } else {
                aiTargetX = predictInterceptX(
                  s.puck.x,
                  s.puck.z,
                  s.puck.vx,
                  s.puck.vz,
                  -HALF_L + 1.9,
                  diffCfg.aiReaction * 0.92
                )
                aiTargetZ = -HALF_L + 1.9
              }
            } else {
              aiTargetX = s.puck.x * 0.34
              aiTargetZ = -HALF_L + 1.5
            }

            const aiDx = aiTargetX - s.ai.x
            const aiDz = aiTargetZ - s.ai.z
            const aiDist = Math.hypot(aiDx, aiDz)
            if (aiDist > 0.01) {
              const stepMove = Math.min(aiDist, diffCfg.aiSpeed * subDt)
              s.ai.x += (aiDx / aiDist) * stepMove
              s.ai.z += (aiDz / aiDist) * stepMove
            }
            s.ai.x = Math.max(-HALF_W + PADDLE_R + 0.3, Math.min(HALF_W - PADDLE_R - 0.3, s.ai.x))
            s.ai.z = Math.max(-HALF_L + PADDLE_R + 0.16, Math.min(-PADDLE_R - 0.12, s.ai.z))
          }
          s.ai.vx = Math.max(-26, Math.min(26, (s.ai.x - prevAiX) / subDt))
          s.ai.vz = Math.max(-26, Math.min(26, (s.ai.z - prevAiZ) / subDt))

          // 3. Puck position & continuous drag
          s.puck.x += s.puck.vx * subDt
          s.puck.z += s.puck.vz * subDt
          const drag = Math.pow(0.996, subDt * 60)
          s.puck.vx *= drag
          s.puck.vz *= drag

          // 4. Center-line anti-stall jet
          const curSpeed = Math.hypot(s.puck.vx, s.puck.vz)
          if (Math.abs(s.puck.z) < 0.85 && curSpeed < 0.95) {
            s.centerStallTimer += subDt
            if (s.centerStallTimer > 1.05) {
              s.puck.vx = (Math.random() > 0.5 ? 1 : -1) * 3.8
              s.puck.vz = s.puck.z >= 0 ? 5.2 : -5.2
              s.centerStallTimer = 0
              sounds.play('tick')
              triggerShockwave(0, 0, 0x38bdf8)
              spawnSparks(s.puck.x, s.puck.z, 0x38bdf8, 12)
            }
          } else {
            s.centerStallTimer = 0
          }

          // 5. 45° Corner chamfer deflectors (accounting for puck radius PUCK_R!)
          const distTL = (s.puck.x + HALF_W) + (s.puck.z + HALF_L)
          const distTR = (HALF_W - s.puck.x) + (s.puck.z + HALF_L)
          const distBL = (s.puck.x + HALF_W) + (HALF_L - s.puck.z)
          const distBR = (HALF_W - s.puck.x) + (HALF_L - s.puck.z)

          if (distTL < CORNER_LIMIT) {
            const d = CORNER_LIMIT - distTL
            s.puck.x += d * 0.7071
            s.puck.z += d * 0.7071
            s.puck.vx = Math.max(6.4, Math.abs(s.puck.vx))
            s.puck.vz = Math.max(6.4, Math.abs(s.puck.vz))
            s.cornerFlashes[0] = 1
            sounds.play('tick')
            spawnSparks(s.puck.x, s.puck.z, 0x38bdf8, 8)
          } else if (distTR < CORNER_LIMIT) {
            const d = CORNER_LIMIT - distTR
            s.puck.x -= d * 0.7071
            s.puck.z += d * 0.7071
            s.puck.vx = -Math.max(6.4, Math.abs(s.puck.vx))
            s.puck.vz = Math.max(6.4, Math.abs(s.puck.vz))
            s.cornerFlashes[1] = 1
            sounds.play('tick')
            spawnSparks(s.puck.x, s.puck.z, 0x38bdf8, 8)
          } else if (distBL < CORNER_LIMIT) {
            const d = CORNER_LIMIT - distBL
            s.puck.x += d * 0.7071
            s.puck.z -= d * 0.7071
            s.puck.vx = Math.max(6.4, Math.abs(s.puck.vx))
            s.puck.vz = -Math.max(6.4, Math.abs(s.puck.vz))
            s.cornerFlashes[2] = 1
            sounds.play('tick')
            spawnSparks(s.puck.x, s.puck.z, 0x38bdf8, 8)
          } else if (distBR < CORNER_LIMIT) {
            const d = CORNER_LIMIT - distBR
            s.puck.x -= d * 0.7071
            s.puck.z -= d * 0.7071
            s.puck.vx = -Math.max(6.4, Math.abs(s.puck.vx))
            s.puck.vz = -Math.max(6.4, Math.abs(s.puck.vz))
            s.cornerFlashes[3] = 1
            sounds.play('tick')
            spawnSparks(s.puck.x, s.puck.z, 0x38bdf8, 8)
          }

          // 6. Side wall rebounds (FIXED PUCK_R bug that previously compared undefined s.puck.r!)
          if (s.puck.x - PUCK_R <= -HALF_W) {
            s.puck.x = -HALF_W + PUCK_R
            s.puck.vx = Math.max(4.5, Math.abs(s.puck.vx) * 0.97)
            s.wallFlashes[0] = 1
            sounds.play('tick')
            spawnSparks(s.puck.x, s.puck.z, 0x38bdf8, 7)
          } else if (s.puck.x + PUCK_R >= HALF_W) {
            s.puck.x = HALF_W - PUCK_R
            s.puck.vx = -Math.max(4.5, Math.abs(s.puck.vx) * 0.97)
            s.wallFlashes[1] = 1
            sounds.play('tick')
            spawnSparks(s.puck.x, s.puck.z, 0x38bdf8, 7)
          }

          // 7. Paddle Collisions
          const resolveMalletHit = (paddle, isTopOpponent) => {
            const dx = s.puck.x - paddle.x
            const dz = s.puck.z - paddle.z
            const dist = Math.hypot(dx, dz)
            const minDist = PUCK_R + PADDLE_R
            if (dist < minDist && dist > 0.0005) {
              const hitNow = performance.now()
              if (hitNow - s.lastPaddleHitTime < 125) {
                s.rapidHitCount += 1
              } else {
                s.rapidHitCount = 0
              }
              s.lastPaddleHitTime = hitNow

              if (s.rapidHitCount >= 3) {
                s.puck.vx = s.puck.x < 0 ? 7.8 : -7.8
                s.puck.vz = isTopOpponent ? 9.0 : -9.0
                s.puck.x = Math.max(-HALF_W + 0.9, Math.min(HALF_W - 0.9, s.puck.x + s.puck.vx * 0.06))
                s.puck.z = Math.max(-HALF_L + 1.1, Math.min(HALF_L - 1.1, s.puck.z + s.puck.vz * 0.06))
                if (isTopOpponent) s.aiRetreatTimer = 0.55
                s.rapidHitCount = 0
                sounds.play('press')
                return
              }

              const nx = dx / dist
              const nz = dz / dist
              s.puck.x = paddle.x + nx * (minDist + 0.004)
              s.puck.z = paddle.z + nz * (minDist + 0.004)

              const rvx = s.puck.vx - paddle.vx
              const rvz = s.puck.vz - paddle.vz
              const relAlongNormal = rvx * nx + rvz * nz

              if (relAlongNormal < 0) {
                const restitution = isTopOpponent && currentMode === 'ai' ? diffCfg.strikePower : 1.16
                const impulse = -(1 + restitution) * relAlongNormal
                s.puck.vx += nx * impulse + paddle.vx * 0.36
                s.puck.vz += nz * impulse + paddle.vz * 0.36

                const spd = Math.hypot(s.puck.vx, s.puck.vz)
                const maxSpd = 21.5
                if (spd > maxSpd) {
                  s.puck.vx = (s.puck.vx / spd) * maxSpd
                  s.puck.vz = (s.puck.vz / spd) * maxSpd
                } else if (spd < 5.2) {
                  s.puck.vx = (s.puck.vx / (spd || 1)) * 5.2
                  s.puck.vz = (s.puck.vz / (spd || 1)) * 5.2
                }

                if (spd > 12) {
                  s.shakeMag = Math.min(0.22, s.shakeMag + 0.14)
                }

                s.rally += 1
                if (s.rally > s.maxRally) s.maxRally = s.rally
                sounds.play('press')
                spawnSparks(s.puck.x, s.puck.z, isTopOpponent ? 0xf43f5e : 0x10b981, 16)
              }
            }
          }

          resolveMalletHit(s.player, false)
          resolveMalletHit(s.ai, true)

          // 8. Post-paddle hard boundary re-clamping (puck can NEVER be pushed outside side rails)
          if (s.puck.x - PUCK_R < -HALF_W) {
            s.puck.x = -HALF_W + PUCK_R
            s.puck.vx = Math.max(4.5, Math.abs(s.puck.vx) * 0.97)
            s.wallFlashes[0] = 1
          } else if (s.puck.x + PUCK_R > HALF_W) {
            s.puck.x = HALF_W - PUCK_R
            s.puck.vx = -Math.max(4.5, Math.abs(s.puck.vx) * 0.97)
            s.wallFlashes[1] = 1
          }

          // 9. Top & Bottom Goal / Shoulder Wall Check
          const insideGoalPocket = Math.abs(s.puck.x) <= HALF_GOAL_W - PUCK_R * 0.25
          if (s.puck.z - PUCK_R <= -HALF_L) {
            if (insideGoalPocket) {
              sounds.play('chime')
              s.shakeMag = 0.28
              triggerShockwave(s.puck.x, -HALF_L + 0.3, 0x10b981)
              spawnSparks(s.puck.x, -HALF_L + 0.3, 0x10b981, 44)
              s.playerScore += 1
              const isOver = s.playerScore >= WINNING_SCORE
              if (!isOver) {
                s.freezeTimer = 1.05
                serveNextPuck('ai')
              }
              if (currentMode === 'host' && roomCodeRef.current) {
                publishHostState(roomCodeRef.current, {
                  px: s.puck.x,
                  pz: s.puck.z,
                  pvx: s.puck.vx,
                  pvz: s.puck.vz,
                  hx: s.player.x,
                  hz: s.player.z,
                  hs: s.playerScore,
                  gs: s.aiScore,
                  rally: 0,
                  kmh: 0,
                  phase: isOver ? 'gameover' : 'scored',
                  winner: isOver ? 'host' : null,
                  ts: Date.now(),
                })
              }
              onScoreEventRef.current?.({
                scorer: 'player',
                playerScore: s.playerScore,
                aiScore: s.aiScore,
                isGameOver: isOver,
                winner: isOver ? 'player' : null,
              })
              break
            } else {
              s.puck.z = -HALF_L + PUCK_R
              s.puck.vz = Math.max(4.5, Math.abs(s.puck.vz) * 0.97)
              s.wallFlashes[2] = 1
              sounds.play('tick')
              spawnSparks(s.puck.x, s.puck.z, 0x38bdf8, 7)
            }
          } else if (s.puck.z + PUCK_R >= HALF_L) {
            if (insideGoalPocket) {
              sounds.play('droplet')
              s.shakeMag = 0.28
              triggerShockwave(s.puck.x, HALF_L - 0.3, 0xf43f5e)
              spawnSparks(s.puck.x, HALF_L - 0.3, 0xf43f5e, 44)
              s.aiScore += 1
              const isOver = s.aiScore >= WINNING_SCORE
              if (!isOver) {
                s.freezeTimer = 1.05
                serveNextPuck('player')
              }
              if (currentMode === 'host' && roomCodeRef.current) {
                publishHostState(roomCodeRef.current, {
                  px: s.puck.x,
                  pz: s.puck.z,
                  pvx: s.puck.vx,
                  pvz: s.puck.vz,
                  hx: s.player.x,
                  hz: s.player.z,
                  hs: s.playerScore,
                  gs: s.aiScore,
                  rally: 0,
                  kmh: 0,
                  phase: isOver ? 'gameover' : 'scored',
                  winner: isOver ? 'guest' : null,
                  ts: Date.now(),
                })
              }
              onScoreEventRef.current?.({
                scorer: 'ai',
                playerScore: s.playerScore,
                aiScore: s.aiScore,
                isGameOver: isOver,
                winner: isOver ? 'ai' : null,
              })
              break
            } else {
              s.puck.z = HALF_L - PUCK_R
              s.puck.vz = -Math.max(4.5, Math.abs(s.puck.vz) * 0.97)
              s.wallFlashes[3] = 1
              sounds.play('tick')
              spawnSparks(s.puck.x, s.puck.z, 0x38bdf8, 7)
            }
          }
        }

        s.trail.unshift({ x: s.puck.x, z: s.puck.z })
        if (s.trail.length > TRAIL_LEN) s.trail.pop()

        const kmh = Math.round(Math.hypot(s.puck.vx, s.puck.vz) * 12.5)
        if (now - s.lastStatsEmit > 90) {
          s.lastStatsEmit = now
          onStatsUpdateRef.current?.({ rally: s.rally, puckKmh: kmh, maxRally: s.maxRally })
        }

        if (currentMode === 'host' && roomCodeRef.current && now - lastHostEmitRef.current > 42) {
          lastHostEmitRef.current = now
          publishHostState(roomCodeRef.current, {
            px: s.puck.x,
            pz: s.puck.z,
            pvx: s.puck.vx,
            pvz: s.puck.vz,
            hx: s.player.x,
            hz: s.player.z,
            hs: s.playerScore,
            gs: s.aiScore,
            rally: s.rally,
            kmh,
            phase: 'playing',
            winner: null,
            ts: Date.now(),
          })
        }
      }

      // ── Update 3D Sparks ──
      for (let i = s.sparks.length - 1; i >= 0; i--) {
        const sp = s.sparks[i]
        sp.x += sp.vx * dt
        sp.z += sp.vz * dt
        sp.vy -= 12.5 * dt
        sp.y = Math.max(0.045, sp.y + sp.vy * dt)
        if (sp.y <= 0.046 && sp.vy < 0) sp.vy = -sp.vy * 0.45
        sp.life -= sp.decay * dt
        if (sp.life <= 0) {
          s.sparks.splice(i, 1)
        }
      }

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const mesh = sparkMeshes[i]
        const sp = s.sparks[i]
        if (sp) {
          mesh.visible = true
          mesh.position.set(sp.x, sp.y, sp.z)
          mesh.scale.setScalar(0.65 + sp.life * 0.7)
          mesh.rotation.x += dt * 7
          mesh.rotation.y += dt * 5
          sparkMats[i].color.setHex(sp.color)
          sparkMats[i].opacity = Math.max(0, sp.life)
        } else {
          mesh.visible = false
        }
      }

      // ── Update 3D Trail Meshes ──
      const rallyHot = s.rally >= 5
      for (let i = 0; i < TRAIL_LEN; i++) {
        const mesh = trailMeshes[i]
        const pt = s.trail[i]
        if (pt && phaseRef.current === 'playing') {
          const factor = 1 - i / TRAIL_LEN
          mesh.visible = true
          mesh.position.set(pt.x, 0.014, pt.z)
          mesh.scale.setScalar(0.35 + factor * 0.65)
          trailMats[i].color.setHex(rallyHot ? 0xf59e0b : 0x38bdf8)
          trailMats[i].opacity = factor * 0.34
        } else {
          mesh.visible = false
        }
      }

      if (s.shockwave.active) {
        s.shockwave.frame += dt * 60
        const prog = remotionSpring(s.shockwave.frame, 60, { stiffness: 145, damping: 14 })
        shockMesh.visible = true
        shockMesh.position.set(s.shockwave.x, 0.045, s.shockwave.z)
        shockMesh.scale.setScalar(0.4 + prog * 3.8)
        shockMat.color.setHex(s.shockwave.color)
        shockMat.opacity = Math.max(0, (1 - s.shockwave.frame / 36) * 0.78)
        if (s.shockwave.frame >= 36) {
          s.shockwave.active = false
          shockMesh.visible = false
        }
      }

      // ── Apply 3D Positions & Spring Tilt ──
      const pTargetTiltX = Math.max(-0.22, Math.min(0.22, s.player.vz * 0.016))
      const pTargetTiltZ = Math.max(-0.22, Math.min(0.22, -s.player.vx * 0.016))
      stepSpring(s.playerTiltX, pTargetTiltX, { stiffness: 280, damping: 20, dt })
      stepSpring(s.playerTiltZ, pTargetTiltZ, { stiffness: 280, damping: 20, dt })

      playerMallet.group.position.set(s.player.x, 0, s.player.z)
      playerMallet.group.rotation.set(s.playerTiltX.value, 0, s.playerTiltZ.value)

      const aTargetTiltX = Math.max(-0.22, Math.min(0.22, s.ai.vz * 0.016))
      const aTargetTiltZ = Math.max(-0.22, Math.min(0.22, -s.ai.vx * 0.016))
      stepSpring(s.aiTiltX, aTargetTiltX, { stiffness: 240, damping: 18, dt })
      stepSpring(s.aiTiltZ, aTargetTiltZ, { stiffness: 240, damping: 18, dt })

      aiMallet.group.position.set(s.ai.x, 0, s.ai.z)
      aiMallet.group.rotation.set(s.aiTiltX.value, 0, s.aiTiltZ.value)

      puckGroup.position.set(s.puck.x, 0, s.puck.z)
      puckCoreMat.color.setHex(rallyHot ? 0xf59e0b : 0x38bdf8)
      puckCoreMat.emissive.setHex(rallyHot ? 0xf59e0b : 0x38bdf8)
      puckLight.color.setHex(rallyHot ? 0xf59e0b : 0x38bdf8)

      // ── Sprung Perspective / Overhead Camera + Impact Shake ──
      const isTop = cameraViewRef.current === 'top'
      const isScoredDolly = phaseRef.current === 'scored'
      const goalCamX = isTop ? 0 : s.puck.x * 0.14
      const goalCamY = isTop ? 16.4 : isScoredDolly ? 10.6 : 12.6
      const goalCamZ = isTop ? 1.2 : isScoredDolly ? 8.8 : 10.6
      const goalLookZ = isTop ? 0 : 0.2

      stepSpring(s.camX, goalCamX, { stiffness: 110, damping: 18, dt })
      stepSpring(s.camY, goalCamY, { stiffness: 120, damping: 18, dt })
      stepSpring(s.camZ, goalCamZ, { stiffness: 120, damping: 18, dt })
      stepSpring(s.camLookZ, goalLookZ, { stiffness: 120, damping: 18, dt })

      let shakeX = 0
      let shakeY = 0
      if (s.shakeMag > 0.005) {
        shakeX = (Math.random() - 0.5) * s.shakeMag
        shakeY = (Math.random() - 0.5) * s.shakeMag * 0.6
        s.shakeMag *= Math.pow(0.84, dt * 60)
      } else {
        s.shakeMag = 0
      }

      camera.position.set(s.camX.value + shakeX, s.camY.value + shakeY, s.camZ.value)
      camera.lookAt(s.camX.value * 0.35, -0.2, s.camLookZ.value)

      renderer.render(scene, camera)
    }

    animId = requestAnimationFrame(animate)

    return () => {
      mounted = false
      cancelAnimationFrame(animId)
      if (resizeObserver) resizeObserver.disconnect()

      tableMesh.geometry.dispose()
      tableMat.dispose()
      rinkTex.dispose()
      railGeoms.forEach((g) => g.dispose())
      railMat.dispose()
      wallStripGeoms.forEach((g) => g.dispose())
      wallGlowMats.forEach((m) => m.dispose())
      stripGeom.dispose()
      aiGoalStripMat.dispose()
      playerGoalStripMat.dispose()
      cornerGeom.dispose()
      cornerMats.forEach((m) => m.dispose())

      ;[playerMallet, aiMallet].forEach((m) => {
        m.group.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose()
        })
        m.shadowMat.dispose()
        m.baseMat.dispose()
        m.ringMat.dispose()
        m.gripMat.dispose()
      })

      puckBody.geometry.dispose()
      puckBodyMat.dispose()
      puckCore.geometry.dispose()
      puckCoreMat.dispose()
      trailGeom.dispose()
      trailMats.forEach((m) => m.dispose())
      sparkGeom.dispose()
      sparkMats.forEach((m) => m.dispose())
      shockMesh.geometry.dispose()
      shockMat.dispose()

      renderer.dispose()
      rendererRef.current = null
      cameraRef.current = null
    }
  }, [])

  const isPlaying = phase === 'playing'

  return (
    <div
      ref={mountRef}
      onPointerMove={(e) => handlePointer(e.clientX, e.clientY)}
      onPointerDown={(e) => handlePointer(e.clientX, e.clientY)}
      onTouchStart={(e) => {
        if (e.touches[0]) handlePointer(e.touches[0].clientX, e.touches[0].clientY)
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) handlePointer(e.touches[0].clientX, e.touches[0].clientY)
      }}
      className={`relative touch-none select-none overflow-hidden rounded-[22px] border border-black/[0.08] bg-gradient-to-b from-black/[0.02] to-black/[0.05] dark:border-white/[0.1] dark:from-[#06080e] dark:to-[#0c101a] ${
        isPlaying ? 'cursor-none' : 'cursor-default'
      } ${fullscreen ? 'h-full w-full max-w-none' : 'h-[390px] w-full max-w-[460px] sm:h-[500px]'}`}
      aria-label="3D Cyber Air Hockey Rink"
    />
  )
}
