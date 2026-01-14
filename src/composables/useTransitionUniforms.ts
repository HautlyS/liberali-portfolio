import type { TransitionUniforms } from '../types'

// Base values for uniforms at progress = 0
const BASE_ROTATION_SPEED = 1.0
const BASE_DISTORTION = 0.1
const BASE_ZOOM_LEVEL = 0

// Maximum values at progress = 1
const MAX_ROTATION_SPEED = 4.0
const MAX_DISTORTION = 0.6
const MAX_ZOOM_LEVEL = 1.0

/**
 * Calculate transition uniforms based on progress
 * Uniforms increase monotonically with progress
 */
export function calculateTransitionUniforms(progress: number): TransitionUniforms {
  // Clamp progress to [0, 1]
  const p = Math.max(0, Math.min(1, progress))
  
  return {
    progress: p,
    zoomLevel: BASE_ZOOM_LEVEL + p * (MAX_ZOOM_LEVEL - BASE_ZOOM_LEVEL),
    rotationSpeed: BASE_ROTATION_SPEED + p * (MAX_ROTATION_SPEED - BASE_ROTATION_SPEED),
    distortion: BASE_DISTORTION + p * (MAX_DISTORTION - BASE_DISTORTION),
  }
}

/**
 * Get uniforms at progress = 0 (base state)
 */
export function getBaseUniforms(): TransitionUniforms {
  return calculateTransitionUniforms(0)
}

/**
 * Get uniforms at progress = 1 (final state)
 */
export function getFinalUniforms(): TransitionUniforms {
  return calculateTransitionUniforms(1)
}

/**
 * Check if uniforms are monotonically increasing with progress
 */
export function areUniformsIncreasing(
  uniforms1: TransitionUniforms,
  uniforms2: TransitionUniforms
): boolean {
  if (uniforms1.progress >= uniforms2.progress) return true // Not comparable
  
  return (
    uniforms2.rotationSpeed >= uniforms1.rotationSpeed &&
    uniforms2.distortion >= uniforms1.distortion &&
    uniforms2.zoomLevel >= uniforms1.zoomLevel
  )
}

// Export constants for testing
export {
  BASE_ROTATION_SPEED,
  BASE_DISTORTION,
  BASE_ZOOM_LEVEL,
  MAX_ROTATION_SPEED,
  MAX_DISTORTION,
  MAX_ZOOM_LEVEL,
}
