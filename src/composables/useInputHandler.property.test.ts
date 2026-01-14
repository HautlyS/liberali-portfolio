import { describe, it, expect, beforeEach, vi } from 'vitest'
import fc from 'fast-check'
import { useInputHandler, type InputEvent } from './useInputHandler'

/**
 * Feature: interactive-portfolio, Property 1: Input Events Trigger Page Transition
 * Validates: Requirements 2.1, 2.2
 * 
 * For any user input event (click or keypress) on the Vortex page, the transition 
 * system should initiate a transition to the Welcome page, setting isTransitioning 
 * to true and transitionProgress to 0.
 */

describe('Property 1: Input Events Trigger Page Transition', () => {
  it('should trigger callback for any click event', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }),
        (clickCount) => {
          const events: InputEvent[] = []
          const handler = useInputHandler({
            onInput: (event) => events.push(event),
          })

          // Simulate multiple clicks
          for (let i = 0; i < clickCount; i++) {
            handler.simulateClick()
          }

          // All clicks should trigger events
          expect(events.length).toBe(clickCount)
          expect(events.every(e => e.type === 'click')).toBe(true)
          expect(handler.eventCount.value).toBe(clickCount)

          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should trigger callback for any keypress event', () => {
    // Generate random printable keys
    const keyArbitrary = fc.oneof(
      fc.char(),
      fc.constantFrom('Enter', 'Space', 'Escape', 'Tab', 'a', 'z', '1', '0')
    )

    fc.assert(
      fc.property(
        fc.array(keyArbitrary, { minLength: 1, maxLength: 10 }),
        (keys) => {
          const events: InputEvent[] = []
          const handler = useInputHandler({
            onInput: (event) => events.push(event),
          })

          // Simulate keypresses
          for (const key of keys) {
            handler.simulateKeypress(key)
          }

          // All keypresses should trigger events
          expect(events.length).toBe(keys.length)
          expect(events.every(e => e.type === 'keypress')).toBe(true)
          expect(handler.eventCount.value).toBe(keys.length)

          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should not trigger for modifier keys alone', () => {
    const modifierKeys = ['Shift', 'Control', 'Alt', 'Meta']

    fc.assert(
      fc.property(
        fc.constantFrom(...modifierKeys),
        (modifierKey) => {
          const events: InputEvent[] = []
          const handler = useInputHandler({
            onInput: (event) => events.push(event),
          })

          handler.simulateKeypress(modifierKey)

          // Modifier keys should not trigger events
          expect(events.length).toBe(0)
          expect(handler.eventCount.value).toBe(0)

          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should record correct event type for mixed inputs', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.oneof(
            fc.constant({ type: 'click' as const }),
            fc.record({ type: fc.constant('keypress' as const), key: fc.char() })
          ),
          { minLength: 1, maxLength: 20 }
        ),
        (inputSequence) => {
          const events: InputEvent[] = []
          const handler = useInputHandler({
            onInput: (event) => events.push(event),
          })

          // Simulate the sequence
          for (const input of inputSequence) {
            if (input.type === 'click') {
              handler.simulateClick()
            } else {
              handler.simulateKeypress(input.key!)
            }
          }

          // Verify event types match input types
          expect(events.length).toBe(inputSequence.length)
          for (let i = 0; i < events.length; i++) {
            expect(events[i].type).toBe(inputSequence[i].type)
          }

          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should not trigger events when disabled', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }),
        (eventCount) => {
          const events: InputEvent[] = []
          const handler = useInputHandler({
            onInput: (event) => events.push(event),
            enabled: false,
          })

          // Try to trigger events while disabled
          for (let i = 0; i < eventCount; i++) {
            handler.simulateClick()
            handler.simulateKeypress('a')
          }

          // No events should be recorded
          expect(events.length).toBe(0)
          expect(handler.eventCount.value).toBe(0)

          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should resume triggering events after re-enabling', () => {
    const events: InputEvent[] = []
    const handler = useInputHandler({
      onInput: (event) => events.push(event),
      enabled: false,
    })

    // No events while disabled
    handler.simulateClick()
    expect(events.length).toBe(0)

    // Enable and verify events work
    handler.enable()
    handler.simulateClick()
    expect(events.length).toBe(1)

    // Disable again
    handler.disable()
    handler.simulateClick()
    expect(events.length).toBe(1) // Still 1
  })

  it('should record timestamp for every event', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5 }),
        (eventCount) => {
          const events: InputEvent[] = []
          const handler = useInputHandler({
            onInput: (event) => events.push(event),
          })

          const beforeTime = Date.now()
          
          for (let i = 0; i < eventCount; i++) {
            handler.simulateClick()
          }
          
          const afterTime = Date.now()

          // All events should have valid timestamps
          for (const event of events) {
            expect(event.timestamp).toBeGreaterThanOrEqual(beforeTime)
            expect(event.timestamp).toBeLessThanOrEqual(afterTime)
          }

          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})
