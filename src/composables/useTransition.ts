import { ref } from 'vue'
import type { PageType, TransitionUniforms } from '../types'
import { easeInOutCubic } from '../utils/easing'

// Transition configuration
const MIN_DURATION = 0.3 // seconds - reduced for mobile
const MAX_DURATION = 4.0 // seconds
const DEFAULT_DURATION = 1.0 // seconds

// Detect mobile for faster transitions
const isMobile = typeof window !== 'undefined' && (
  /android|webos|iphone|ipad|ipod|blackberry|windows phone/i.test(navigator.userAgent.toLowerCase()) ||
  ('ontouchstart' in window && window.innerWidth < 1024)
)

// Use shorter duration on mobile
const MOBILE_DURATION = 0.3 // Even faster

// Shared state (singleton pattern for global state)
const currentPage = ref<PageType>('vortex')
const isTransitioning = ref(false)
const transitionProgress = ref(0)
const transitionStartTime = ref(0)
const transitionDuration = ref(isMobile ? MOBILE_DURATION : DEFAULT_DURATION)
const targetPage = ref<PageType>('welcome')

// Animation frame ID for cleanup
let animationFrameId: number | null = null

export function useTransition() {
  /**
   * Start a transition between pages
   */
  function startTransition(
    from: PageType, 
    to: PageType, 
    duration: number = isMobile ? MOBILE_DURATION : DEFAULT_DURATION
  ): void {
    if (isTransitioning.value) return
    if (from === to) return

    // Clamp duration to valid range - use shorter on mobile
    const clampedDuration = Math.max(MIN_DURATION, Math.min(MAX_DURATION, duration))
    
    currentPage.value = from
    targetPage.value = to
    transitionDuration.value = clampedDuration
    transitionProgress.value = 0
    transitionStartTime.value = performance.now()
    isTransitioning.value = true

    // Start animation loop
    animateTransition()
  }

  /**
   * Animation loop for transition
   */
  function animateTransition(): void {
    if (!isTransitioning.value) return

    const elapsed = (performance.now() - transitionStartTime.value) / 1000
    const rawProgress = elapsed / transitionDuration.value

    if (rawProgress >= 1) {
      // Transition complete
      completeTransition()
      return
    }

    // Apply easing - using smooth cubic for fluid animation
    transitionProgress.value = easeInOutCubic(rawProgress)
    
    animationFrameId = requestAnimationFrame(animateTransition)
  }

  /**
   * Complete the transition
   */
  function completeTransition(): void {
    transitionProgress.value = 1
    currentPage.value = targetPage.value
    isTransitioning.value = false
    
    // Reset progress after page change using requestAnimationFrame for smoother transition
    requestAnimationFrame(() => {
      transitionProgress.value = 0
    })

    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = null
    }
  }

  /**
   * Cancel ongoing transition
   */
  function cancelTransition(): void {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = null
    }
    isTransitioning.value = false
    transitionProgress.value = 0
  }

  /**
   * Get transition uniforms for shader
   */
  function getTransitionUniforms(): TransitionUniforms {
    const progress = transitionProgress.value
    
    return {
      progress,
      zoomLevel: progress,
      rotationSpeed: 1.0 + progress * 3.0,
      distortion: 0.1 + progress * 0.5,
    }
  }

  /**
   * Update transition with delta time (for manual control)
   */
  function updateTransition(deltaTime: number): void {
    if (!isTransitioning.value) return

    const progressDelta = deltaTime / transitionDuration.value
    const newProgress = transitionProgress.value + progressDelta

    if (newProgress >= 1) {
      completeTransition()
    } else {
      transitionProgress.value = newProgress
    }
  }

  /**
   * Get actual transition duration
   */
  function getTransitionDuration(): number {
    return transitionDuration.value
  }

  /**
   * Check if duration is within valid bounds
   */
  function isValidDuration(duration: number): boolean {
    return duration >= MIN_DURATION && duration <= MAX_DURATION
  }

  return {
    // State
    currentPage,
    isTransitioning,
    transitionProgress,
    
    // Actions
    startTransition,
    cancelTransition,
    updateTransition,
    completeTransition,
    
    // Utilities
    getTransitionUniforms,
    getTransitionDuration,
    isValidDuration,
    
    // Constants (for testing)
    MIN_DURATION,
    MAX_DURATION,
    DEFAULT_DURATION,
  }
}

// Export constants for testing
export { MIN_DURATION, MAX_DURATION, DEFAULT_DURATION }
