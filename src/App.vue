<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import WelcomePage from './pages/WelcomePage.vue'
import FallbackMessage from './components/FallbackMessage.vue'
import LetterGlitch from './components/LetterGlitch.vue'
import DecryptedText from './components/DecryptedText.vue'
import GlitchTransition from './components/GlitchTransition.vue'
import SettingsGear from './components/SettingsGear.vue'
import { useTransition } from './composables/useTransition'
import { useWebGPU } from './composables/useWebGPU'
import { useGlobalInputHandler } from './composables/useInputHandler'
import { useFloatingAnimation } from './composables/useFloatingAnimation'
import { useAnimationSettings } from './composables/useAnimationSettings'

const { animationsEnabled, isMobile, isActuallyMobile, enableDesktopMode } = useAnimationSettings()

const { isSupported, checkSupport } = useWebGPU()
const { currentPage, isTransitioning, transitionProgress, startTransition } = useTransition()
const { elementRef: floatingRef } = useFloatingAnimation({ maxOffset: 4, mouseInfluence: 0.8 })

// Allow mobile users to skip fallback and see the site
const skipFallback = ref(false)
const showSite = computed(() => isSupported.value || skipFallback.value)

// Show fallback only for actual mobile devices (before any choice is made)
const showFallback = computed(() => isActuallyMobile.value && !skipFallback.value)

// Text for continue prompt based on device
const continuePromptText = computed(() => 
  isMobile.value ? 'TOQUE NA TELA' : 'PRESSIONE QUALQUER TECLA'
)

function handleFallbackContinue() {
  skipFallback.value = true
  // Don't skip to welcome - let user see the glitch screen first
}

function handleFallbackContinueDesktop() {
  enableDesktopMode()
  skipFallback.value = true
}

// Handle input to trigger transition from glitch to welcome
useGlobalInputHandler(() => {
  if (currentPage.value === 'vortex' && !isTransitioning.value && showSite.value) {
    startTransition('vortex', 'welcome')
  }
})

// Blend opacity for smooth crossfade with glitch effect
const glitchOpacity = computed(() => {
  if (currentPage.value === 'vortex' && !isTransitioning.value) return 1
  if (isTransitioning.value) {
    // Simpler, faster fade on mobile
    if (isMobile.value) {
      return Math.max(0, 1 - transitionProgress.value * 2)
    }
    // Faster fade out during glitch
    return Math.max(0, 1 - transitionProgress.value * 1.5)
  }
  return 0
})

const welcomeOpacity = computed(() => {
  if (currentPage.value === 'welcome' && !isTransitioning.value) return 1
  if (isTransitioning.value) {
    // Simpler, faster fade on mobile
    if (isMobile.value) {
      return Math.min(1, transitionProgress.value * 2)
    }
    // Delayed fade in - starts at 40% progress
    return Math.min(1, Math.max(0, (transitionProgress.value - 0.4) * 1.67))
  }
  return 0
})

// Disable heavy CSS effects on mobile
const showGlitchEffects = computed(() => !isMobile.value && isTransitioning.value)

onMounted(async () => {
  await checkSupport()
})
</script>

<template>
  <div class="app-container w-screen h-screen bg-black overflow-hidden relative">
    <FallbackMessage 
      v-if="showFallback" 
      @continue="handleFallbackContinue" 
      @continueDesktop="handleFallbackContinueDesktop"
    />
    <template v-else>
      <!-- LetterGlitch (bottom layer during transition) -->
      <div 
        v-if="currentPage === 'vortex' || isTransitioning"
        class="absolute inset-0 layer-transition"
        :class="{ 'glitch-active': showGlitchEffects }"
        :style="{ 
          opacity: glitchOpacity,
          '--chromatic-offset': `${Math.sin(transitionProgress * Math.PI) * 8}px`
        }"
      >
        <LetterGlitch
          :glitch-colors="['#062900']"
          :glitch-speed="isMobile ? 150 : 50"
          :center-vignette="false"
          :outer-vignette="true"
          :smooth="!isMobile"
        />
        
        <!-- Title overlay -->
        <div 
          class="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
          :style="{ opacity: isTransitioning ? 1 - transitionProgress : 1 }"
        >
          <div ref="floatingRef" class="text-center floating-element px-4 sm:px-8 py-4 sm:py-6 rounded-xl welcome-box max-w-[90vw]">
            <h1 class="welcome-title text-2xl sm:text-3xl md:text-5xl font-mono tracking-widest uppercase mb-4">
              <DecryptedText
                text="Seja bem vindo(a)"
                :speed="40"
                :max-iterations="10"
                :sequential="true"
                reveal-direction="center"
                animate-on="view"
                class-name="welcome-text"
              />
            </h1>
            <p class="continue-prompt text-base sm:text-lg md:text-xl font-mono tracking-wider uppercase">
              <span class="prompt-bracket">[</span>
              <DecryptedText
                :text="continuePromptText"
                :speed="30"
                :max-iterations="12"
                :sequential="true"
                reveal-direction="center"
                animate-on="view"
                class-name="prompt-text"
              />
              <span class="prompt-bracket">]</span>
            </p>
          </div>
        </div>
      </div>
      
      <!-- Welcome Page (top layer during transition) -->
      <div 
        v-if="currentPage === 'welcome' || isTransitioning"
        class="absolute inset-0 layer-transition"
        :style="{ opacity: welcomeOpacity }"
      >
        <WelcomePage 
          :transition-progress="transitionProgress" 
        />
      </div>

      <!-- Glitch Transition Overlay - disabled on mobile -->
      <GlitchTransition 
        v-if="!isMobile"
        :active="isTransitioning && animationsEnabled"
        :progress="transitionProgress"
      />

      <!-- Settings Gear (always visible) -->
      <SettingsGear />
    </template>
  </div>
</template>

<style scoped>
.app-container {
  background: #000000;
}

.layer-transition {
  will-change: opacity, filter;
  transform: translateZ(0);
  backface-visibility: hidden;
}

.floating-element {
  will-change: transform;
  backface-visibility: hidden;
}

.welcome-box {
  background: rgba(0, 0, 0, 0.75);
  border: 1px solid rgba(0, 255, 136, 0.3);
  box-shadow: 
    0 0 20px rgba(0, 255, 136, 0.1),
    inset 0 0 30px rgba(0, 0, 0, 0.5);
}

.welcome-title {
  color: #00ff88;
  text-shadow: 
    0 0 10px rgba(0, 255, 136, 0.8),
    0 0 20px rgba(0, 255, 136, 0.5),
    0 0 40px rgba(0, 255, 136, 0.3);
}

:deep(.welcome-text) {
  color: #00ff88;
}

.continue-prompt {
  color: rgba(255, 255, 255, 0.7);
}

/* Only animate on desktop */
@media (min-width: 769px) {
  .continue-prompt {
    animation: pulse-glow 2s ease-in-out infinite;
  }
}

.prompt-bracket {
  color: #00ccff;
  font-weight: bold;
  margin: 0 4px;
}

:deep(.prompt-text) {
  color: rgba(255, 255, 255, 0.8);
}

@keyframes pulse-glow {
  0%, 100% { 
    opacity: 0.7;
    text-shadow: 0 0 5px rgba(0, 204, 255, 0.3);
  }
  50% { 
    opacity: 1;
    text-shadow: 0 0 15px rgba(0, 204, 255, 0.6);
  }
}

/* Chromatic aberration effect during glitch transition - desktop only */
@media (min-width: 769px) {
  .glitch-active {
    animation: chromatic-shake 0.1s steps(2) infinite;
  }

  .glitch-active::before,
  .glitch-active::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    mix-blend-mode: screen;
  }

  .glitch-active::before {
    background: inherit;
    transform: translateX(var(--chromatic-offset, 0));
    filter: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='r'%3E%3CfeColorMatrix values='1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0'/%3E%3C/filter%3E%3C/svg%3E#r");
    opacity: 0.7;
  }

  .glitch-active::after {
    background: inherit;
    transform: translateX(calc(var(--chromatic-offset, 0) * -1));
    filter: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='b'%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0'/%3E%3C/filter%3E%3C/svg%3E#b");
    opacity: 0.7;
  }

  @keyframes chromatic-shake {
    0% { transform: translate(0, 0); }
    25% { transform: translate(-2px, 1px); }
    50% { transform: translate(2px, -1px); }
    75% { transform: translate(-1px, -1px); }
    100% { transform: translate(1px, 1px); }
  }
}
</style>
