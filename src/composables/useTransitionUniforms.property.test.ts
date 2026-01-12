import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import {
  calculateTransitionUniforms,
  getBaseUniforms,
  getFinalUniforms,
  areUniformsIncreasing,
  BASE_ROTATION_SPEED,
  BASE_DISTORTION,
  BASE_ZOOM_LEVEL,
  MAX_ROTATION_SPEED,
  MAX_DISTORTION,
  MAX_ZOOM_LEVEL,
} from './useTransitionUniforms'

/**
 * Feature: interactive-portfolio, Property 3: Transition Uniforms Increase With Progress
 * Validates: Requirements 2.4
 * 
 * For any transition progress value p where 0 < p < 1, the shader uniforms 
 * rotationSpeed and distortion should be greater than their values at progress 0,
 * following a monotonically increasing relationship.
 */

describe('Property 3: Transition Uniforms Increase With Progress', () => {
  it('should have base values at progress = 0', () => {
    const uniforms = calculateTransitionUniforms(0)
    
    expect(uniforms.progress).toBe(0)
    expect(uniforms.rotationSpeed).toBe(BASE_ROTATION_SPEED)
    expect(uniforms.distortion).toBe(BASE_DISTORTION)
    expect(uniforms.zoomLevel).toBe(BASE_ZOOM_LEVEL)
  })

  it('should have maximum values at progress = 1', () => {
    const uniforms = calculateTransitionUniforms(1)
    
    expect(uniforms.progress).toBe(1)
    expect(uniforms.rotationSpeed).toBe(MAX_ROTATION_SPEED)
    expect(uniforms.distortion).toBe(MAX_DISTORTION)
    expect(uniforms.zoomLevel).toBe(MAX_ZOOM_LEVEL)
  })

  it('should have uniforms greater than base for any progress > 0', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.001), max: Math.fround(1), noNaN: true }),
        (progress) => {
          const baseUniforms = getBaseUniforms()
          const currentUniforms = calculateTransitionUniforms(progress)
          
          // All uniforms should be >= base values
          expect(currentUniforms.rotationSpeed).toBeGreaterThanOrEqual(baseUniforms.rotationSpeed)
          expect(currentUniforms.distortion).toBeGreaterThanOrEqual(baseUniforms.distortion)
          expect(currentUniforms.zoomLevel).toBeGreaterThanOrEqual(baseUniforms.zoomLevel)
          
          // For progress > 0, uniforms should be strictly greater
          if (progress > 0) {
            expect(currentUniforms.rotationSpeed).toBeGreaterThan(baseUniforms.rotationSpeed)
            expect(currentUniforms.distortion).toBeGreaterThan(baseUniforms.distortion)
            expect(currentUniforms.zoomLevel).toBeGreaterThan(baseUniforms.zoomLevel)
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should be monotonically increasing for any two progress values', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1, noNaN: true }),
        fc.float({ min: 0, max: 1, noNaN: true }),
        (p1, p2) => {
          const uniforms1 = calculateTransitionUniforms(p1)
          const uniforms2 = calculateTransitionUniforms(p2)
          
          if (p1 < p2) {
            // If p1 < p2, then uniforms at p2 should be >= uniforms at p1
            expect(uniforms2.rotationSpeed).toBeGreaterThanOrEqual(uniforms1.rotationSpeed)
            expect(uniforms2.distortion).toBeGreaterThanOrEqual(uniforms1.distortion)
            expect(uniforms2.zoomLevel).toBeGreaterThanOrEqual(uniforms1.zoomLevel)
          } else if (p1 > p2) {
            // If p1 > p2, then uniforms at p1 should be >= uniforms at p2
            expect(uniforms1.rotationSpeed).toBeGreaterThanOrEqual(uniforms2.rotationSpeed)
            expect(uniforms1.distortion).toBeGreaterThanOrEqual(uniforms2.distortion)
            expect(uniforms1.zoomLevel).toBeGreaterThanOrEqual(uniforms2.zoomLevel)
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should correctly identify increasing uniforms', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 0.5, noNaN: true }),
        fc.float({ min: 0.5, max: 1, noNaN: true }),
        (p1, p2) => {
          const uniforms1 = calculateTransitionUniforms(p1)
          const uniforms2 = calculateTransitionUniforms(p2)
          
          // p1 < p2, so uniforms should be increasing
          expect(areUniformsIncreasing(uniforms1, uniforms2)).toBe(true)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should clamp progress values outside [0, 1]', () => {
    fc.assert(
      fc.property(
        fc.float({ min: -10, max: 10, noNaN: true }),
        (progress) => {
          const uniforms = calculateTransitionUniforms(progress)
          
          // Progress should be clamped
          expect(uniforms.progress).toBeGreaterThanOrEqual(0)
          expect(uniforms.progress).toBeLessThanOrEqual(1)
          
          // Uniforms should be within valid range
          expect(uniforms.rotationSpeed).toBeGreaterThanOrEqual(BASE_ROTATION_SPEED)
          expect(uniforms.rotationSpeed).toBeLessThanOrEqual(MAX_ROTATION_SPEED)
          expect(uniforms.distortion).toBeGreaterThanOrEqual(BASE_DISTORTION)
          expect(uniforms.distortion).toBeLessThanOrEqual(MAX_DISTORTION)
          expect(uniforms.zoomLevel).toBeGreaterThanOrEqual(BASE_ZOOM_LEVEL)
          expect(uniforms.zoomLevel).toBeLessThanOrEqual(MAX_ZOOM_LEVEL)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should have linear interpolation between base and max values', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1, noNaN: true }),
        (progress) => {
          const uniforms = calculateTransitionUniforms(progress)
          
          // Verify linear interpolation formula
          const expectedRotation = BASE_ROTATION_SPEED + progress * (MAX_ROTATION_SPEED - BASE_ROTATION_SPEED)
          const expectedDistortion = BASE_DISTORTION + progress * (MAX_DISTORTION - BASE_DISTORTION)
          const expectedZoom = BASE_ZOOM_LEVEL + progress * (MAX_ZOOM_LEVEL - BASE_ZOOM_LEVEL)
          
          expect(uniforms.rotationSpeed).toBeCloseTo(expectedRotation, 10)
          expect(uniforms.distortion).toBeCloseTo(expectedDistortion, 10)
          expect(uniforms.zoomLevel).toBeCloseTo(expectedZoom, 10)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})
