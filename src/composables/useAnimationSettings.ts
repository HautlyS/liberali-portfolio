import { ref, readonly, computed } from 'vue'

const animationsEnabled = ref(true)
const isMobile = ref(false)
const isLowPerformance = ref(false)
const prefersReducedMotion = ref(false)
const forceDesktopMode = ref(false)

// Actual device detection (doesn't change)
const isActuallyMobile = ref(false)

// Detect mobile and low performance devices
function detectDevice() {
  // Check system preference for reduced motion
  prefersReducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  
  // Listen for changes in system preference
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
    prefersReducedMotion.value = e.matches
    if (e.matches) {
      animationsEnabled.value = false
      document.documentElement.classList.add('animations-disabled')
    }
  })
  
  // Check if mobile
  const userAgent = navigator.userAgent.toLowerCase()
  const mobileKeywords = ['android', 'webos', 'iphone', 'ipad', 'ipod', 'blackberry', 'windows phone']
  const detectedMobile = mobileKeywords.some(keyword => userAgent.includes(keyword)) || 
    ('ontouchstart' in window && window.innerWidth < 1024)
  
  isActuallyMobile.value = detectedMobile
  isMobile.value = detectedMobile && !forceDesktopMode.value
  
  // Check for low performance indicators
  const hardwareConcurrency = navigator.hardwareConcurrency || 2
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4
  
  isLowPerformance.value = isMobile.value || hardwareConcurrency <= 4 || deviceMemory < 4
  
  // Add classes for CSS
  if (isMobile.value) {
    document.documentElement.classList.add('is-mobile')
  }
  if (isLowPerformance.value) {
    document.documentElement.classList.add('is-low-performance')
  }
  
  // Respect system preference
  if (prefersReducedMotion.value) {
    animationsEnabled.value = false
    document.documentElement.classList.add('animations-disabled')
  }
}

// Initialize detection
if (typeof window !== 'undefined') {
  detectDevice()
}

export function useAnimationSettings() {
  const toggleAnimations = () => {
    animationsEnabled.value = !animationsEnabled.value
    
    // Apply/remove global CSS class for CSS animations
    if (animationsEnabled.value) {
      document.documentElement.classList.remove('animations-disabled')
    } else {
      document.documentElement.classList.add('animations-disabled')
    }
  }

  const setAnimations = (enabled: boolean) => {
    animationsEnabled.value = enabled
    if (enabled) {
      document.documentElement.classList.remove('animations-disabled')
    } else {
      document.documentElement.classList.add('animations-disabled')
    }
  }

  // Force desktop mode on mobile device
  const enableDesktopMode = () => {
    forceDesktopMode.value = true
    isMobile.value = false
    isLowPerformance.value = false
    document.documentElement.classList.remove('is-mobile')
    document.documentElement.classList.remove('is-low-performance')
  }

  // Computed values for performance-aware rendering
  const particleCount = computed(() => {
    if (!animationsEnabled.value) return 20
    if (isMobile.value) return 30
    if (isLowPerformance.value) return 80
    return 200
  })

  const shouldReduceMotion = computed(() => {
    return !animationsEnabled.value || prefersReducedMotion.value
  })
  
  // Frame rate limiter for mobile
  const targetFPS = computed(() => {
    if (!animationsEnabled.value) return 10
    if (isMobile.value) return 24
    if (isLowPerformance.value) return 30
    return 60
  })
  
  const frameInterval = computed(() => 1000 / targetFPS.value)

  return {
    animationsEnabled: readonly(animationsEnabled),
    isMobile: readonly(isMobile),
    isActuallyMobile: readonly(isActuallyMobile),
    isLowPerformance: readonly(isLowPerformance),
    prefersReducedMotion: readonly(prefersReducedMotion),
    forceDesktopMode: readonly(forceDesktopMode),
    particleCount,
    shouldReduceMotion,
    targetFPS,
    frameInterval,
    toggleAnimations,
    setAnimations,
    enableDesktopMode
  }
}
