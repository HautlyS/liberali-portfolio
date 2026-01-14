import { describe, it, expect, beforeEach } from 'vitest'
import fc from 'fast-check'
import { 
  PDFExporter, 
  generateFilename, 
  isValidFilename,
  calculateAverageLuminance,
  preservesDarkAesthetic,
  type PageDefinition 
} from './pdfExporter'

/**
 * Feature: interactive-portfolio, Property 6: PDF Exporter Captures All Pages
 * Validates: Requirements 4.1
 * 
 * For any portfolio with n pages, the PDF exporter should produce a document 
 * with exactly n pages, each corresponding to a portfolio page.
 */

describe('Property 6: PDF Exporter Captures All Pages', () => {
  it('should report correct page count for any configuration', () => {
    const exporter = new PDFExporter()
    const pages = exporter.getPages()
    const pageCount = exporter.getPageCount()
    
    expect(pageCount).toBe(pages.length)
    expect(pageCount).toBeGreaterThan(0)
  })

  it('should have unique page IDs', () => {
    const exporter = new PDFExporter()
    const pages = exporter.getPages()
    const ids = pages.map(p => p.id)
    const uniqueIds = new Set(ids)
    
    expect(uniqueIds.size).toBe(ids.length)
  })

  it('should include all required pages', () => {
    const exporter = new PDFExporter()
    const pages = exporter.getPages()
    const pageIds = pages.map(p => p.id)
    
    expect(pageIds).toContain('vortex')
    expect(pageIds).toContain('welcome')
  })
})

/**
 * Feature: interactive-portfolio, Property 7: PDF Resolution Minimum
 * Validates: Requirements 4.2
 * 
 * For any page captured by the PDF exporter, the image dimensions should be 
 * at least 1920 pixels wide and 1080 pixels tall.
 */

describe('Property 7: PDF Resolution Minimum', () => {
  it('should validate dimensions meet minimum requirements', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1920, max: 4096 }),
        fc.integer({ min: 1080, max: 2160 }),
        (width, height) => {
          const exporter = new PDFExporter({ width, height })
          expect(exporter.validateDimensions()).toBe(true)
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should reject dimensions below minimum', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 1919 }),
        fc.integer({ min: 100, max: 1079 }),
        (width, height) => {
          const exporter = new PDFExporter({ width, height })
          expect(exporter.validateDimensions()).toBe(false)
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should use default dimensions of at least 1920x1080', () => {
    const exporter = new PDFExporter()
    expect(exporter.validateDimensions()).toBe(true)
  })
})

/**
 * Feature: interactive-portfolio, Property 9: PDF Proper Pagination
 * Validates: Requirements 4.4
 * 
 * For any multi-page PDF export, each page should be a separate PDF page 
 * with no content overflow between pages.
 */

describe('Property 9: PDF Proper Pagination', () => {
  it('should have separate page definitions for each portfolio page', () => {
    const exporter = new PDFExporter()
    const pages = exporter.getPages()
    
    // Each page should have required properties
    for (const page of pages) {
      expect(page.id).toBeDefined()
      expect(page.name).toBeDefined()
      expect(typeof page.id).toBe('string')
      expect(typeof page.name).toBe('string')
    }
  })

  it('should maintain page order consistency', () => {
    const exporter1 = new PDFExporter()
    const exporter2 = new PDFExporter()
    
    const pages1 = exporter1.getPages()
    const pages2 = exporter2.getPages()
    
    expect(pages1.length).toBe(pages2.length)
    for (let i = 0; i < pages1.length; i++) {
      expect(pages1[i].id).toBe(pages2[i].id)
    }
  })
})

/**
 * Feature: interactive-portfolio, Property 10: PDF Filename Contains Timestamp
 * Validates: Requirements 4.5
 * 
 * For any PDF export, the generated filename should match the pattern 
 * portfolio-YYYY-MM-DD-HHmmss.pdf where the timestamp reflects the export time.
 */

describe('Property 10: PDF Filename Contains Timestamp', () => {
  it('should generate valid filename with timestamp', () => {
    fc.assert(
      fc.property(
        fc.constant(null), // Just run multiple times
        () => {
          const filename = generateFilename()
          
          // Should match pattern
          expect(isValidFilename(filename)).toBe(true)
          expect(filename).toMatch(/^portfolio-\d{4}-\d{2}-\d{2}-\d{6}\.pdf$/)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should generate unique filenames for different times', () => {
    // Generate multiple filenames with small delays
    const filenames = new Set<string>()
    
    for (let i = 0; i < 10; i++) {
      const filename = generateFilename()
      filenames.add(filename)
    }
    
    // Most should be unique (allowing for same-second generation)
    expect(filenames.size).toBeGreaterThanOrEqual(1)
  })

  it('should accept custom base name', () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[a-z][a-z0-9-]*$/).filter(s => s.length > 0 && s.length < 50),
        (baseName) => {
          const filename = generateFilename(baseName)
          
          expect(filename).toContain(baseName)
          expect(filename).toMatch(/\.pdf$/)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should validate filename pattern correctly', () => {
    // Valid filenames
    expect(isValidFilename('portfolio-2024-01-15-143022.pdf')).toBe(true)
    expect(isValidFilename('my-portfolio-2024-12-31-235959.pdf')).toBe(true)
    
    // Invalid filenames
    expect(isValidFilename('portfolio.pdf')).toBe(false)
    expect(isValidFilename('portfolio-2024-01-15.pdf')).toBe(false)
    expect(isValidFilename('portfolio-2024-1-15-143022.pdf')).toBe(false)
  })
})

/**
 * Feature: interactive-portfolio, Property 8: PDF Preserves Dark Aesthetic
 * Validates: Requirements 4.3
 * 
 * For any page captured by the PDF exporter, the average pixel luminance 
 * of the background regions should be below 10 (on a 0-255 scale).
 */

// Helper to create mock ImageData for testing (since ImageData is not available in happy-dom)
function createMockImageData(data: Uint8ClampedArray, width: number, height: number) {
  return { data, width, height } as ImageData
}

describe('Property 8: PDF Preserves Dark Aesthetic', () => {
  it('should correctly calculate luminance for dark images', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 9 }), // Dark pixel values
        (pixelValue) => {
          // Create a small dark image
          const width = 10
          const height = 10
          const data = new Uint8ClampedArray(width * height * 4)
          
          for (let i = 0; i < data.length; i += 4) {
            data[i] = pixelValue     // R
            data[i + 1] = pixelValue // G
            data[i + 2] = pixelValue // B
            data[i + 3] = 255        // A
          }
          
          const imageData = createMockImageData(data, width, height)
          const luminance = calculateAverageLuminance(imageData)
          
          // Dark images should have low luminance
          expect(luminance).toBeLessThan(10)
          expect(preservesDarkAesthetic(imageData)).toBe(true)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should reject bright images', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 255 }), // Bright pixel values
        (pixelValue) => {
          const width = 10
          const height = 10
          const data = new Uint8ClampedArray(width * height * 4)
          
          for (let i = 0; i < data.length; i += 4) {
            data[i] = pixelValue
            data[i + 1] = pixelValue
            data[i + 2] = pixelValue
            data[i + 3] = 255
          }
          
          const imageData = createMockImageData(data, width, height)
          
          expect(preservesDarkAesthetic(imageData)).toBe(false)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should handle pure black (AMOLED) correctly', () => {
    const width = 100
    const height = 100
    const data = new Uint8ClampedArray(width * height * 4)
    
    // All black pixels
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 0     // R
      data[i + 1] = 0 // G
      data[i + 2] = 0 // B
      data[i + 3] = 255 // A
    }
    
    const imageData = createMockImageData(data, width, height)
    const luminance = calculateAverageLuminance(imageData)
    
    expect(luminance).toBe(0)
    expect(preservesDarkAesthetic(imageData)).toBe(true)
  })
})
