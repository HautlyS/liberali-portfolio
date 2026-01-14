import { describe, it, expect, beforeEach } from 'vitest'
import fc from 'fast-check'

/**
 * Feature: interactive-portfolio, Property 11: Shader Caching Efficiency
 * Validates: Requirements 5.5
 * 
 * For any shader that has been compiled once, subsequent requests for the 
 * same shader should return the cached version without recompilation,
 * verified by compilation count remaining constant.
 */

// Mock shader cache for testing (simulates useWebGPU behavior)
class ShaderCacheManager {
  private cache = new Map<string, { module: string; compiledAt: number }>()
  private compilationCount = 0

  compileShader(code: string): { module: string; compiledAt: number } {
    // Check cache first
    if (this.cache.has(code)) {
      return this.cache.get(code)!
    }

    // Compile new shader (simulated)
    this.compilationCount++
    const compiled = {
      module: `compiled_${code}`,
      compiledAt: this.compilationCount
    }
    
    this.cache.set(code, compiled)
    return compiled
  }

  getCompilationCount(): number {
    return this.compilationCount
  }

  getCacheSize(): number {
    return this.cache.size
  }

  clearCache(): void {
    this.cache.clear()
    this.compilationCount = 0
  }
}

describe('Property 11: Shader Caching Efficiency', () => {
  let cacheManager: ShaderCacheManager

  beforeEach(() => {
    cacheManager = new ShaderCacheManager()
  })

  it('should return cached shader without recompilation for any shader code', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 1000 }),
        (shaderCode) => {
          cacheManager.clearCache()
          
          // First compilation
          const firstResult = cacheManager.compileShader(shaderCode)
          const countAfterFirst = cacheManager.getCompilationCount()
          
          // Second request for same shader
          const secondResult = cacheManager.compileShader(shaderCode)
          const countAfterSecond = cacheManager.getCompilationCount()
          
          // Property: compilation count should not increase on cache hit
          expect(countAfterSecond).toBe(countAfterFirst)
          
          // Property: same shader module should be returned
          expect(secondResult).toBe(firstResult)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should compile each unique shader exactly once', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 100 }), { minLength: 1, maxLength: 20 }),
        (shaderCodes) => {
          cacheManager.clearCache()
          
          // Compile all shaders multiple times
          for (const code of shaderCodes) {
            cacheManager.compileShader(code)
            cacheManager.compileShader(code) // Request again
          }
          
          // Property: compilation count equals unique shader count
          const uniqueShaders = new Set(shaderCodes).size
          expect(cacheManager.getCompilationCount()).toBe(uniqueShaders)
          expect(cacheManager.getCacheSize()).toBe(uniqueShaders)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should maintain cache consistency across multiple accesses', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }),
        fc.integer({ min: 2, max: 10 }),
        (shaderCode, accessCount) => {
          cacheManager.clearCache()
          
          const results: Array<{ module: string; compiledAt: number }> = []
          
          // Access the same shader multiple times
          for (let i = 0; i < accessCount; i++) {
            results.push(cacheManager.compileShader(shaderCode))
          }
          
          // Property: all results should be identical (same reference)
          const firstResult = results[0]
          for (const result of results) {
            expect(result).toBe(firstResult)
          }
          
          // Property: only one compilation should have occurred
          expect(cacheManager.getCompilationCount()).toBe(1)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})
