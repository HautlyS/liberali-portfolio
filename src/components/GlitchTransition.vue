<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import { useAnimationSettings } from '../composables/useAnimationSettings'

const props = defineProps<{
  active: boolean
  progress: number
}>()

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// eslint-disable-next-line @typescript-eslint/no-unused-vars
void emit // Emit is available for future use

const { isMobile } = useAnimationSettings()

// Glitch slice positions (randomized during transition)
const glitchSlices = ref<Array<{ offset: number; height: number }>>([])
const glitchFrame = ref(0)

let glitchInterval: number | null = null

// Generate random glitch slices - fewer on mobile
function generateGlitchSlices() {
  const sliceCount = isMobile.value ? 3 : (8 + Math.floor(Math.random() * 8))
  const slices: Array<{ offset: number; height: number }> = []
  
  for (let i = 0; i < sliceCount; i++) {
    slices.push({
      offset: (Math.random() - 0.5) * 60, // -30px to 30px
      height: 5 + Math.random() * 15 // 5% to 20% height
    })
  }
  
  glitchSlices.value = slices
  glitchFrame.value++
}

// Start/stop glitch animation based on active state
watch(() => props.active, (active) => {
  if (active) {
    generateGlitchSlices()
    // Slower interval on mobile
    const interval = isMobile.value ? 150 : 50
    glitchInterval = window.setInterval(generateGlitchSlices, interval)
  } else {
    if (glitchInterval) {
      clearInterval(glitchInterval)
      glitchInterval = null
    }
  }
}, { immediate: true })

onUnmounted(() => {
  if (glitchInterval) {
    clearInterval(glitchInterval)
  }
})

// Chromatic aberration intensity based on progress - reduced on mobile
const chromaticIntensity = computed(() => {
  const p = props.progress
  const base = Math.sin(p * Math.PI) * 25
  return isMobile.value ? base * 0.3 : base
})

// Glitch displacement intensity - reduced on mobile
const glitchIntensity = computed(() => {
  const p = props.progress
  const base = Math.sin(p * Math.PI) * 1.5
  return isMobile.value ? base * 0.5 : base
})

// Scanline intensity - disabled on mobile
const scanlineIntensity = computed(() => {
  if (isMobile.value) return 0
  const p = props.progress
  return Math.sin(p * Math.PI) * 0.8
})

// Noise intensity - disabled on mobile
const noiseIntensity = computed(() => {
  if (isMobile.value) return 0
  const p = props.progress
  return Math.sin(p * Math.PI) * 0.3
})

// RGB split offsets
const rgbOffset = computed(() => ({
  r: { x: chromaticIntensity.value, y: chromaticIntensity.value * 0.3 },
  g: { x: 0, y: 0 },
  b: { x: -chromaticIntensity.value, y: -chromaticIntensity.value * 0.3 }
}))

// CSS filter for the glitch effect
const glitchFilter = computed(() => {
  const intensity = glitchIntensity.value
  if (intensity < 0.1) return 'none'
  
  return `
    contrast(${1 + intensity * 0.3})
    brightness(${1 + intensity * 0.1})
  `
})
</script>

<template>
  <div 
    v-if="active" 
    class="glitch-transition-overlay"
    :style="{ '--progress': progress }"
  >
    <!-- SVG Filters for advanced effects -->
    <svg class="filter-svg">
      <defs>
        <!-- Chromatic Aberration Filter -->
        <filter id="chromatic-aberration" x="-20%" y="-20%" width="140%" height="140%">
          <!-- Red channel offset -->
          <feOffset in="SourceGraphic" :dx="rgbOffset.r.x" :dy="rgbOffset.r.y" result="red-offset"/>
          <feColorMatrix in="red-offset" type="matrix"
            values="1 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0 0
                    0 0 0 1 0" result="red"/>
          
          <!-- Green channel (center) -->
          <feColorMatrix in="SourceGraphic" type="matrix"
            values="0 0 0 0 0
                    0 1 0 0 0
                    0 0 0 0 0
                    0 0 0 1 0" result="green"/>
          
          <!-- Blue channel offset -->
          <feOffset in="SourceGraphic" :dx="rgbOffset.b.x" :dy="rgbOffset.b.y" result="blue-offset"/>
          <feColorMatrix in="blue-offset" type="matrix"
            values="0 0 0 0 0
                    0 0 0 0 0
                    0 0 1 0 0
                    0 0 0 1 0" result="blue"/>
          
          <!-- Merge RGB -->
          <feBlend in="red" in2="green" mode="screen" result="rg"/>
          <feBlend in="rg" in2="blue" mode="screen"/>
        </filter>

        <!-- Displacement/Glitch Filter -->
        <filter id="glitch-displacement">
          <feTurbulence 
            type="fractalNoise" 
            :baseFrequency="`0.0${glitchFrame % 10} 0.0${(glitchFrame * 3) % 10}`"
            :numOctaves="2"
            :seed="glitchFrame"
            result="noise"
          />
          <feDisplacementMap 
            in="SourceGraphic" 
            in2="noise" 
            :scale="glitchIntensity * 30"
            xChannelSelector="R" 
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>

    <!-- Glitch Layer 1: Horizontal slices -->
    <div 
      class="glitch-layer glitch-slices"
      :style="{ filter: glitchFilter }"
    >
      <div 
        v-for="(slice, index) in glitchSlices" 
        :key="`${glitchFrame}-${index}`"
        class="glitch-slice"
        :style="{
          top: `${(index / glitchSlices.length) * 100}%`,
          height: `${slice.height}%`,
          transform: `translateX(${slice.offset * glitchIntensity}px)`,
          opacity: glitchIntensity > 0.3 ? 1 : 0
        }"
      />
    </div>

    <!-- Glitch Layer 2: Chromatic aberration overlay -->
    <div 
      class="glitch-layer chromatic-layer"
      :style="{ 
        opacity: Math.min(1, chromaticIntensity / 15)
      }"
    >
      <!-- Red channel -->
      <div 
        class="chromatic-channel red"
        :style="{ transform: `translate(${rgbOffset.r.x}px, ${rgbOffset.r.y}px)` }"
      />
      <!-- Green channel -->
      <div 
        class="chromatic-channel green"
        :style="{ transform: `translate(${rgbOffset.g.x}px, ${rgbOffset.g.y}px)` }"
      />
      <!-- Blue channel -->
      <div 
        class="chromatic-channel blue"
        :style="{ transform: `translate(${rgbOffset.b.x}px, ${rgbOffset.b.y}px)` }"
      />
    </div>

    <!-- Scanlines -->
    <div 
      class="glitch-layer scanlines"
      :style="{ opacity: scanlineIntensity }"
    />

    <!-- Digital noise -->
    <div 
      class="glitch-layer noise-layer"
      :style="{ opacity: noiseIntensity }"
    />

    <!-- Flash effect at peak -->
    <div 
      class="glitch-layer flash-layer"
      :style="{ 
        opacity: progress > 0.45 && progress < 0.55 ? (1 - Math.abs(progress - 0.5) * 20) * 0.3 : 0
      }"
    />

    <!-- Horizontal glitch bars - disabled on mobile -->
    <div class="glitch-bars" v-if="!isMobile && glitchIntensity > 0.2">
      <div 
        v-for="i in 5" 
        :key="`bar-${glitchFrame}-${i}`"
        class="glitch-bar"
        :style="{
          top: `${Math.random() * 100}%`,
          height: `${2 + Math.random() * 4}px`,
          opacity: Math.random() * glitchIntensity,
          transform: `translateX(${(Math.random() - 0.5) * 100}px)`
        }"
      />
    </div>

    <!-- Edge chromatic aberration (always visible during transition) -->
    <div 
      class="glitch-layer edge-aberration"
      :style="{ opacity: chromaticIntensity / 20 }"
    >
      <div class="edge-red" :style="{ transform: `translateX(${chromaticIntensity * 0.5}px)` }"/>
      <div class="edge-blue" :style="{ transform: `translateX(${-chromaticIntensity * 0.5}px)` }"/>
    </div>

    <!-- Horizontal tear lines - disabled on mobile -->
    <div 
      class="glitch-layer tear-lines"
      v-if="!isMobile && glitchIntensity > 0.1"
    >
      <div 
        v-for="i in 12"
        :key="`tear-${glitchFrame}-${i}`"
        class="tear-line"
        :style="{
          top: `${(i * 8) + (Math.sin(glitchFrame + i) * 3)}%`,
          transform: `translateX(${Math.sin(glitchFrame * 0.5 + i * 0.7) * chromaticIntensity * 2}px)`,
          opacity: Math.abs(Math.sin(glitchFrame * 0.3 + i)) * glitchIntensity
        }"
      />
    </div>
  </div>
</template>

<style scoped>
.glitch-transition-overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9999;
  overflow: hidden;
}

.filter-svg {
  position: absolute;
  width: 0;
  height: 0;
}

.glitch-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* Horizontal slice displacement */
.glitch-slices {
  z-index: 1;
}

.glitch-slice {
  position: absolute;
  left: 0;
  right: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(0, 80, 30, 0.15) 20%,
    rgba(80, 0, 50, 0.15) 50%,
    rgba(0, 60, 80, 0.15) 80%,
    transparent 100%
  );
  mix-blend-mode: screen;
  will-change: transform;
}

/* Chromatic aberration layer */
.chromatic-layer {
  z-index: 2;
}

.chromatic-channel {
  position: absolute;
  inset: 0;
  will-change: transform;
}

.chromatic-channel.red {
  background: linear-gradient(
    135deg,
    rgba(120, 0, 0, 0.25) 0%,
    rgba(100, 20, 20, 0.2) 25%,
    transparent 50%,
    rgba(100, 0, 30, 0.15) 75%,
    rgba(120, 0, 0, 0.2) 100%
  );
  mix-blend-mode: screen;
}

.chromatic-channel.green {
  background: linear-gradient(
    45deg,
    transparent 0%,
    rgba(0, 80, 40, 0.15) 30%,
    rgba(0, 100, 30, 0.2) 50%,
    rgba(20, 80, 40, 0.15) 70%,
    transparent 100%
  );
  mix-blend-mode: screen;
}

.chromatic-channel.blue {
  background: linear-gradient(
    -45deg,
    rgba(0, 40, 120, 0.25) 0%,
    rgba(20, 20, 100, 0.2) 25%,
    transparent 50%,
    rgba(0, 60, 100, 0.15) 75%,
    rgba(0, 30, 120, 0.2) 100%
  );
  mix-blend-mode: screen;
}

/* Scanlines effect */
.scanlines {
  z-index: 3;
  background: repeating-linear-gradient(
    0deg,
    transparent 0px,
    transparent 2px,
    rgba(0, 0, 0, 0.3) 2px,
    rgba(0, 0, 0, 0.3) 4px
  );
  animation: scanline-scroll 0.1s linear infinite;
}

@keyframes scanline-scroll {
  0% { background-position: 0 0; }
  100% { background-position: 0 4px; }
}

/* Digital noise */
.noise-layer {
  z-index: 4;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
  background-size: 200px 200px;
  mix-blend-mode: overlay;
  animation: noise-shift 0.05s steps(10) infinite;
}

@keyframes noise-shift {
  0% { transform: translate(0, 0); }
  10% { transform: translate(-5%, -5%); }
  20% { transform: translate(5%, 5%); }
  30% { transform: translate(-5%, 5%); }
  40% { transform: translate(5%, -5%); }
  50% { transform: translate(-2%, 2%); }
  60% { transform: translate(2%, -2%); }
  70% { transform: translate(-3%, -3%); }
  80% { transform: translate(3%, 3%); }
  90% { transform: translate(1%, -1%); }
  100% { transform: translate(0, 0); }
}

/* Flash at transition peak */
.flash-layer {
  z-index: 5;
  background: radial-gradient(
    ellipse at center,
    rgba(40, 40, 40, 0.5) 0%,
    rgba(0, 60, 30, 0.2) 30%,
    transparent 70%
  );
}

/* Horizontal glitch bars */
.glitch-bars {
  position: absolute;
  inset: 0;
  z-index: 6;
  overflow: hidden;
}

.glitch-bar {
  position: absolute;
  left: 0;
  right: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(0, 100, 50, 0.5) 10%,
    rgba(100, 0, 60, 0.4) 30%,
    rgba(0, 80, 120, 0.5) 70%,
    transparent 100%
  );
  will-change: transform, opacity;
}

/* Edge chromatic aberration */
.edge-aberration {
  z-index: 7;
  pointer-events: none;
}

.edge-red,
.edge-blue {
  position: absolute;
  inset: 0;
  will-change: transform;
}

.edge-red {
  box-shadow: 
    inset 30px 0 60px -20px rgba(120, 0, 30, 0.4),
    inset -30px 0 60px -20px rgba(120, 0, 30, 0.4),
    inset 0 20px 40px -15px rgba(100, 30, 0, 0.3),
    inset 0 -20px 40px -15px rgba(100, 30, 0, 0.3);
}

.edge-blue {
  box-shadow: 
    inset 30px 0 60px -20px rgba(0, 50, 120, 0.4),
    inset -30px 0 60px -20px rgba(0, 50, 120, 0.4),
    inset 0 20px 40px -15px rgba(0, 30, 100, 0.3),
    inset 0 -20px 40px -15px rgba(0, 30, 100, 0.3);
}

/* Horizontal tear lines */
.tear-lines {
  z-index: 8;
}

.tear-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(
    90deg,
    rgba(100, 0, 50, 0.5) 0%,
    rgba(0, 100, 60, 0.4) 25%,
    rgba(80, 80, 80, 0.6) 50%,
    rgba(0, 60, 100, 0.4) 75%,
    rgba(100, 0, 50, 0.5) 100%
  );
  will-change: transform, opacity;
  filter: blur(0.5px);
}
</style>
