<script setup lang="ts">
import { computed, watch, onUnmounted } from 'vue'

const props = defineProps<{
  active: boolean
  progress: number
}>()

let glitchInterval: number | null = null
let frameCount = 0

// Pre-generate static slices (no Math.random in template)
const staticSlices = Array.from({ length: 8 }, (_, i) => ({
  offset: ((i * 17) % 60) - 30,
  height: 5 + (i * 7) % 15,
  top: (i / 8) * 100
}))

watch(() => props.active, (active) => {
  if (active) {
    frameCount = 0
    glitchInterval = window.setInterval(() => { frameCount++ }, 80)
  } else {
    if (glitchInterval) {
      clearInterval(glitchInterval)
      glitchInterval = null
    }
  }
}, { immediate: true })

onUnmounted(() => {
  if (glitchInterval) clearInterval(glitchInterval)
})

const intensity = computed(() => Math.sin(props.progress * Math.PI))
const chromaticOffset = computed(() => intensity.value * 20)
</script>

<template>
  <div v-if="active" class="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
    <!-- Chromatic aberration - simplified to 2 layers -->
    <div 
      class="absolute inset-0 mix-blend-screen"
      :style="{ 
        opacity: intensity * 0.6,
        boxShadow: `inset ${chromaticOffset}px 0 40px -10px rgba(255,0,100,0.3), inset ${-chromaticOffset}px 0 40px -10px rgba(0,100,255,0.3)`
      }"
    />

    <!-- Scanlines - CSS only, no animation when not needed -->
    <div 
      class="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0px,transparent_2px,rgba(0,0,0,0.15)_2px,rgba(0,0,0,0.15)_4px)]"
      :style="{ opacity: intensity * 0.5 }"
    />

    <!-- Glitch slices - pre-computed positions -->
    <template v-if="intensity > 0.2">
      <div 
        v-for="(slice, i) in staticSlices" 
        :key="i"
        class="absolute left-0 right-0 bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent mix-blend-screen"
        :style="{
          top: `${slice.top}%`,
          height: `${slice.height}%`,
          transform: `translate3d(${slice.offset * intensity}px, 0, 0)`,
          opacity: intensity * 0.8
        }"
      />
    </template>

    <!-- Flash at peak - simple radial gradient -->
    <div 
      v-if="progress > 0.4 && progress < 0.6"
      class="absolute inset-0 bg-radial-gradient"
      :style="{ opacity: (1 - Math.abs(progress - 0.5) * 10) * 0.2 }"
    />
  </div>
</template>

<style scoped>
.bg-radial-gradient {
  background: radial-gradient(ellipse at center, rgba(255,255,255,0.3) 0%, transparent 60%);
}
</style>
