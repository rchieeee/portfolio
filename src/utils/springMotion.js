// Damped harmonic spring physics & Remotion-style spring curve helpers

export function stepSpring(state, target, config = {}) {
  const { stiffness = 180, damping = 18, mass = 1, dt = 1 / 60 } = config
  const safeDt = Math.min(0.033, Math.max(0.001, dt))
  const displacement = state.value - target
  const force = -stiffness * displacement - damping * state.velocity
  const acceleration = force / mass

  state.velocity += acceleration * safeDt
  state.value += state.velocity * safeDt
  return state
}

/**
 * Deterministic Remotion-style spring easing (0 -> 1 with tuned overshoot)
 * matching spring({ frame, fps, config: { stiffness, damping, mass } }).
 */
export function remotionSpring(frame, fps = 60, { stiffness = 170, damping = 16, mass = 1 } = {}) {
  if (frame <= 0) return 0
  const omega = Math.sqrt(stiffness / mass)
  const zeta = damping / (2 * Math.sqrt(stiffness * mass))
  const t = frame / fps

  if (zeta < 1) {
    const omegaD = omega * Math.sqrt(1 - zeta * zeta)
    const val =
      1 -
      Math.exp(-zeta * omega * t) *
        (Math.cos(omegaD * t) + ((zeta * omega) / omegaD) * Math.sin(omegaD * t))
    return Math.max(0, Math.min(1.18, val))
  }

  const val = 1 - Math.exp(-omega * t) * (1 + omega * t)
  return Math.max(0, Math.min(1, val))
}

export function interpolate(value, [inMin, inMax], [outMin, outMax]) {
  if (inMax === inMin) return outMin
  const t = Math.max(0, Math.min(1, (value - inMin) / (inMax - inMin)))
  return outMin + t * (outMax - outMin)
}

export const HOCKEY_DIFFICULTIES = [
  {
    id: 'casual',
    label: 'Casual',
    aiSpeed: 5.4,
    aiReaction: 0.78,
    strikePower: 1.06,
    tag: 'Warm-Up',
    desc: 'Relaxed tracking and gentle returns. Great for warming up on the 3D rink.',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    aiSpeed: 7.8,
    aiReaction: 0.92,
    strikePower: 1.18,
    tag: 'Standard',
    desc: 'Predictive trajectory defense, bank angles, and brisk counter-strikes.',
  },
  {
    id: 'pro',
    label: 'Pro',
    aiSpeed: 10.6,
    aiReaction: 0.985,
    strikePower: 1.32,
    tag: 'Championship',
    desc: 'Razor-fast intercept prediction, angled power smashes, and tight net guard.',
  },
]
