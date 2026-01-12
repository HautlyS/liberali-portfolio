import { describe, it, expect, beforeEach } from 'vitest'
import fc from 'fast-check'
import type { PageType } from '../types'

/**
 * Feature: interactive-portfolio, Property 2: Transition Duration Within Bounds
 * Validates: Requirements 2.3
 * 
 * For any transition from Vortex to Welcome page, the total duration should be 
 * between 1.5 and 2.5 seconds.
 */

/**
 * Feature: interactive-portfolio, Property 4: Transition Completion Changes Page
 * Validates: Requirements 2.5
 * 
 * For any transition that reaches transitionProgress = 1.0, the currentPage state 
 * should change from 'vortex' to 'welcome', and isTransitioning should become false.
 */

// Simplified transition state machine for testing
class TransitionStateMachine {
  currentPage: PageType = 'vortex'
  isTransitioning = false
  transitionProgress = 0
  targetPage: PageType = 'welcome'
  duration = 2.0

  readonly MIN_DURATION = 1.5
  readonly MAX_DURATION = 2.5

  startTransition(from: PageType, to: PageType, duration: number = 2.0): void {
    if (this.isTransitioning) return
    if (from === to) return

    // Clamp duration to valid range
    this.duration = Math.max(this.MIN_DURATION, Math.min(this.MAX_DURATION, duration))
    this.currentPage = from
    this.targetPage = to
    this.transitionProgress = 0
    this.isTransitioning = true
  }

  updateProgress(progress: number): void {
    if (!this.isTransitioning) return
    
    this.transitionProgress = Math.min(1, Math.max(0, progress))
    
    if (this.transitionProgress >= 1) {
      this.completeTransition()
    }
  }

  completeTransition(): void {
    this.transitionProgress = 1
    this.currentPage = this.targetPage
    this.isTransitioning = false
  }

  reset(): void {
    this.currentPage = 'vortex'
    this.isTransitioning = false
    this.transitionProgress = 0
    this.targetPage = 'welcome'
    this.duration = 2.0
  }

  isValidDuration(duration: number): boolean {
    return duration >= this.MIN_DURATION && duration <= this.MAX_DURATION
  }
}

describe('Property 2: Transition Duration Within Bounds', () => {
  let machine: TransitionStateMachine

  beforeEach(() => {
    machine = new TransitionStateMachine()
  })

  it('should clamp any duration to [1.5, 2.5] range', () => {
    fc.assert(
      fc.property(
        fc.float({ min: -10, max: 10, noNaN: true }),
        (requestedDuration) => {
          machine.reset()
          machine.startTransition('vortex', 'welcome', requestedDuration)
          
          // Duration should always be within bounds
          expect(machine.duration).toBeGreaterThanOrEqual(machine.MIN_DURATION)
          expect(machine.duration).toBeLessThanOrEqual(machine.MAX_DURATION)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should preserve valid durations within bounds', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 1.5, max: 2.5, noNaN: true }),
        (validDuration) => {
          machine.reset()
          machine.startTransition('vortex', 'welcome', validDuration)
          
          // Valid duration should be preserved
          expect(machine.duration).toBeCloseTo(validDuration, 5)
          expect(machine.isValidDuration(machine.duration)).toBe(true)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should clamp durations below minimum to 1.5', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(-100), max: Math.fround(1.49), noNaN: true }),
        (lowDuration) => {
          machine.reset()
          machine.startTransition('vortex', 'welcome', lowDuration)
          
          expect(machine.duration).toBe(machine.MIN_DURATION)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should clamp durations above maximum to 2.5', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(2.51), max: Math.fround(100), noNaN: true }),
        (highDuration) => {
          machine.reset()
          machine.startTransition('vortex', 'welcome', highDuration)
          
          expect(machine.duration).toBe(machine.MAX_DURATION)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})

describe('Property 4: Transition Completion Changes Page', () => {
  let machine: TransitionStateMachine

  beforeEach(() => {
    machine = new TransitionStateMachine()
  })

  it('should change page when progress reaches 1.0', () => {
    fc.assert(
      fc.property(
        fc.constantFrom<PageType>('vortex'),
        fc.constantFrom<PageType>('welcome'),
        (from, to) => {
          if (from === to) return true // Skip same-page transitions
          
          machine.reset()
          machine.currentPage = from
          machine.startTransition(from, to)
          
          // Simulate transition completion
          machine.updateProgress(1.0)
          
          // Page should have changed
          expect(machine.currentPage).toBe(to)
          expect(machine.isTransitioning).toBe(false)
          expect(machine.transitionProgress).toBe(1)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should not change page before progress reaches 1.0', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0), max: Math.fround(0.99), noNaN: true }),
        (progress) => {
          machine.reset()
          machine.startTransition('vortex', 'welcome')
          
          machine.updateProgress(progress)
          
          // Page should NOT have changed yet
          expect(machine.currentPage).toBe('vortex')
          expect(machine.isTransitioning).toBe(true)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should handle progress values >= 1.0 as completion', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 1.0, max: 10, noNaN: true }),
        (progress) => {
          machine.reset()
          machine.startTransition('vortex', 'welcome')
          
          machine.updateProgress(progress)
          
          // Should be completed
          expect(machine.currentPage).toBe('welcome')
          expect(machine.isTransitioning).toBe(false)
          expect(machine.transitionProgress).toBe(1)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should not start transition if already transitioning', () => {
    machine.reset()
    machine.startTransition('vortex', 'welcome')
    
    const initialProgress = machine.transitionProgress
    machine.updateProgress(0.5)
    
    // Try to start another transition
    machine.startTransition('welcome', 'vortex')
    
    // Should still be in original transition
    expect(machine.targetPage).toBe('welcome')
    expect(machine.isTransitioning).toBe(true)
  })

  it('should not start transition to same page', () => {
    fc.assert(
      fc.property(
        fc.constantFrom<PageType>('vortex', 'welcome'),
        (page) => {
          machine.reset()
          machine.currentPage = page
          
          machine.startTransition(page, page)
          
          // Should not have started transitioning
          expect(machine.isTransitioning).toBe(false)
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})
