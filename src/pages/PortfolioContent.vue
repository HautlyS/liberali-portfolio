<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import MatrixRain from '../components/MatrixRain.vue'
import GalleryPage from './GalleryPage.vue'
import StudiesPage from './StudiesPage.vue'
import FutureProjectsPage from './FutureProjectsPage.vue'
import ContactPage from './ContactPage.vue'
import { easeInOutCubic } from '../utils/easing'
import { useAnimationSettings } from '../composables/useAnimationSettings'

defineProps<{
  onBack: () => void
}>()

const { isMobile } = useAnimationSettings()

type SubPage = 'menu' | 'gallery' | 'studies' | 'projects' | 'contact'

const currentSubPage = ref<SubPage>('menu')
const isSubTransitioning = ref(false)
const subTransitionProgress = ref(0)
const transitionStartTime = ref(0)
const targetSubPage = ref<SubPage>('menu')

// Much faster on mobile
const TRANSITION_DURATION = computed(() => isMobile.value ? 0.15 : 0.6)

let animationFrameId: number | null = null

function navigateTo(page: SubPage) {
  if (isSubTransitioning.value || currentSubPage.value === page) return
  targetSubPage.value = page
  subTransitionProgress.value = 0
  isSubTransitioning.value = true
  animationFrameId = requestAnimationFrame((timestamp) => {
    transitionStartTime.value = timestamp
    animateSubTransition(timestamp)
  })
}

function animateSubTransition(timestamp: number) {
  if (!isSubTransitioning.value) return
  const elapsed = (timestamp - transitionStartTime.value) / 1000
  const rawProgress = Math.min(elapsed / TRANSITION_DURATION.value, 1)
  
  // Simpler easing on mobile
  subTransitionProgress.value = isMobile.value ? rawProgress : easeInOutCubic(rawProgress)
  
  if (rawProgress >= 0.5 && currentSubPage.value !== targetSubPage.value) {
    currentSubPage.value = targetSubPage.value
  }
  
  if (rawProgress >= 1) {
    isSubTransitioning.value = false
    subTransitionProgress.value = 0
    return
  }
  animationFrameId = requestAnimationFrame(animateSubTransition)
}

function goBackToMenu() {
  navigateTo('menu')
}

onUnmounted(() => {
  if (animationFrameId) cancelAnimationFrame(animationFrameId)
})

const menuOpacity = computed(() => {
  if (!isSubTransitioning.value) return currentSubPage.value === 'menu' ? 1 : 0
  const progress = subTransitionProgress.value
  if (targetSubPage.value === 'menu') return progress < 0.5 ? 0 : (progress - 0.5) * 2
  return progress < 0.5 ? 1 - progress * 2 : 0
})

const subPageOpacity = computed(() => {
  if (!isSubTransitioning.value) return currentSubPage.value !== 'menu' ? 1 : 0
  const progress = subTransitionProgress.value
  if (targetSubPage.value !== 'menu') return progress < 0.5 ? 0 : (progress - 0.5) * 2
  return progress < 0.5 ? 1 - progress * 2 : 0
})

const menuButtons = [
  { id: 'gallery', label: 'Galeria de Imagens', icon: '🎨' },
  { id: 'studies', label: 'Sobre Mim + Estudos', icon: '📚' },
  { id: 'projects', label: 'Citações / Inspirações', icon: '💡' },
  { id: 'contact', label: 'Contato', icon: '📬' }
] as const
</script>

<template>
  <section class="content-section w-full h-full bg-amoled-black relative overflow-hidden">
    <!-- SVG Filter - only on desktop -->
    <svg v-if="!isMobile" class="svg-filters">
      <defs>
        <filter id="heatHazePortfolio" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.0" result="blurred"/>
          <feTurbulence type="turbulence" baseFrequency="0.003 0.001" numOctaves="2" seed="1" result="noise1">
            <animate attributeName="baseFrequency" dur="30s" values="0.003 0.001;0.0035 0.0012;0.0028 0.0009;0.003 0.001" calcMode="spline" keySplines="0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1" repeatCount="indefinite"/>
          </feTurbulence>
          <feTurbulence type="turbulence" baseFrequency="0.008 0.003" numOctaves="3" seed="42" result="noise2">
            <animate attributeName="baseFrequency" dur="18s" values="0.008 0.003;0.01 0.0035;0.007 0.0025;0.008 0.003" calcMode="spline" keySplines="0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1" repeatCount="indefinite"/>
          </feTurbulence>
          <feBlend in="noise1" in2="noise2" mode="overlay" result="combinedNoise"/>
          <feDisplacementMap in="blurred" in2="combinedNoise" scale="9" xChannelSelector="R" yChannelSelector="G" result="displaced">
            <animate attributeName="scale" dur="25s" values="9;7;10;8;9" calcMode="spline" keySplines="0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1" repeatCount="indefinite"/>
          </feDisplacementMap>
          <feOffset in="displaced" dx="3" dy="0.5" result="redOffset"/>
          <feColorMatrix in="redOffset" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="redChannel"/>
          <feColorMatrix in="displaced" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="greenChannel"/>
          <feOffset in="displaced" dx="-3" dy="-0.5" result="blueOffset"/>
          <feColorMatrix in="blueOffset" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="blueChannel"/>
          <feBlend in="redChannel" in2="greenChannel" mode="screen" result="rg"/>
          <feBlend in="rg" in2="blueChannel" mode="screen"/>
        </filter>
      </defs>
    </svg>

    <!-- Matrix Rain Background - with filter only on desktop -->
    <div :class="isMobile ? 'matrix-container-simple' : 'matrix-container'">
      <MatrixRain :font-size="isMobile ? 24 : 16" :speed="isMobile ? 0.3 : 0.6" :opacity="isMobile ? 0.08 : 0.15" />
    </div>

    <!-- Back Button (only on menu) -->
    <button v-if="currentSubPage === 'menu'" @click="onBack" class="cyber-btn cyber-btn-small absolute top-8 left-8 z-10">
      <span class="corner corner-tl"></span>
      <span class="corner corner-tr"></span>
      <span class="corner corner-bl"></span>
      <span class="corner corner-br"></span>
      <span class="scanline"></span>
      <span class="btn-text">
        <span class="btn-icon">‹</span>
        <span class="glitch" data-text="Voltar">Voltar</span>
      </span>
    </button>
    
    <!-- Menu Content -->
    <div class="menu-layer absolute inset-0" :style="{ opacity: menuOpacity, pointerEvents: currentSubPage === 'menu' ? 'auto' : 'none' }">
      <div class="content-wrapper h-full overflow-y-auto pt-24 pb-16 px-8">
        <h2 class="lab-title text-2xl sm:text-4xl md:text-5xl font-bold text-center mb-8 sm:mb-12 px-4">
          <span class="title-bracket">[</span>
          <span class="title-text" data-text="Navegação">Navegação</span>
          <span class="title-bracket">]</span>
        </h2>
        
        <!-- Navigation Buttons -->
        <div class="max-w-2xl mx-auto flex flex-col gap-4">
          <button v-for="btn in menuButtons" :key="btn.id" @click="navigateTo(btn.id)" class="cyber-btn cyber-btn-menu">
            <span class="corner corner-tl"></span>
            <span class="corner corner-tr"></span>
            <span class="corner corner-bl"></span>
            <span class="corner corner-br"></span>
            <span class="scanline"></span>
            <span class="btn-text">
              <span class="btn-icon-left">{{ btn.icon }}</span>
              <span class="glitch" :data-text="btn.label">{{ btn.label }}</span>
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- Sub Pages with crossfade -->
    <div class="subpage-layer absolute inset-0" :style="{ opacity: subPageOpacity, pointerEvents: currentSubPage !== 'menu' ? 'auto' : 'none' }">
      <GalleryPage v-if="currentSubPage === 'gallery'" :on-back="goBackToMenu" />
      <StudiesPage v-if="currentSubPage === 'studies'" :on-back="goBackToMenu" />
      <FutureProjectsPage v-if="currentSubPage === 'projects'" :on-back="goBackToMenu" />
      <ContactPage v-if="currentSubPage === 'contact'" :on-back="goBackToMenu" />
    </div>
  </section>
</template>

<style scoped>
.content-section { background: #000000; }
.svg-filters { position: absolute; width: 0; height: 0; overflow: hidden; }
.matrix-container { position: absolute; inset: 0; z-index: 1; filter: url(#heatHazePortfolio); }
.matrix-container-simple { position: absolute; inset: 0; z-index: 1; }
.menu-layer, .subpage-layer { z-index: 5; transition: opacity 0.05s linear; }
.content-wrapper { scrollbar-width: thin; scrollbar-color: rgba(100, 100, 100, 0.3) transparent; position: relative; z-index: 5; }

.lab-title {
  font-family: 'Orbitron', 'Rajdhani', monospace;
  letter-spacing: 6px;
  text-transform: uppercase;
  color: #00ff88;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.8), 0 0 20px rgba(0, 255, 136, 0.5), 0 0 40px rgba(0, 255, 136, 0.3);
}

/* Only animate on desktop */
@media (min-width: 769px) {
  .lab-title {
    animation: titleGlow 4s ease-in-out infinite;
  }
  .title-bracket {
    animation: bracketPulse 2s ease-in-out infinite;
  }
  .cyber-btn {
    animation: neonPulse 3s ease-in-out infinite;
  }
}

.title-bracket { color: #00ccff; font-weight: 300; opacity: 0.8; }
.title-text { position: relative; display: inline-block; }

@keyframes titleGlow {
  0%, 100% { text-shadow: 0 0 10px rgba(0, 255, 136, 0.7), 0 0 20px rgba(0, 255, 136, 0.4), 0 0 40px rgba(0, 255, 136, 0.2); }
  50% { text-shadow: 0 0 12px rgba(0, 255, 136, 0.85), 0 0 25px rgba(0, 255, 136, 0.5), 0 0 50px rgba(0, 255, 136, 0.3); }
}

@keyframes bracketPulse { 0%, 100% { opacity: 0.7; } 50% { opacity: 0.9; } }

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

.cyber-btn-small { padding: 12px 32px; font-size: 0.85rem; letter-spacing: 3px; }
.cyber-btn-menu { width: 100%; padding: 18px 32px; font-size: 0.9rem; letter-spacing: 2px; justify-content: flex-start; }

.cyber-btn::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, var(--neon-primary) 0%, transparent 50%, var(--neon-secondary) 100%);
  padding: 2px;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  clip-path: polygon(0 15px, 15px 0, calc(100% - 15px) 0, 100% 15px, 100% calc(100% - 15px), calc(100% - 15px) 100%, 15px 100%, 0 calc(100% - 15px));
}

.cyber-btn::after {
  content: '';
  position: absolute;
  inset: 2px;
  background: rgba(0, 255, 136, 0.05);
  clip-path: polygon(0 15px, 15px 0, calc(100% - 15px) 0, 100% 15px, 100% calc(100% - 15px), calc(100% - 15px) 100%, 15px 100%, 0 calc(100% - 15px));
  transition: background 0.3s ease;
}

.cyber-btn .corner { position: absolute; width: 8px; height: 8px; border: 2px solid var(--neon-primary); transition: all 0.3s ease; }
.cyber-btn .corner-tl { top: -4px; left: -4px; border-right: none; border-bottom: none; }
.cyber-btn .corner-tr { top: -4px; right: -4px; border-left: none; border-bottom: none; }
.cyber-btn .corner-bl { bottom: -4px; left: -4px; border-right: none; border-top: none; }
.cyber-btn .corner-br { bottom: -4px; right: -4px; border-left: none; border-top: none; }

.cyber-btn .btn-text { position: relative; z-index: 10; display: flex; align-items: center; gap: 8px; }
.cyber-btn .btn-icon { font-size: 1.4em; line-height: 1; transition: transform 0.3s ease; }
.cyber-btn .btn-icon-left { font-size: 1.2em; line-height: 1; margin-right: 8px; color: var(--neon-secondary); }
.cyber-btn:hover .btn-icon { transform: translateX(-4px); }

.cyber-btn .glitch { position: relative; }
.cyber-btn .scanline { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 255, 136, 0.03) 2px, rgba(0, 255, 136, 0.03) 4px); pointer-events: none; opacity: 0; transition: opacity 0.3s ease; }

.cyber-btn:hover { color: #fff; text-shadow: 0 0 10px var(--neon-primary), 0 0 20px var(--neon-primary), 0 0 40px var(--neon-primary); filter: brightness(1.2); }
.cyber-btn:hover::after { background: rgba(0, 255, 136, 0.15); box-shadow: inset 0 0 30px rgba(0, 255, 136, 0.2); }
.cyber-btn:hover .corner { border-color: #fff; box-shadow: 0 0 10px var(--neon-primary); }
.cyber-btn:hover .scanline { opacity: 1; }
.cyber-btn:active { transform: scale(0.98); }
.cyber-btn:active::after { background: rgba(0, 255, 136, 0.3); }

@keyframes neonPulse {
  0%, 100% { box-shadow: 0 0 5px rgba(0, 255, 136, 0.3), 0 0 10px rgba(0, 255, 136, 0.2), 0 0 15px rgba(0, 255, 136, 0.1); }
  50% { box-shadow: 0 0 10px rgba(0, 255, 136, 0.5), 0 0 20px rgba(0, 255, 136, 0.3), 0 0 30px rgba(0, 255, 136, 0.2); }
}
</style>
