// Web Audio API Synthesizer for tactile UI feedback
// Pure synthesized audio — zero external .mp3 files required

export const SOUND_PROFILES = [
  { id: 'mechanical', name: 'Mechanical', desc: 'Tactile mechanical keyboard switches' },
  { id: 'haptic', name: 'Haptic', desc: 'Minimal clean haptic clicks' },
  { id: 'chiptune', name: '8-Bit', desc: 'Arcade chiptune square-wave blips' },
]

class SoundEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.compressor = null
    this.output = null
    this.enabled = true
    this.unlocked = false
    this.lastHoverAt = 0
    this.profile = 'mechanical' // Default: mechanical thock

    try {
      const savedEnabled = localStorage.getItem('sound_enabled')
      if (savedEnabled !== null) {
        this.enabled = savedEnabled === 'true'
      }
      const savedProfile = localStorage.getItem('sound_profile')
      if (savedProfile && SOUND_PROFILES.some((p) => p.id === savedProfile)) {
        this.profile = savedProfile
      }
    } catch {
      this.enabled = true
      this.profile = 'mechanical'
    }

    // Unlock Web Audio cleanly on first user gesture so hover cues always play reliably
    if (typeof window !== 'undefined') {
      const unlockOnce = () => {
        this.ensureContext()
      }
      window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true })
      window.addEventListener('keydown', unlockOnce, { once: true, passive: true })
    }
  }

  init() {
    if (this.ctx) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (AudioCtx) {
      this.ctx = new AudioCtx()
      // Shared output bus: boosted master gain into gentle compressor so sounds feel crisp and louder without clipping
      this.compressor = this.ctx.createDynamicsCompressor()
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime)
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime)
      this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime)
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime)
      this.compressor.release.setValueAtTime(0.12, this.ctx.currentTime)
      this.compressor.connect(this.ctx.destination)

      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.setValueAtTime(1.85, this.ctx.currentTime)
      this.masterGain.connect(this.compressor)

      this.output = this.masterGain
      this.unlocked = true
    }
  }

  ensureContext() {
    if (!this.ctx) {
      this.init()
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
  }

  setProfile(profileId) {
    if (!SOUND_PROFILES.some((p) => p.id === profileId)) return
    this.profile = profileId
    try {
      localStorage.setItem('sound_profile', profileId)
    } catch {}
    this.play('toggle')
    return this.profile
  }

  toggleSound() {
    this.ensureContext()
    this.enabled = !this.enabled
    try {
      localStorage.setItem('sound_enabled', String(this.enabled))
    } catch {}
    if (this.enabled) {
      this.play('toggle')
    }
    return this.enabled
  }

  play(type = 'tick') {
    if (!this.enabled) return
    if (type === 'hover') {
      const ts = typeof performance !== 'undefined' ? performance.now() : Date.now()
      if (ts - this.lastHoverAt < 55) return
      this.lastHoverAt = ts
    }

    this.ensureContext()
    if (!this.ctx) return

    const now = this.ctx.currentTime
    const dest = this.output || this.ctx.destination

    // ─────────────────────────────────────────────
    // 1. MECHANICAL KEYBOARD PROFILE (Thocky Switches)
    // ─────────────────────────────────────────────
    if (this.profile === 'mechanical') {
      switch (type) {
        case 'hover': {
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()
          osc.type = 'triangle'
          osc.frequency.setValueAtTime(1450 + Math.random() * 180, now)
          osc.frequency.exponentialRampToValueAtTime(920, now + 0.022)
          gain.gain.setValueAtTime(0.085, now)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024)
          osc.connect(gain)
          gain.connect(dest)
          osc.start(now)
          osc.stop(now + 0.026)
          break
        }

        case 'cardFlip': {
          // Crisp mechanical slide + rising resonant snap
          const oscClick = this.ctx.createOscillator()
          const gainClick = this.ctx.createGain()
          oscClick.type = 'triangle'
          oscClick.frequency.setValueAtTime(2200, now)
          oscClick.frequency.exponentialRampToValueAtTime(750, now + 0.016)
          gainClick.gain.setValueAtTime(0.11, now)
          gainClick.gain.exponentialRampToValueAtTime(0.0001, now + 0.018)
          oscClick.connect(gainClick)
          gainClick.connect(dest)
          oscClick.start(now)
          oscClick.stop(now + 0.02)

          const oscBody = this.ctx.createOscillator()
          const gainBody = this.ctx.createGain()
          oscBody.type = 'sine'
          oscBody.frequency.setValueAtTime(340, now)
          oscBody.frequency.exponentialRampToValueAtTime(620, now + 0.048)
          gainBody.gain.setValueAtTime(0.14, now)
          gainBody.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)
          oscBody.connect(gainBody)
          gainBody.connect(dest)
          oscBody.start(now)
          oscBody.stop(now + 0.06)
          break
        }

        case 'chime': {
          ;[523.25, 783.99].forEach((freq, i) => {
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()
            osc.type = 'sine'
            const t = now + i * 0.055
            osc.frequency.setValueAtTime(freq, t)
            gain.gain.setValueAtTime(0.12, t)
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28)
            osc.connect(gain)
            gain.connect(dest)
            osc.start(t)
            osc.stop(t + 0.3)
          })
          break
        }

        case 'typeClick':
        case 'tick': {
          const oscTop = this.ctx.createOscillator()
          const gainTop = this.ctx.createGain()
          oscTop.type = 'triangle'
          oscTop.frequency.setValueAtTime(2800 + Math.random() * 600, now)
          oscTop.frequency.exponentialRampToValueAtTime(600, now + 0.016)
          gainTop.gain.setValueAtTime(0.15, now)
          gainTop.gain.exponentialRampToValueAtTime(0.0001, now + 0.018)
          oscTop.connect(gainTop)
          gainTop.connect(dest)
          oscTop.start(now)
          oscTop.stop(now + 0.02)

          const oscBody = this.ctx.createOscillator()
          const gainBody = this.ctx.createGain()
          oscBody.type = 'sine'
          oscBody.frequency.setValueAtTime(260 + Math.random() * 40, now)
          oscBody.frequency.exponentialRampToValueAtTime(90, now + 0.038)
          gainBody.gain.setValueAtTime(0.19, now)
          gainBody.gain.exponentialRampToValueAtTime(0.0001, now + 0.04)
          oscBody.connect(gainBody)
          gainBody.connect(dest)
          oscBody.start(now)
          oscBody.stop(now + 0.044)
          break
        }

        case 'press': {
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()
          osc.type = 'triangle'
          osc.frequency.setValueAtTime(180, now)
          osc.frequency.exponentialRampToValueAtTime(60, now + 0.045)
          gain.gain.setValueAtTime(0.22, now)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048)
          osc.connect(gain)
          gain.connect(dest)
          osc.start(now)
          osc.stop(now + 0.052)
          break
        }

        case 'toggle': {
          ;[400, 220].forEach((freq, i) => {
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()
            osc.type = 'triangle'
            osc.frequency.setValueAtTime(freq, now + i * 0.035)
            gain.gain.setValueAtTime(0.16, now + i * 0.035)
            gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.035 + 0.035)
            osc.connect(gain)
            gain.connect(dest)
            osc.start(now + i * 0.035)
            osc.stop(now + i * 0.035 + 0.04)
          })
          break
        }

        case 'success': {
          ;[440, 554.37, 659.25, 880].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()
            osc.type = 'triangle'
            osc.frequency.setValueAtTime(freq, now + idx * 0.045)
            gain.gain.setValueAtTime(0.15, now + idx * 0.045)
            gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.32)
            osc.connect(gain)
            gain.connect(dest)
            osc.start(now + idx * 0.045)
            osc.stop(now + idx * 0.045 + 0.34)
          })
          break
        }

        default:
          this.playHaptic(type, now, dest)
          break
      }
      return
    }

    // ─────────────────────────────────────────────
    // 2. 8-BIT RETRO CHIPTUNE PROFILE
    // ─────────────────────────────────────────────
    if (this.profile === 'chiptune') {
      switch (type) {
        case 'hover': {
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()
          osc.type = 'square'
          osc.frequency.setValueAtTime(760, now)
          osc.frequency.setValueAtTime(980, now + 0.014)
          gain.gain.setValueAtTime(0.065, now)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028)
          osc.connect(gain)
          gain.connect(dest)
          osc.start(now)
          osc.stop(now + 0.032)
          break
        }

        case 'cardFlip': {
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()
          osc.type = 'square'
          osc.frequency.setValueAtTime(420, now)
          osc.frequency.setValueAtTime(660, now + 0.018)
          osc.frequency.setValueAtTime(840, now + 0.034)
          gain.gain.setValueAtTime(0.085, now)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)
          osc.connect(gain)
          gain.connect(dest)
          osc.start(now)
          osc.stop(now + 0.06)
          break
        }

        case 'chime': {
          ;[523.25, 783.99].forEach((freq, i) => {
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()
            osc.type = 'square'
            const t = now + i * 0.06
            osc.frequency.setValueAtTime(freq, t)
            gain.gain.setValueAtTime(0.08, t)
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
            osc.connect(gain)
            gain.connect(dest)
            osc.start(t)
            osc.stop(t + 0.18)
          })
          break
        }

        case 'typeClick':
        case 'tick': {
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()
          osc.type = 'square'
          const f = 640 + Math.floor(Math.random() * 4) * 120
          osc.frequency.setValueAtTime(f, now)
          osc.frequency.setValueAtTime(f * 1.5, now + 0.012)
          gain.gain.setValueAtTime(0.11, now)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028)
          osc.connect(gain)
          gain.connect(dest)
          osc.start(now)
          osc.stop(now + 0.032)
          break
        }

        case 'press': {
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()
          osc.type = 'square'
          osc.frequency.setValueAtTime(320, now)
          osc.frequency.setValueAtTime(160, now + 0.02)
          gain.gain.setValueAtTime(0.13, now)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.044)
          osc.connect(gain)
          gain.connect(dest)
          osc.start(now)
          osc.stop(now + 0.048)
          break
        }

        case 'toggle': {
          ;[440, 880].forEach((freq, i) => {
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()
            osc.type = 'square'
            osc.frequency.setValueAtTime(freq, now + i * 0.04)
            gain.gain.setValueAtTime(0.11, now + i * 0.04)
            gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.04 + 0.045)
            osc.connect(gain)
            gain.connect(dest)
            osc.start(now + i * 0.04)
            osc.stop(now + i * 0.04 + 0.05)
          })
          break
        }

        case 'success': {
          ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()
            osc.type = 'square'
            osc.frequency.setValueAtTime(freq, now + idx * 0.06)
            gain.gain.setValueAtTime(0.12, now + idx * 0.06)
            gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.16)
            osc.connect(gain)
            gain.connect(dest)
            osc.start(now + idx * 0.06)
            osc.stop(now + idx * 0.06 + 0.18)
          })
          break
        }

        default:
          this.playHaptic(type, now, dest)
          break
      }
      return
    }

    // ─────────────────────────────────────────────
    // 3. APPLE HAPTIC / MINIMAL PROFILE
    // ─────────────────────────────────────────────
    this.playHaptic(type, now, dest)
  }

  playHaptic(type, now, dest = this.output || this.ctx.destination) {
    switch (type) {
      case 'hover': {
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(1180, now)
        osc.frequency.exponentialRampToValueAtTime(1520, now + 0.024)
        gain.gain.setValueAtTime(0.08, now)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028)
        osc.connect(gain)
        gain.connect(dest)
        osc.start(now)
        osc.stop(now + 0.03)
        break
      }

      case 'cardFlip': {
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(340, now)
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.05)
        gain.gain.setValueAtTime(0.14, now)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06)
        osc.connect(gain)
        gain.connect(dest)
        osc.start(now)
        osc.stop(now + 0.065)
        break
      }

      case 'chime': {
        ;[523.25, 783.99].forEach((freq, i) => {
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()
          osc.type = 'sine'
          const t = now + i * 0.055
          osc.frequency.setValueAtTime(freq, t)
          gain.gain.setValueAtTime(0.14, t)
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
          osc.connect(gain)
          gain.connect(dest)
          osc.start(t)
          osc.stop(t + 0.32)
        })
        break
      }

      case 'typeClick':
      case 'tick': {
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        const freq = 1900 + Math.random() * 400
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now)
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.016)
        gain.gain.setValueAtTime(0.16, now)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018)
        osc.connect(gain)
        gain.connect(dest)
        osc.start(now)
        osc.stop(now + 0.02)
        break
      }

      case 'press': {
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(220, now)
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.035)
        gain.gain.setValueAtTime(0.19, now)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038)
        osc.connect(gain)
        gain.connect(dest)
        osc.start(now)
        osc.stop(now + 0.042)
        break
      }

      case 'toggle': {
        ;[800, 1200].forEach((freq, i) => {
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(freq, now + i * 0.035)
          gain.gain.setValueAtTime(0.16, now + i * 0.035)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.035 + 0.045)
          osc.connect(gain)
          gain.connect(dest)
          osc.start(now + i * 0.035)
          osc.stop(now + i * 0.035 + 0.05)
        })
        break
      }

      case 'success': {
        ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(freq, now + idx * 0.04)
          gain.gain.setValueAtTime(0.16, now + idx * 0.04)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.36)
          osc.connect(gain)
          gain.connect(dest)
          osc.start(now + idx * 0.04)
          osc.stop(now + idx * 0.04 + 0.38)
        })
        break
      }

      default:
        break
    }
  }

  playCommendCombo(streak = 1, isMilestone = false) {
    if (!this.enabled) return
    this.ensureContext()
    if (!this.ctx) return

    const now = this.ctx.currentTime
    const dest = this.output || this.ctx.destination
    const ratios = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3]
    const step = Math.min(Math.max(0, streak - 1), 20)
    const octave = Math.floor(step / ratios.length)
    const ratio = ratios[step % ratios.length] * Math.pow(2, Math.min(octave, 2) * 0.5)

    if (this.profile === 'mechanical') {
      const oscClick = this.ctx.createOscillator()
      const gainClick = this.ctx.createGain()
      oscClick.type = 'triangle'
      oscClick.frequency.setValueAtTime(2400 * (0.9 + ratio * 0.2), now)
      oscClick.frequency.exponentialRampToValueAtTime(650, now + 0.016)
      gainClick.gain.setValueAtTime(0.11, now)
      gainClick.gain.exponentialRampToValueAtTime(0.0001, now + 0.018)
      oscClick.connect(gainClick)
      gainClick.connect(dest)
      oscClick.start(now)
      oscClick.stop(now + 0.02)

      const oscBody = this.ctx.createOscillator()
      const gainBody = this.ctx.createGain()
      oscBody.type = 'sine'
      oscBody.frequency.setValueAtTime(360 * ratio, now)
      oscBody.frequency.exponentialRampToValueAtTime(420 * ratio, now + 0.048)
      gainBody.gain.setValueAtTime(0.15, now)
      gainBody.gain.exponentialRampToValueAtTime(0.0001, now + 0.056)
      oscBody.connect(gainBody)
      gainBody.connect(dest)
      oscBody.start(now)
      oscBody.stop(now + 0.06)
    } else if (this.profile === 'chiptune') {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(440 * ratio, now)
      gain.gain.setValueAtTime(0.09, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036)
      osc.connect(gain)
      gain.connect(dest)
      osc.start(now)
      osc.stop(now + 0.04)
    } else {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(420 * ratio, now)
      gain.gain.setValueAtTime(0.16, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042)
      osc.connect(gain)
      gain.connect(dest)
      osc.start(now)
      osc.stop(now + 0.048)
    }

    if (isMilestone) {
      const base = Math.min(ratio, 1.5)
      ;[523.25 * base, 783.99 * base].forEach((freq, i) => {
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        const t = now + i * 0.045
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, t)
        gain.gain.setValueAtTime(0.11, t)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24)
        osc.connect(gain)
        gain.connect(dest)
        osc.start(t)
        osc.stop(t + 0.26)
      })
    }
  }
}

export const sounds = new SoundEngine()
