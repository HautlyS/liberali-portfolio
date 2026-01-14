<script setup lang="ts">
import { ref, computed, onUnmounted, onMounted } from 'vue'
import Prism from '../components/Prism.vue'
import BlurText from '../components/BlurText.vue'
import PortfolioContent from './PortfolioContent.vue'
import { easeInOutCubic } from '../utils/easing'
import { useFloatingAnimation } from '../composables/useFloatingAnimation'
import { useAnimationSettings } from '../composables/useAnimationSettings'

defineProps<{
  transitionProgress: number
}>()

const { animationsEnabled, isMobile } = useAnimationSettings()
const { elementRef: floatingRef } = useFloatingAnimation({ maxOffset: isMobile.value ? 0 : 4, mouseInfluence: isMobile.value ? 0 : 0.8 })

// Prism blur control - disabled on mobile
const currentBlur = ref(0)
let blurAnimationId: number | null = null

function animateBlur() {
  if (isMobile.value) return // Skip on mobile
  
  const targetBlur = animationsEnabled.value ? 0 : 8
  currentBlur.value += (targetBlur - currentBlur.value) * 0.03
  
  // Stop when close enough
  if (Math.abs(currentBlur.value - targetBlur) > 0.01) {
    blurAnimationId = requestAnimationFrame(animateBlur)
  } else {
    currentBlur.value = targetBlur
  }
}

// Watch for animation setting changes - disabled on mobile
const checkAnimationState = () => {
  if (isMobile.value) return // Skip on mobile
  
  if (blurAnimationId) cancelAnimationFrame(blurAnimationId)
  blurAnimationId = requestAnimationFrame(animateBlur)
  requestAnimationFrame(checkAnimationState)
}

onMounted(() => {
  if (!isMobile.value) {
    blurAnimationId = requestAnimationFrame(animateBlur)
    requestAnimationFrame(checkAnimationState)
  }
})

const prismBlurStyle = computed(() => ({
  filter: isMobile.value ? 'none' : `blur(${currentBlur.value}px)`
}))

type SectionType = 'welcome' | 'content'
type TransitionDirection = 'forward' | 'backward'

const currentSection = ref<SectionType>('welcome')
const isTransitioning = ref(false)
const sectionTransitionProgress = ref(0)
const transitionStartTime = ref(0)
const transitionDirection = ref<TransitionDirection>('forward')

// Much faster transition on mobile
const TRANSITION_DURATION = computed(() => isMobile.value ? 0.25 : 1.5)

let animationFrameId: number | null = null

function startSectionTransition(direction: TransitionDirection = 'forward') {
  if (isTransitioning.value) return
  
  transitionDirection.value = direction
  sectionTransitionProgress.value = 0
  isTransitioning.value = true
  
  // Defer animation start to next frame to avoid blocking the click event
  animationFrameId = requestAnimationFrame((timestamp) => {
    transitionStartTime.value = timestamp
    animateTransition(timestamp)
  })
}

function animateTransition(timestamp: number) {
  if (!isTransitioning.value) return

  const elapsed = (timestamp - transitionStartTime.value) / 1000
  const rawProgress = Math.min(elapsed / TRANSITION_DURATION.value, 1)

  // Apply easing - simpler on mobile
  sectionTransitionProgress.value = isMobile.value ? rawProgress : easeInOutCubic(rawProgress)

  if (rawProgress >= 1) {
    currentSection.value = transitionDirection.value === 'forward' ? 'content' : 'welcome'
    isTransitioning.value = false
    // Reset progress on next frame
    animationFrameId = requestAnimationFrame(() => {
      sectionTransitionProgress.value = 0
    })
    return
  }

  animationFrameId = requestAnimationFrame(animateTransition)
}

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  if (blurAnimationId) {
    cancelAnimationFrame(blurAnimationId)
  }
})

// Vortex clip-path for welcome section (only used when animations enabled and not mobile)
const welcomeClipPath = computed(() => {
  // On mobile or with reduced animations, use simple fade
  if (isMobile.value || !animationsEnabled.value) {
    return 'inset(0 0 0 0)'
  }
  
  if (!isTransitioning.value && currentSection.value === 'content') {
    return 'inset(50% 0 50% 0)'
  }
  if (!isTransitioning.value) {
    return 'inset(0 0 0 0)'
  }
  
  const progress = sectionTransitionProgress.value
  
  if (transitionDirection.value === 'forward') {
    const clip = progress * 50
    return `inset(${clip}% 0 ${clip}% 0)`
  } else {
    const clip = (1 - progress) * 50
    return `inset(${clip}% 0 ${clip}% 0)`
  }
})

// Welcome opacity (for reduced motion fade or mobile)
const welcomeOpacity = computed(() => {
  // On mobile, always use simple fade
  if (isMobile.value || !animationsEnabled.value) {
    if (!isTransitioning.value && currentSection.value === 'content') {
      return '0'
    }
    if (!isTransitioning.value) {
      return '1'
    }
    
    const progress = sectionTransitionProgress.value
    if (transitionDirection.value === 'forward') {
      return String(1 - progress)
    } else {
      return String(progress)
    }
  }
  return '1'
})

// Content emerges from center with scale (or simple fade on mobile)
const contentStyle = computed(() => {
  // On mobile, use simple fade only
  if (isMobile.value || !animationsEnabled.value) {
    if (!isTransitioning.value && currentSection.value === 'content') {
      return { opacity: '1' }
    }
    if (!isTransitioning.value) {
      return { opacity: '0' }
    }
    
    const progress = sectionTransitionProgress.value
    if (transitionDirection.value === 'forward') {
      return { opacity: String(progress) }
    } else {
      return { opacity: String(1 - progress) }
    }
  }
  
  // Full animation when enabled on desktop
  if (!isTransitioning.value && currentSection.value === 'content') {
    return { transform: 'scale(1)', opacity: '1' }
  }
  if (!isTransitioning.value) {
    return { transform: 'scale(0.8)', opacity: '0' }
  }
  
  const progress = sectionTransitionProgress.value
  
  if (transitionDirection.value === 'forward') {
    const scale = 0.8 + progress * 0.2
    return {
      transform: `scale(${scale})`,
      opacity: String(progress)
    }
  } else {
    const scale = 0.8 + (1 - progress) * 0.2
    return {
      transform: `scale(${scale})`,
      opacity: String(1 - progress)
    }
  }
})

// Vortex overlay effect - disabled on mobile
const vortexOverlayStyle = computed(() => {
  if (isMobile.value || !isTransitioning.value || !animationsEnabled.value) {
    return { opacity: '0' }
  }
  
  const progress = sectionTransitionProgress.value
  const intensity = Math.sin(progress * Math.PI)
  
  return {
    opacity: String(intensity * 0.8),
    transform: `scale(${1 + intensity * 0.5}) rotate(${progress * 180}deg)`
  }
})
</script>

<template>
  <div class="welcome-container w-full h-full overflow-hidden relative">
    <!-- Content Section (behind the welcome) -->
    <div 
      v-if="currentSection === 'content' || isTransitioning"
      class="absolute inset-0 content-layer"
      :style="contentStyle"
    >
      <PortfolioContent :on-back="() => startSectionTransition('backward')" />
    </div>

    <!-- Vortex Overlay Effect -->
    <div 
      v-if="isTransitioning && animationsEnabled"
      class="vortex-overlay"
      :style="vortexOverlayStyle"
    ></div>

    <!-- Welcome Section (with clip-path vortex effect) -->
    <div 
      v-show="currentSection === 'welcome' || isTransitioning"
      class="absolute inset-0 welcome-layer"
      :style="{ clipPath: welcomeClipPath, opacity: welcomeOpacity }"
    >
      <section class="welcome-page w-full h-full bg-amoled-black relative overflow-hidden">
        <!-- Prism Background - disabled on mobile for performance -->
        <div v-if="!isMobile" class="prism-container" :style="prismBlurStyle">
          <Prism 
            animation-type="hover"
            :transparent="true"
            :suspend-when-offscreen="true"
            :cyberpunk-mode="true"
            :glow="1.0"
            :bloom="0.8"
            :noise="0.04"
            :color-frequency="1.5"
            :scale="3.0"
            :hover-strength="1.5"
            :inertia="0.07"
            :time-scale="0.3"
          />
        </div>
        <!-- Static gradient background for mobile -->
        <div v-else class="prism-static"></div>
        
        <!-- Portfolio Title at Top -->
        <div class="absolute top-8 sm:top-16 left-0 right-0 flex justify-center pointer-events-none z-20 px-4">
          <div 
            ref="floatingRef"
            class="portfolio-title-container floating-element"
          >
            <span class="portfolio-bracket">&lt;</span>
            <BlurText
              text="Portfólio"
              :delay="150"
              animate-by="letters"
              direction="top"
              class-name="portfolio-text"
            />
            <span class="portfolio-bracket">/&gt;</span>
          </div>
        </div>

        <!-- Center Content: Name, Description, Button -->
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div class="text-center">
            <!-- Name -->
            <h2 class="name-title text-2xl sm:text-4xl md:text-6xl font-bold mb-3 px-4 sm:px-6 py-2 sm:py-3 rounded-lg">
              <span class="name-text">Marcio Liberali</span>
            </h2>
            
            <!-- Description -->
            <p class="description-text text-sm sm:text-lg md:text-xl font-light tracking-wide px-3 sm:px-4 py-2 rounded-lg inline-block mb-6 sm:mb-8 max-w-[90vw]">
              Estudante de Programação e Tecnologia da Informação
            </p>
            
            <!-- Access Button -->
            <div class="pointer-events-auto">
              <button 
                @click="startSectionTransition('forward')"
                class="cyber-btn"
              >
                <span class="corner corner-tl"></span>
                <span class="corner corner-tr"></span>
                <span class="corner corner-bl"></span>
                <span class="corner corner-br"></span>
                <span class="scanline"></span>
                <span class="btn-text">
                  <span class="glitch" data-text="Acessar">Acessar</span>
                </span>
              </button>
            </div>
          </div>
        </div>

        <!-- Corner Decorations -->
        <div class="corner-decoration bottom-right">
          <span class="version-tag">v1.0.0</span>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.welcome-page {
  background: radial-gradient(ellipse at center, #050505 0%, #000000 100%);
}

.prism-container {
  position: absolute;
  inset: 0;
  z-index: 5;
  mix-blend-mode: screen;
}

/* Static gradient for mobile - no WebGL */
.prism-static {
  position: absolute;
  inset: 0;
  z-index: 5;
  background: 
    radial-gradient(ellipse at 30% 20%, rgba(0, 255, 136, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 70% 80%, rgba(0, 204, 255, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 50%, rgba(0, 255, 136, 0.05) 0%, transparent 70%);
  mix-blend-mode: screen;
}

.welcome-layer {
  will-change: clip-path, opacity;
  z-index: 10;
}

.content-layer {
  will-change: transform, opacity;
  transform-origin: center center;
  z-index: 5;
}

.vortex-overlay {
  position: absolute;
  inset: -50%;
  z-index: 15;
  pointer-events: none;
  background: radial-gradient(
    ellipse at center,
    transparent 0%,
    transparent 20%,
    rgba(0, 255, 136, 0.15) 40%,
    rgba(0, 204, 255, 0.2) 60%,
    rgba(255, 0, 170, 0.15) 80%,
    transparent 100%
  );
  mix-blend-mode: screen;
}

.portfolio-glow {
  text-shadow: 0 0 30px rgba(255, 228, 181, 0.5), 0 0 60px rgba(255, 228, 181, 0.3);
}

/* Portfolio Title Styles */
.portfolio-title-container {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: rgba(0, 0, 0, 0.7);
  border: 1px solid rgba(0, 255, 136, 0.3);
  border-radius: 8px;
  box-shadow: 
    0 0 30px rgba(0, 255, 136, 0.15),
    inset 0 0 20px rgba(0, 0, 0, 0.5);
}

.portfolio-bracket {
  font-family: 'JetBrains Mono', monospace;
  font-size: 1.8rem;
  font-weight: 300;
  color: #00ccff;
  opacity: 0.7;
  text-shadow: 0 0 10px rgba(0, 204, 255, 0.5);
}

@media (min-width: 640px) {
  .portfolio-bracket {
    font-size: 2.5rem;
  }
}

@media (min-width: 768px) {
  .portfolio-bracket {
    font-size: 3.5rem;
  }
}

.portfolio-text,
:deep(.portfolio-text) {
  font-family: 'JetBrains Mono', monospace;
  font-size: 2rem;
  font-weight: 700;
  letter-spacing: 2px;
  margin: 0;
  color: #00ff88 !important;
  text-shadow: 
    0 0 10px rgba(0, 255, 136, 0.8),
    0 0 20px rgba(0, 255, 136, 0.5),
    0 0 40px rgba(0, 204, 255, 0.3);
}

/* Only animate on desktop */
@media (min-width: 769px) {
  .portfolio-text,
  :deep(.portfolio-text) {
    animation: portfolio-glow-pulse 3s ease-in-out infinite;
  }
}

@media (min-width: 640px) {
  .portfolio-text,
  :deep(.portfolio-text) {
    font-size: 3rem;
    letter-spacing: 4px;
  }
}

@media (min-width: 768px) {
  .portfolio-text,
  :deep(.portfolio-text) {
    font-size: 4.5rem;
  }
}

@keyframes portfolio-glow-pulse {
  0%, 100% {
    text-shadow: 
      0 0 10px rgba(0, 255, 136, 0.8),
      0 0 20px rgba(0, 255, 136, 0.5),
      0 0 40px rgba(0, 204, 255, 0.3);
  }
  50% {
    text-shadow: 
      0 0 15px rgba(0, 204, 255, 0.9),
      0 0 30px rgba(0, 204, 255, 0.6),
      0 0 50px rgba(0, 255, 136, 0.4);
  }
}

.floating-element {
  will-change: transform;
  backface-visibility: hidden;
}

.cyber-btn {
  --neon-primary: #00ff88;
  --neon-secondary: #00ccff;
  --neon-accent: #ff00aa;
  
  position: relative;
  background: transparent;
  border: none;
  padding: 16px 48px;
  font-family: 'Orbitron', 'Rajdhani', monospace;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 4px;
  text-transform: uppercase;
  color: var(--neon-primary);
  cursor: pointer;
  overflow: visible;
  transition: all 0.15s ease;
}

/* Only animate on desktop */
@media (min-width: 769px) {
  .cyber-btn {
    transition: all 0.3s ease;
    animation: neonPulse 3s ease-in-out infinite;
  }
}

/* Main border frame */
.cyber-btn::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, 
    var(--neon-primary) 0%, 
    transparent 50%, 
    var(--neon-secondary) 100%
  );
  padding: 2px;
  -webkit-mask: 
    linear-gradient(#fff 0 0) content-box, 
    linear-gradient(#fff 0 0);
  mask: 
    linear-gradient(#fff 0 0) content-box, 
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  clip-path: polygon(
    0 15px, 15px 0, calc(100% - 15px) 0, 100% 15px,
    100% calc(100% - 15px), calc(100% - 15px) 100%, 
    15px 100%, 0 calc(100% - 15px)
  );
}

/* Inner glow background */
.cyber-btn::after {
  content: '';
  position: absolute;
  inset: 2px;
  background: rgba(0, 255, 136, 0.05);
  clip-path: polygon(
    0 15px, 15px 0, calc(100% - 15px) 0, 100% 15px,
    100% calc(100% - 15px), calc(100% - 15px) 100%, 
    15px 100%, 0 calc(100% - 15px)
  );
  transition: background 0.3s ease;
}

/* Corner accents */
.cyber-btn .corner {
  position: absolute;
  width: 8px;
  height: 8px;
  border: 2px solid var(--neon-primary);
  transition: all 0.3s ease;
}

.cyber-btn .corner-tl { top: -4px; left: -4px; border-right: none; border-bottom: none; }
.cyber-btn .corner-tr { top: -4px; right: -4px; border-left: none; border-bottom: none; }
.cyber-btn .corner-bl { bottom: -4px; left: -4px; border-right: none; border-top: none; }
.cyber-btn .corner-br { bottom: -4px; right: -4px; border-left: none; border-top: none; }

/* Text container */
.cyber-btn .btn-text {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Glitch layers */
.cyber-btn .glitch {
  position: relative;
}

.cyber-btn .glitch::before,
.cyber-btn .glitch::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
}

.cyber-btn .glitch::before {
  color: var(--neon-accent);
  z-index: -1;
}

.cyber-btn .glitch::after {
  color: var(--neon-secondary);
  z-index: -1;
}

/* Scanline effect */
.cyber-btn .scanline {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 255, 136, 0.03) 2px,
    rgba(0, 255, 136, 0.03) 4px
  );
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
}

/* Hover state */
.cyber-btn:hover {
  color: #fff;
  text-shadow: 
    0 0 10px var(--neon-primary),
    0 0 20px var(--neon-primary),
    0 0 40px var(--neon-primary);
  filter: brightness(1.2);
}

.cyber-btn:hover::after {
  background: rgba(0, 255, 136, 0.15);
  box-shadow: inset 0 0 30px rgba(0, 255, 136, 0.2);
}

.cyber-btn:hover .corner {
  border-color: #fff;
  box-shadow: 0 0 10px var(--neon-primary);
}

.cyber-btn:hover .scanline {
  opacity: 1;
}

.cyber-btn:hover .glitch::before {
  animation: glitch-1 2s ease-in-out infinite;
}

.cyber-btn:hover .glitch::after {
  animation: glitch-2 2.5s ease-in-out infinite;
}

/* Active state */
.cyber-btn:active {
  transform: scale(0.98);
}

.cyber-btn:active::after {
  background: rgba(0, 255, 136, 0.3);
}

/* Glitch animations - subtle version */
@keyframes glitch-1 {
  0%, 100% { opacity: 0; transform: translate(0); }
  50% { opacity: 0.3; transform: translate(-2px, 1px); }
}

@keyframes glitch-2 {
  0%, 100% { opacity: 0; transform: translate(0); }
  50% { opacity: 0.25; transform: translate(2px, -1px); }
}

/* Pulse animation for idle state */
@keyframes neonPulse {
  0%, 100% { 
    box-shadow: 
      0 0 5px rgba(0, 255, 136, 0.3),
      0 0 10px rgba(0, 255, 136, 0.2),
      0 0 15px rgba(0, 255, 136, 0.1);
  }
  50% { 
    box-shadow: 
      0 0 10px rgba(0, 255, 136, 0.5),
      0 0 20px rgba(0, 255, 136, 0.3),
      0 0 30px rgba(0, 255, 136, 0.2);
  }
}

.cyber-btn {
  animation: neonPulse 3s ease-in-out infinite;
}

/* Corner Decorations */
.corner-decoration {
  position: absolute;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.75rem;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 4px;
}

.corner-decoration.top-left {
  top: 2rem;
  left: 2rem;
}

.corner-decoration.top-right {
  top: 2rem;
  right: 2rem;
}

.corner-decoration.bottom-right {
  bottom: 2rem;
  right: 2rem;
}

.corner-icon {
  color: #00ff88;
}

/* Only animate on desktop */
@media (min-width: 769px) {
  .corner-icon {
    animation: icon-pulse 2s ease-in-out infinite;
  }
}

.corner-label {
  color: rgba(0, 255, 136, 0.6);
  letter-spacing: 2px;
}

.corner-year {
  color: #00ccff;
  opacity: 0.7;
}

.version-tag {
  color: rgba(100, 100, 100, 0.6);
  font-size: 0.7rem;
  letter-spacing: 1px;
  padding: 2px 8px;
  border: 1px solid rgba(100, 100, 100, 0.3);
  border-radius: 2px;
}

@keyframes icon-pulse {
  0%, 100% { 
    opacity: 0.5;
    text-shadow: 0 0 5px rgba(0, 255, 136, 0.3);
  }
  50% { 
    opacity: 1;
    text-shadow: 0 0 15px rgba(0, 255, 136, 0.8);
  }
}

/* Name and Description Styles */
.name-title {
  background: rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(255, 228, 181, 0.2);
}

.name-text {
  background: linear-gradient(135deg, #ffffff 0%, #ffe4b5 50%, #ffffff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: none;
  filter: drop-shadow(0 0 20px rgba(255, 228, 181, 0.4));
}

.description-text {
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 255, 136, 0.15);
  color: rgba(255, 255, 255, 0.85);
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.2);
}
</style>
