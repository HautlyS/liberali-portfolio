<script setup lang="ts">
import { onMounted, onBeforeUnmount, useTemplateRef, computed } from 'vue'
import { useAnimationSettings } from '../composables/useAnimationSettings'

interface Props {
  fontSize?: number
  speed?: number
  opacity?: number
}

const props = withDefaults(defineProps<Props>(), {
  fontSize: 20,
  speed: 1,
  opacity: 1
})

const { animationsEnabled, isMobile, isLowPerformance } = useAnimationSettings()

// Reduce density on mobile/low performance devices - more aggressive
const columnSkipFactor = computed(() => {
  if (!animationsEnabled.value) return 3 // Skip 2/3 of columns when disabled (was 6, too aggressive)
  if (isMobile.value) return 4 // Skip 3/4 of columns on mobile
  if (isLowPerformance.value) return 3 // Skip 2/3
  return 1 // No skip
})

// Slower update rate on mobile
const effectiveSpeed = computed(() => {
  if (!animationsEnabled.value) return props.speed * 0.4 // Slower but still visible (was 0.2)
  if (isMobile.value) return props.speed * 0.5
  return props.speed
})

// Larger font on mobile = fewer columns
const effectiveFontSize = computed(() => {
  if (isMobile.value) return props.fontSize * 1.5
  return props.fontSize
})

const canvasRef = useTemplateRef<HTMLCanvasElement>('canvasRef')
let animationId: number | null = null
let ctx: CanvasRenderingContext2D | null = null
let width = 0
let height = 0
let drops: number[] = []
let grid: string[][] = []
let lastTime = 0

// Smooth transition controls
let currentDensity = 1.0
let currentBrightness = 1.0
const MIN_DENSITY = 0.6
const MIN_BRIGHTNESS = 0.75 // Keep rain visible when reduced
const LERP_SPEED = 2.0 // Faster transition

const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789'

function randomChar() {
  return chars[Math.floor(Math.random() * chars.length)]
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function resize() {
  const canvas = canvasRef.value
  if (!canvas) return
  
  const parent = canvas.parentElement
  if (!parent) return
  
  width = parent.clientWidth
  height = parent.clientHeight
  canvas.width = width
  canvas.height = height
  
  const cols = Math.floor(width / effectiveFontSize.value)
  const rows = Math.floor(height / effectiveFontSize.value) + 1
  
  drops = Array(cols).fill(0).map(() => Math.floor(Math.random() * -20))
  grid = Array(cols).fill(null).map(() => Array(rows).fill(''))
  
  if (ctx) {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, width, height)
  }
}

function draw(timestamp: number) {
  if (!ctx) return
  
  // Smooth transition for density and brightness
  const targetDensity = animationsEnabled.value ? 1.0 : MIN_DENSITY
  const targetBrightness = animationsEnabled.value ? 1.0 : MIN_BRIGHTNESS
  currentDensity = lerp(currentDensity, targetDensity, LERP_SPEED)
  currentBrightness = lerp(currentBrightness, targetBrightness, LERP_SPEED)
  
  if (timestamp - lastTime < 50 / effectiveSpeed.value) {
    animationId = requestAnimationFrame(draw)
    return
  }
  lastTime = timestamp
  
  // Fade
  ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'
  ctx.fillRect(0, 0, width, height)
  
  ctx.font = `${effectiveFontSize.value}px monospace`
  
  const rows = grid[0]?.length || 0
  
  for (let col = 0; col < drops.length; col++) {
    // Skip columns based on device performance
    if (col % columnSkipFactor.value !== 0) continue
    
    // Skip some columns based on density
    if (Math.random() > currentDensity) {
      continue
    }
    
    const headRow = drops[col]
    const x = col * effectiveFontSize.value
    
    // Add new character at head position
    if (headRow >= 0 && headRow < rows) {
      grid[col][headRow] = randomChar()
      
      // Draw bright head with brightness control
      const headGreen = Math.floor(170 * currentBrightness)
      const headFull = Math.floor(255 * currentBrightness)
      ctx.fillStyle = `rgb(${headGreen}, ${headFull}, ${headGreen})`
      ctx.fillText(grid[col][headRow], x, headRow * effectiveFontSize.value)
    }
    
    // Randomly flicker a character in the trail - skip on mobile for performance
    if (!isMobile.value && Math.random() < 0.3 * currentDensity && headRow > 1) {
      const flickerRow = Math.floor(Math.random() * Math.min(headRow, rows))
      if (grid[col][flickerRow]) {
        grid[col][flickerRow] = randomChar()
        
        // Calculate fade based on distance from head
        const distanceFromHead = headRow - flickerRow
        const fadeFactor = Math.max(0, 1 - distanceFromHead * 0.05)
        const alpha = fadeFactor * 0.6 * currentBrightness
        
        const flickerY = flickerRow * effectiveFontSize.value
        
        // Clear the old character first
        ctx.fillStyle = '#000'
        ctx.fillRect(x, flickerY - effectiveFontSize.value + 2, effectiveFontSize.value, effectiveFontSize.value)
        
        // Draw the new character with brightness control
        ctx.fillStyle = `rgba(0, ${Math.floor(255 * currentBrightness)}, ${Math.floor(70 * currentBrightness)}, ${alpha})`
        ctx.fillText(grid[col][flickerRow], x, flickerY)
      }
    }
    
    drops[col]++
    
    // Reset
    if (drops[col] * effectiveFontSize.value > height && Math.random() > 0.98) {
      drops[col] = Math.floor(Math.random() * -10)
      grid[col].fill('')
    }
  }
  
  animationId = requestAnimationFrame(draw)
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  ctx = canvas.getContext('2d')
  if (!ctx) return
  resize()
  animationId = requestAnimationFrame(draw)
  window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
  if (animationId) cancelAnimationFrame(animationId)
  window.removeEventListener('resize', resize)
})
</script>

<template>
  <canvas 
    ref="canvasRef" 
    class="absolute inset-0 w-full h-full"
    :style="{ opacity }"
  />
</template>
