import type { EasingFunction } from '../types'

/**
 * Easing functions for smooth animations
 * All functions satisfy: f(0) = 0, f(1) = 1, and f(t) ∈ [0, 1] for t ∈ [0, 1]
 */

/**
 * Linear easing - no acceleration
 */
export const linear: EasingFunction = (t: number): number => {
  return clamp01(t)
}

/**
 * Ease in cubic - slow start, fast end
 */
export const easeInCubic: EasingFunction = (t: number): number => {
  t = clamp01(t)
  return t * t * t
}

/**
 * Ease out cubic - fast start, slow end
 */
export const easeOutCubic: EasingFunction = (t: number): number => {
  t = clamp01(t)
  return 1 - Math.pow(1 - t, 3)
}

/**
 * Ease in-out cubic - slow start and end, fast middle
 */
export const easeInOutCubic: EasingFunction = (t: number): number => {
  t = clamp01(t)
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/**
 * Ease in exponential - very slow start, very fast end
 */
export const easeInExpo: EasingFunction = (t: number): number => {
  t = clamp01(t)
  return t === 0 ? 0 : Math.pow(2, 10 * t - 10)
}

/**
 * Ease out exponential - very fast start, very slow end
 */
export const easeOutExpo: EasingFunction = (t: number): number => {
  t = clamp01(t)
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

/**
 * Ease in-out exponential - dramatic acceleration and deceleration
 */
export const easeInOutExpo: EasingFunction = (t: number): number => {
  t = clamp01(t)
  if (t === 0) return 0
  if (t === 1) return 1
  return t < 0.5
    ? Math.pow(2, 20 * t - 10) / 2
    : (2 - Math.pow(2, -20 * t + 10)) / 2
}

/**
 * Ease in quad - gentle acceleration
 */
export const easeInQuad: EasingFunction = (t: number): number => {
  t = clamp01(t)
  return t * t
}

/**
 * Ease out quad - gentle deceleration
 */
export const easeOutQuad: EasingFunction = (t: number): number => {
  t = clamp01(t)
  return 1 - (1 - t) * (1 - t)
}

/**
 * Ease in-out quad - gentle acceleration and deceleration
 */
export const easeInOutQuad: EasingFunction = (t: number): number => {
  t = clamp01(t)
  return t < 0.5
    ? 2 * t * t
    : 1 - Math.pow(-2 * t + 2, 2) / 2
}

/**
 * Ease in back - slight overshoot at start
 */
export const easeInBack: EasingFunction = (t: number): number => {
  t = clamp01(t)
  const c1 = 1.70158
  const c3 = c1 + 1
  return c3 * t * t * t - c1 * t * t
}

/**
 * Ease out back - slight overshoot at end
 */
export const easeOutBack: EasingFunction = (t: number): number => {
  t = clamp01(t)
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

/**
 * Clamp value to [0, 1] range
 */
export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

/**
 * Interpolate between two values using an easing function
 */
export function lerp(start: number, end: number, t: number, easing: EasingFunction = linear): number {
  const easedT = easing(t)
  return start + (end - start) * easedT
}

/**
 * Get all available easing functions
 */
export const easingFunctions: Record<string, EasingFunction> = {
  linear,
  easeInCubic,
  easeOutCubic,
  easeInOutCubic,
  easeInExpo,
  easeOutExpo,
  easeInOutExpo,
  easeInQuad,
  easeOutQuad,
  easeInOutQuad,
  easeInBack,
  easeOutBack,
}
