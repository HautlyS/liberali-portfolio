import { ref, readonly } from 'vue'

const animationsEnabled = ref(true)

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

  return {
    animationsEnabled: readonly(animationsEnabled),
    toggleAnimations,
    setAnimations
  }
}
