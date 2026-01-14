import { ref, onMounted, onUnmounted } from 'vue'
import { useAnimationSettings } from './useAnimationSettings'

export interface FloatingAnimationOptions {
  maxOffset?: number
  mouseInfluence?: number // Mouse reaction intensity (0-1)
  mouseSmoothing?: number // Mouse movement smoothing (0-1, lower = smoother)
}

export function useFloatingAnimation(options: FloatingAnimationOptions | number = 4) {
  // Support for legacy API (only maxOffset as number)
  const config: Required<FloatingAnimationOptions> = typeof options === 'number'
    ? { maxOffset: options, mouseInfluence: 0, mouseSmoothing: 0.08 }
    : { maxOffset: options.maxOffset ?? 4, mouseInfluence: options.mouseInfluence ?? 0, mouseSmoothing: options.mouseSmoothing ?? 0.08 }

  const elementRef = ref<HTMLElement | null>(null)
  const { animationsEnabled } = useAnimationSettings()
  
  let animationId: number | null = null
  let startTime = 0
  
  // Normalized mouse position (-1 to 1)
  let mouseX = 0
  let mouseY = 0
  // Smoothed mouse position
  let smoothMouseX = 0
  let smoothMouseY = 0
  
  // Prime frequencies to avoid pattern repetition
  const freqX1 = 0.0008
  const freqX2 = 0.00045
  const freqY1 = 0.0006
  const freqY2 = 0.00035
  
  const handleMouseMove = (e: MouseEvent) => {
    // Normalize mouse position to -1 to 1
    mouseX = (e.clientX / window.innerWidth) * 2 - 1
    mouseY = (e.clientY / window.innerHeight) * 2 - 1
  }
  
  const animate = (timestamp: number) => {
    if (!animationsEnabled.value) {
      // Reset position when animations are disabled
      if (elementRef.value) {
        elementRef.value.style.transform = 'translate3d(0, 0, 0)'
      }
      animationId = requestAnimationFrame(animate)
      return
    }

    if (!startTime) startTime = timestamp
    const elapsed = timestamp - startTime
    
    // Smooth mouse movement
    smoothMouseX += (mouseX - smoothMouseX) * config.mouseSmoothing
    smoothMouseY += (mouseY - smoothMouseY) * config.mouseSmoothing
    
    // Base floating animation
    const xWave1 = Math.sin(elapsed * freqX1) * config.maxOffset * 0.7
    const xWave2 = Math.sin(elapsed * freqX2) * config.maxOffset * 0.5
    const yWave1 = Math.sin(elapsed * freqY1) * config.maxOffset * 0.7
    const yWave2 = Math.cos(elapsed * freqY2) * config.maxOffset * 0.5
    
    let x = xWave1 + xWave2
    let y = yWave1 + yWave2
    
    // Add mouse influence
    if (config.mouseInfluence > 0) {
      const mouseOffsetX = smoothMouseX * config.maxOffset * config.mouseInfluence * 3
      const mouseOffsetY = smoothMouseY * config.maxOffset * config.mouseInfluence * 3
      x += mouseOffsetX
      y += mouseOffsetY
    }
    
    // Update DOM directly without going through Vue
    if (elementRef.value) {
      elementRef.value.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
    
    animationId = requestAnimationFrame(animate)
  }
  
  onMounted(() => {
    if (config.mouseInfluence > 0) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true })
    }
    animationId = requestAnimationFrame(animate)
  })
  
  onUnmounted(() => {
    if (animationId) {
      cancelAnimationFrame(animationId)
    }
    if (config.mouseInfluence > 0) {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  })
  
  return { elementRef }
}
