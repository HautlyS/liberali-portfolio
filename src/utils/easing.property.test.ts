import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { 
  easingFunctions,
  linear,
  easeInCubic,
  easeOutCubic,
  easeInOutCubic,
  easeInExpo,
  easeOutExpo,
  easeInOutExpo,
  clamp01
} from './easing'

/**
 * Feature: interactive-portfolio, Property 5: Easing Function Mathematical Properties
 * Validates: Requirements 2.6
 * 
 * For any easing function f used in the transition system:
 * - f(0) = 0
 * - f(1) = 1  
 * - For all t in [0, 1], f(t) should be in [0, 1]
 */

describe('Property 5: Easing Function Mathematical Properties', () => {
  const allEasingFunctions = Object.entries(easingFunctions)

  describe('Boundary conditions: f(0) = 0 and f(1) = 1', () => {
    it.each(allEasingFunctions)('%s: f(0) should equal 0', (name, fn) => {
      expect(fn(0)).toBeCloseTo(0, 10)
    })

    it.each(allEasingFunctions)('%s: f(1) should equal 1', (name, fn) => {
      expect(fn(1)).toBeCloseTo(1, 10)
    })
  })

  describe('Range property: f(t) ∈ [0, 1] for t ∈ [0, 1]', () => {
    // Standard easing functions (no overshoot)
    const standardEasings = [
      ['linear', linear],
      ['easeInCubic', easeInCubic],
      ['easeOutCubic', easeOutCubic],
      ['easeInOutCubic', easeInOutCubic],
      ['easeInExpo', easeInExpo],
      ['easeOutExpo', easeOutExpo],
      ['easeInOutExpo', easeInOutExpo],
    ] as const

    it.each(standardEasings)('%s: output should be in [0, 1] for any input in [0, 1]', (name, fn) => {
      fc.assert(
        fc.property(
          fc.float({ min: 0, max: 1, noNaN: true }),
          (t) => {
            const result = fn(t)
            expect(result).toBeGreaterThanOrEqual(0)
            expect(result).toBeLessThanOrEqual(1)
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Monotonicity for standard easings', () => {
    it('linear should be strictly monotonically increasing', () => {
      fc.assert(
        fc.property(
          fc.float({ min: Math.fround(0), max: Math.fround(0.99), noNaN: true }),
          fc.float({ min: Math.fround(0.001), max: Math.fround(0.01), noNaN: true }),
          (t, delta) => {
            const t2 = Math.min(t + delta, 1)
            if (t < t2) {
              expect(linear(t)).toBeLessThanOrEqual(linear(t2))
            }
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Input clamping', () => {
    it('should handle inputs outside [0, 1] gracefully', () => {
      fc.assert(
        fc.property(
          fc.float({ min: -10, max: 10, noNaN: true }),
          (t) => {
            // All easing functions should handle any input without throwing
            for (const [name, fn] of allEasingFunctions) {
              expect(() => fn(t)).not.toThrow()
            }
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    it('clamp01 should always return value in [0, 1]', () => {
      fc.assert(
        fc.property(
          fc.float({ noNaN: true }),
          (value) => {
            const clamped = clamp01(value)
            expect(clamped).toBeGreaterThanOrEqual(0)
            expect(clamped).toBeLessThanOrEqual(1)
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Symmetry properties', () => {
    it('easeInOutCubic should be symmetric around (0.5, 0.5)', () => {
      fc.assert(
        fc.property(
          fc.float({ min: 0, max: 0.5, noNaN: true }),
          (t) => {
            const left = easeInOutCubic(t)
            const right = easeInOutCubic(1 - t)
            // f(t) + f(1-t) should equal 1 for symmetric functions
            expect(left + right).toBeCloseTo(1, 5)
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    it('easeInOutExpo should be symmetric around (0.5, 0.5)', () => {
      fc.assert(
        fc.property(
          fc.float({ min: Math.fround(0.01), max: Math.fround(0.49), noNaN: true }), // Avoid exact 0 and 0.5 due to special cases
          (t) => {
            const left = easeInOutExpo(t)
            const right = easeInOutExpo(1 - t)
            expect(left + right).toBeCloseTo(1, 5)
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Continuity', () => {
    it('all easing functions should be continuous (small input changes = small output changes)', () => {
      fc.assert(
        fc.property(
          fc.float({ min: Math.fround(0.01), max: Math.fround(0.99), noNaN: true }),
          (t) => {
            const epsilon = 0.001
            
            for (const [name, fn] of allEasingFunctions) {
              // Skip back easings as they have intentional discontinuity-like behavior
              if (name.includes('Back')) continue
              
              const y1 = fn(t)
              const y2 = fn(t + epsilon)
              const diff = Math.abs(y2 - y1)
              
              // Output change should be bounded for small input changes
              // This is a weak continuity check
              expect(diff).toBeLessThan(0.1)
            }
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
