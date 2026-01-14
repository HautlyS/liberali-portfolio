import { onMounted, onUnmounted, ref } from 'vue'

export interface InputEvent {
  type: 'click' | 'keypress'
  timestamp: number
  key?: string
}

export interface InputHandlerOptions {
  onInput: (event: InputEvent) => void
  enabled?: boolean
}

/**
 * Composable for handling user input events (click and keypress)
 * Used to trigger page transitions
 */
export function useInputHandler(options: InputHandlerOptions) {
  const lastEvent = ref<InputEvent | null>(null)
  const eventCount = ref(0)
  const enabled = ref(options.enabled ?? true)

  function handleClick(_event: MouseEvent): void {
    if (!enabled.value) return
    
    const inputEvent: InputEvent = {
      type: 'click',
      timestamp: Date.now(),
    }
    
    lastEvent.value = inputEvent
    eventCount.value++
    options.onInput(inputEvent)
  }

  function handleKeypress(event: KeyboardEvent): void {
    if (!enabled.value) return
    
    // Ignore modifier keys alone
    if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) {
      return
    }
    
    const inputEvent: InputEvent = {
      type: 'keypress',
      timestamp: Date.now(),
      key: event.key,
    }
    
    lastEvent.value = inputEvent
    eventCount.value++
    options.onInput(inputEvent)
  }

  function enable(): void {
    enabled.value = true
  }

  function disable(): void {
    enabled.value = false
  }

  function reset(): void {
    lastEvent.value = null
    eventCount.value = 0
  }

  // For testing - simulate events
  function simulateClick(): void {
    handleClick(new MouseEvent('click'))
  }

  function simulateKeypress(key: string): void {
    handleKeypress(new KeyboardEvent('keydown', { key }))
  }

  return {
    lastEvent,
    eventCount,
    enabled,
    handleClick,
    handleKeypress,
    enable,
    disable,
    reset,
    simulateClick,
    simulateKeypress,
  }
}

/**
 * Create a global input handler that attaches to window
 */
export function useGlobalInputHandler(onInput: (event: InputEvent) => void) {
  const handler = useInputHandler({ onInput })

  onMounted(() => {
    window.addEventListener('click', handler.handleClick)
    window.addEventListener('keydown', handler.handleKeypress)
  })

  onUnmounted(() => {
    window.removeEventListener('click', handler.handleClick)
    window.removeEventListener('keydown', handler.handleKeypress)
  })

  return handler
}
