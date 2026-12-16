/**
 * Lightweight Web Audio synthesizer for retro 8-bit chiptune & Pokémon battle SFX.
 */
export function createSoundEngine() {
  let ctx = null

  const getCtx = () => {
    if (typeof window === 'undefined') return null
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      try {
        ctx = new AudioCtx()
      } catch {
        return null
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }
    return ctx
  }

  const playTone = (freqStart, freqEnd, duration, type = 'square', gainLevel = 0.06, delay = 0) => {
    const audio = getCtx()
    if (!audio) return
    try {
      const now = audio.currentTime + delay
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freqStart, now)
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration)
      }
      gain.gain.setValueAtTime(gainLevel, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
      osc.connect(gain)
      gain.connect(audio.destination)
      osc.start(now)
      osc.stop(now + duration + 0.02)
    } catch {
      // Ignore locked audio contexts
    }
  }

  return {
    unlock: getCtx,
    dispose() {
      ctx?.close().catch(() => {})
      ctx = null
    },
    jump(isDouble = false) {
      if (isDouble) playTone(460, 920, 0.12, 'square', 0.05)
      else playTone(260, 640, 0.11, 'square', 0.055)
    },
    coin() {
      playTone(988, 988, 0.06, 'square', 0.045, 0)
      playTone(1319, 1319, 0.14, 'square', 0.045, 0.055)
    },
    combo(step = 2) {
      const base = Math.min(1200, 520 + step * 65)
      playTone(base, base * 1.25, 0.08, 'triangle', 0.06, 0)
    },
    relic() {
      playTone(523, 523, 0.07, 'triangle', 0.08, 0)
      playTone(659, 659, 0.07, 'triangle', 0.08, 0.06)
      playTone(784, 784, 0.07, 'triangle', 0.08, 0.12)
      playTone(1047, 1047, 0.18, 'triangle', 0.08, 0.18)
    },
    stomp() {
      playTone(220, 90, 0.1, 'sawtooth', 0.07)
      playTone(580, 740, 0.08, 'square', 0.04, 0.04)
    },
    hit() {
      playTone(180, 65, 0.22, 'sawtooth', 0.08)
    },
    block() {
      playTone(420, 760, 0.1, 'square', 0.05)
    },
    rush() {
      playTone(440, 587, 0.08, 'sawtooth', 0.055, 0)
      playTone(587, 784, 0.08, 'sawtooth', 0.055, 0.07)
      playTone(784, 1047, 0.14, 'square', 0.06, 0.14)
    },
    encounter() {
      const notes = [330, 440, 523, 659, 440, 587, 784, 988, 659, 880, 1047]
      notes.forEach((f, idx) => {
        playTone(f, f * 1.04, 0.08, 'square', 0.055, idx * 0.07)
      })
    },
    attack() {
      playTone(580, 140, 0.14, 'sawtooth', 0.075, 0)
      playTone(240, 90, 0.12, 'square', 0.06, 0.08)
    },
    crit() {
      playTone(660, 988, 0.08, 'square', 0.075, 0)
      playTone(988, 1319, 0.12, 'square', 0.075, 0.06)
      playTone(320, 90, 0.14, 'sawtooth', 0.06, 0.1)
    },
    heal() {
      playTone(523, 659, 0.09, 'triangle', 0.07, 0)
      playTone(659, 784, 0.09, 'triangle', 0.07, 0.08)
      playTone(784, 1047, 0.16, 'triangle', 0.07, 0.16)
    },
    victory() {
      playTone(523, 523, 0.1, 'square', 0.06, 0)
      playTone(523, 523, 0.1, 'square', 0.06, 0.11)
      playTone(523, 523, 0.1, 'square', 0.06, 0.22)
      playTone(659, 659, 0.18, 'square', 0.06, 0.34)
      playTone(587, 587, 0.12, 'square', 0.06, 0.54)
      playTone(659, 659, 0.32, 'square', 0.06, 0.68)
    },
    gameOver() {
      playTone(392, 349, 0.14, 'sawtooth', 0.07, 0)
      playTone(330, 262, 0.16, 'sawtooth', 0.07, 0.14)
      playTone(220, 110, 0.32, 'sawtooth', 0.07, 0.3)
    },
  }
}
