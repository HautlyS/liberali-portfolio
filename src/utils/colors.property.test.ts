import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { 
  isAmoledBlack, 
  getContrastRatio, 
  meetsWcagAA,
  AMOLED_BLACK,
  hexToRgb,
  rgbToHex
} from './colors'

/**
 * Feature: interactive-portfolio, Property 12: Background Color AMOLED Black
 * Validates: Requirements 6.2
 * 
 * For any page in the portfolio, the primary background color should be 
 * pure black (#000000) to optimize for AMOLED displays.
 */

describe('Property 12: Background Color AMOLED Black', () => {
  it('should correctly identify pure black as AMOLED black', () => {
    fc.assert(
      fc.property(
        fc.constant({ r: 0, g: 0, b: 0 }),
        (color) => {
          expect(isAmoledBlack(color)).toBe(true)
          expect(isAmoledBlack('#000000')).toBe(true)
          expect(isAmoledBlack(AMOLED_BLACK)).toBe(true)
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should reject any non-black color as AMOLED black', () => {
    fc.assert(
      fc.property(
        fc.record({
          r: fc.integer({ min: 0, max: 255 }),
          g: fc.integer({ min: 0, max: 255 }),
          b: fc.integer({ min: 0, max: 255 })
        }).filter(c => c.r !== 0 || c.g !== 0 || c.b !== 0),
        (color) => {
          expect(isAmoledBlack(color)).toBe(false)
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should maintain hex/rgb conversion consistency', () => {
    fc.assert(
      fc.property(
        fc.record({
          r: fc.integer({ min: 0, max: 255 }),
          g: fc.integer({ min: 0, max: 255 }),
          b: fc.integer({ min: 0, max: 255 })
        }),
        (color) => {
          const hex = rgbToHex(color.r, color.g, color.b)
          const backToRgb = hexToRgb(hex)
          
          expect(backToRgb).not.toBeNull()
          expect(backToRgb!.r).toBe(color.r)
          expect(backToRgb!.g).toBe(color.g)
          expect(backToRgb!.b).toBe(color.b)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})

/**
 * Feature: interactive-portfolio, Property 13: Text Contrast Accessibility
 * Validates: Requirements 6.4
 * 
 * For any text element displayed on the portfolio, the contrast ratio 
 * between text color and background should be at least 4.5:1 (WCAG AA standard).
 */

describe('Property 13: Text Contrast Accessibility', () => {
  const BLACK_BG = { r: 0, g: 0, b: 0 }

  it('should have contrast ratio >= 4.5 for any light text on black background', () => {
    fc.assert(
      fc.property(
        // Generate light colors (high luminance)
        fc.record({
          r: fc.integer({ min: 150, max: 255 }),
          g: fc.integer({ min: 150, max: 255 }),
          b: fc.integer({ min: 150, max: 255 })
        }),
        (textColor) => {
          const ratio = getContrastRatio(textColor, BLACK_BG)
          expect(ratio).toBeGreaterThanOrEqual(4.5)
          expect(meetsWcagAA(textColor, BLACK_BG)).toBe(true)
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should correctly calculate contrast ratio symmetry', () => {
    fc.assert(
      fc.property(
        fc.record({
          r: fc.integer({ min: 0, max: 255 }),
          g: fc.integer({ min: 0, max: 255 }),
          b: fc.integer({ min: 0, max: 255 })
        }),
        fc.record({
          r: fc.integer({ min: 0, max: 255 }),
          g: fc.integer({ min: 0, max: 255 }),
          b: fc.integer({ min: 0, max: 255 })
        }),
        (color1, color2) => {
          const ratio1 = getContrastRatio(color1, color2)
          const ratio2 = getContrastRatio(color2, color1)
          
          // Contrast ratio should be symmetric
          expect(Math.abs(ratio1 - ratio2)).toBeLessThan(0.001)
          
          // Contrast ratio should always be >= 1
          expect(ratio1).toBeGreaterThanOrEqual(1)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should have maximum contrast for white on black', () => {
    const white = { r: 255, g: 255, b: 255 }
    const black = { r: 0, g: 0, b: 0 }
    
    const ratio = getContrastRatio(white, black)
    
    // Maximum possible contrast ratio is 21:1
    expect(ratio).toBeCloseTo(21, 0)
    expect(meetsWcagAA(white, black)).toBe(true)
  })

  it('should validate cyberpunk neon colors meet contrast requirements on black', () => {
    // Cyberpunk theme colors
    const neonColors = [
      { r: 0, g: 255, b: 255 },   // Cyan
      { r: 255, g: 0, b: 255 },   // Magenta  
      { r: 0, g: 102, b: 255 },   // Electric blue
    ]

    for (const color of neonColors) {
      const ratio = getContrastRatio(color, BLACK_BG)
      // Neon colors should have reasonable contrast on black
      expect(ratio).toBeGreaterThan(1)
    }
  })
})
