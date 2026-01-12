import { ref } from 'vue'

// Audio context singleton
let audioContext: AudioContext | null = null
let currentRatchetInterval: number | null = null

const getAudioContext = (): AudioContext => {
  if (!audioContext) {
    audioContext = new AudioContext()
  }
  return audioContext
}

// Single ratchet tick - crisp mechanical sound
const playTick = (volume: number = 0.2, pitch: number = 1) => {
  try {
    const ctx = getAudioContext()
    
    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    const now = ctx.currentTime

    // Main click oscillator
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()

    filter.type = 'highpass'
    filter.frequency.value = 1800 * pitch
    filter.Q.value = 3

    // Super short attack for that satisfying snap
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.001)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025)

    osc.type = 'square'
    osc.frequency.setValueAtTime(600 * pitch, now)
    osc.frequency.exponentialRampToValueAtTime(150 * pitch, now + 0.015)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.04)

    // Metallic resonance
    const osc2 = ctx.createOscillator()
    const gain2 = ctx.createGain()
    const filter2 = ctx.createBiquadFilter()

    filter2.type = 'bandpass'
    filter2.frequency.value = 4000 * pitch
    filter2.Q.value = 8

    gain2.gain.setValueAtTime(0, now)
    gain2.gain.linearRampToValueAtTime(volume * 0.4, now + 0.001)
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.02)

    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(2200 * pitch, now)
    osc2.frequency.exponentialRampToValueAtTime(800 * pitch, now + 0.015)

    osc2.connect(filter2)
    filter2.connect(gain2)
    gain2.connect(ctx.destination)

    osc2.start(now)
    osc2.stop(now + 0.035)

    // Tiny noise burst for texture
    const bufferSize = Math.floor(ctx.sampleRate * 0.012)
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const output = noiseBuffer.getChannelData(0)
    
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
    }

    const noise = ctx.createBufferSource()
    const noiseGain = ctx.createGain()
    const noiseFilter = ctx.createBiquadFilter()

    noiseFilter.type = 'highpass'
    noiseFilter.frequency.value = 3000 * pitch

    noiseGain.gain.setValueAtTime(volume * 0.25, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.01)

    noise.buffer = noiseBuffer
    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noiseGain.connect(ctx.destination)

    noise.start(now)
  } catch (e) {
    console.debug('Audio not available:', e)
  }
}

// Ratchet spinning sound - multiple ticks in sequence
const startRatchetSpin = (duration: number = 300, tickCount: number = 6) => {
  stopRatchetSpin()
  
  const interval = duration / tickCount
  let tick = 0
  
  // Play first tick immediately
  playTick(0.035, 1.1)
  tick++

  currentRatchetInterval = window.setInterval(() => {
    if (tick >= tickCount) {
      stopRatchetSpin()
      return
    }
    
    // Slight variation in pitch and volume for organic feel
    const pitchVariation = 0.95 + Math.random() * 0.1
    const volumeVariation = 0.025 + Math.random() * 0.015
    
    playTick(volumeVariation, pitchVariation)
    tick++
  }, interval)
}

const stopRatchetSpin = () => {
  if (currentRatchetInterval) {
    clearInterval(currentRatchetInterval)
    currentRatchetInterval = null
  }
}

// Satisfying click for button press
const playClickSound = (volume: number = 0.3) => {
  try {
    const ctx = getAudioContext()
    
    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    const now = ctx.currentTime

    // Deep thunk
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)

    osc.type = 'sine'
    osc.frequency.setValueAtTime(180, now)
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.05)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.1)

    // High click
    const osc2 = ctx.createOscillator()
    const gain2 = ctx.createGain()
    const filter = ctx.createBiquadFilter()

    filter.type = 'highpass'
    filter.frequency.value = 2500
    filter.Q.value = 2

    gain2.gain.setValueAtTime(0, now)
    gain2.gain.linearRampToValueAtTime(volume * 0.5, now + 0.001)
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.03)

    osc2.type = 'square'
    osc2.frequency.setValueAtTime(900, now)
    osc2.frequency.exponentialRampToValueAtTime(300, now + 0.02)

    osc2.connect(filter)
    filter.connect(gain2)
    gain2.connect(ctx.destination)

    osc2.start(now)
    osc2.stop(now + 0.05)

  } catch (e) {
    console.debug('Audio not available:', e)
  }
}

export function useClickSound() {
  const soundEnabled = ref(true)

  const playHoverSound = () => {
    if (!soundEnabled.value) return
    // Ratchet spin - shorter and quieter
    startRatchetSpin(180, 4)
  }

  const stopHoverSound = () => {
    stopRatchetSpin()
  }

  const playClick = () => {
    if (!soundEnabled.value) return
    playClickSound(0.1)
  }

  const toggleSound = () => {
    soundEnabled.value = !soundEnabled.value
  }

  return {
    soundEnabled,
    playHoverSound,
    stopHoverSound,
    playClick,
    toggleSound
  }
}
