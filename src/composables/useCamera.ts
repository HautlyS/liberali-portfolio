import { ref, computed } from 'vue'
import type { Vec3, EasingFunction } from '../types'
import { easeInExpo, lerp } from '../utils/easing'

export interface CameraState {
  position: Vec3
  target: Vec3
  fov: number
  zoom: number
}

const DEFAULT_POSITION: Vec3 = [0, 0, 5]
const DEFAULT_TARGET: Vec3 = [0, 0, 0]
const DEFAULT_FOV = 60
const DEFAULT_ZOOM = 1

/**
 * Camera system for controlling view during transitions
 */
export function useCamera() {
  const position = ref<Vec3>([...DEFAULT_POSITION])
  const target = ref<Vec3>([...DEFAULT_TARGET])
  const fov = ref(DEFAULT_FOV)
  const zoom = ref(DEFAULT_ZOOM)
  
  // Animation state
  const isAnimating = ref(false)
  const animationProgress = ref(0)
  const startState = ref<CameraState | null>(null)
  const endState = ref<CameraState | null>(null)
  const animationDuration = ref(2)
  const animationStartTime = ref(0)
  const easingFn = ref<EasingFunction>(easeInExpo)

  /**
   * Start zoom animation towards target
   */
  function zoomTo(
    targetPosition: Vec3,
    targetZoom: number,
    duration: number = 2,
    easing: EasingFunction = easeInExpo
  ): void {
    if (isAnimating.value) return

    startState.value = {
      position: [...position.value] as Vec3,
      target: [...target.value] as Vec3,
      fov: fov.value,
      zoom: zoom.value,
    }

    endState.value = {
      position: targetPosition,
      target: [...target.value] as Vec3,
      fov: fov.value,
      zoom: targetZoom,
    }

    animationDuration.value = duration
    animationStartTime.value = performance.now()
    easingFn.value = easing
    animationProgress.value = 0
    isAnimating.value = true
  }

  /**
   * Update camera animation based on transition progress
   */
  function updateWithProgress(progress: number): void {
    // Directly set zoom based on transition progress
    zoom.value = DEFAULT_ZOOM + progress * 9 // Zoom from 1x to 10x
    
    // Move camera forward during zoom
    const zOffset = progress * 4.5 // Move from z=5 to z=0.5
    position.value = [
      DEFAULT_POSITION[0],
      DEFAULT_POSITION[1],
      DEFAULT_POSITION[2] - zOffset,
    ]
  }

  /**
   * Update camera animation (called each frame)
   */
  function update(): void {
    if (!isAnimating.value || !startState.value || !endState.value) return

    const elapsed = (performance.now() - animationStartTime.value) / 1000
    const rawProgress = Math.min(1, elapsed / animationDuration.value)
    const easedProgress = easingFn.value(rawProgress)

    animationProgress.value = easedProgress

    // Interpolate position
    position.value = [
      lerp(startState.value.position[0], endState.value.position[0], rawProgress, easingFn.value),
      lerp(startState.value.position[1], endState.value.position[1], rawProgress, easingFn.value),
      lerp(startState.value.position[2], endState.value.position[2], rawProgress, easingFn.value),
    ]

    // Interpolate zoom
    zoom.value = lerp(startState.value.zoom, endState.value.zoom, rawProgress, easingFn.value)

    if (rawProgress >= 1) {
      isAnimating.value = false
    }
  }

  /**
   * Reset camera to default state
   */
  function reset(): void {
    position.value = [...DEFAULT_POSITION]
    target.value = [...DEFAULT_TARGET]
    fov.value = DEFAULT_FOV
    zoom.value = DEFAULT_ZOOM
    isAnimating.value = false
    animationProgress.value = 0
    startState.value = null
    endState.value = null
  }

  /**
   * Get current camera state
   */
  function getState(): CameraState {
    return {
      position: [...position.value] as Vec3,
      target: [...target.value] as Vec3,
      fov: fov.value,
      zoom: zoom.value,
    }
  }

  /**
   * Get zoom level for shader uniforms
   */
  const zoomLevel = computed(() => {
    // Normalize zoom to 0-1 range for shader
    return Math.min(1, (zoom.value - DEFAULT_ZOOM) / 9)
  })

  return {
    // State
    position,
    target,
    fov,
    zoom,
    zoomLevel,
    isAnimating,
    animationProgress,
    
    // Actions
    zoomTo,
    update,
    updateWithProgress,
    reset,
    getState,
    
    // Constants
    DEFAULT_POSITION,
    DEFAULT_TARGET,
    DEFAULT_FOV,
    DEFAULT_ZOOM,
  }
}
