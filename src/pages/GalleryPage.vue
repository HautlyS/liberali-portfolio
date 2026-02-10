<script setup lang="ts">
import { ref, computed } from 'vue'
import Aurora from '../components/Aurora.vue'
import { useAnimationSettings } from '../composables/useAnimationSettings'

defineProps<{
  onBack: () => void
}>()

const { animationsEnabled } = useAnimationSettings()

// Cyberpunk aurora colors (dark neon green tones)
const cyberpunkColors = ['#00ff66', '#050508', '#39ff14']

// Aurora intensity based on animation settings
const auroraIntensity = computed(() => animationsEnabled.value ? 0.7 : 0.35)

const images = [
  { src: '/gallery/Colméia.png', title: 'Colméia' },
  { src: '/gallery/Corvos.png', title: 'Corvos' },
  { src: '/gallery/Folhas.png', title: 'Folhas' },
  { src: '/gallery/Olhos.png', title: 'Olhos' },
  { src: '/gallery/Peixes.png', title: 'Peixes' },
  { src: '/gallery/Sapos do escritório.png', title: 'Sapos do escritório' },
  { src: '/gallery/Shopping.png', title: 'Shopping' },
  { src: '/gallery/Telefonema.png', title: 'Telefonema' }
]

const currentIndex = ref(0)
const isModalOpen = ref(false)
const modalIndex = ref(0)

const visibleImages = computed(() => {
  const total = images.length
  const prev = (currentIndex.value - 1 + total) % total
  const next = (currentIndex.value + 1) % total
  return { prev, current: currentIndex.value, next }
})

function goTo(index: number) {
  currentIndex.value = index
}

function prev() {
  currentIndex.value = (currentIndex.value - 1 + images.length) % images.length
}

function next() {
  currentIndex.value = (currentIndex.value + 1) % images.length
}

function openModal(index: number) {
  modalIndex.value = index
  isModalOpen.value = true
}

function closeModal() {
  isModalOpen.value = false
}

function modalPrev() {
  modalIndex.value = (modalIndex.value - 1 + images.length) % images.length
}

function modalNext() {
  modalIndex.value = (modalIndex.value + 1) % images.length
}
</script>

<template>
  <section class="page-section w-full h-full bg-amoled-black relative overflow-hidden">
    <!-- Aurora Background -->
    <Aurora
      :colorStops="cyberpunkColors"
      :amplitude="0.8"
      :blend="0.6"
      :speed="animationsEnabled ? 0.5 : 0"
      :intensity="auroraIntensity"
      class="aurora-bg"
    />
    
    <button @click="onBack" class="cyber-btn cyber-btn-small absolute top-8 left-8 z-20">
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

    <div class="carousel-wrapper absolute inset-0 flex flex-col items-center justify-center z-10">
      <h2 class="page-title text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-8 px-4">
        <span class="title-bracket">[</span>
        <span class="title-text">Galeria de Imagens</span>
        <span class="title-bracket">]</span>
      </h2>

      <!-- Carousel -->
      <div class="carousel-container relative flex items-center justify-center w-full max-w-5xl px-4">
        <button @click="prev" class="nav-btn nav-prev" aria-label="Anterior">‹</button>

        <div class="carousel-track flex items-center justify-center gap-4">
          <!-- Previous Image -->
          <div class="carousel-item carousel-side" @click="prev">
            <img :src="images[visibleImages.prev].src" :alt="images[visibleImages.prev].title" />
          </div>

          <!-- Current Image -->
          <div class="carousel-item carousel-center">
            <img :src="images[visibleImages.current].src" :alt="images[visibleImages.current].title" />
            <div class="image-title">{{ images[visibleImages.current].title }}</div>
            <button class="expand-btn" @click="openModal(currentIndex)" aria-label="Ampliar imagem">
              <span class="expand-icon">⤢</span>
              <span class="expand-text">Ampliar</span>
            </button>
          </div>

          <!-- Next Image -->
          <div class="carousel-item carousel-side" @click="next">
            <img :src="images[visibleImages.next].src" :alt="images[visibleImages.next].title" />
          </div>
        </div>

        <button @click="next" class="nav-btn nav-next" aria-label="Próximo">›</button>
      </div>

      <!-- Dots -->
      <div class="dots-container flex gap-2 mt-6">
        <button v-for="(_, i) in images" :key="i" @click="goTo(i)" 
          :class="['dot', { active: i === currentIndex }]" :aria-label="`Ir para imagem ${i + 1}`" />
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <div v-if="isModalOpen" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content">
          <h3 class="modal-title">{{ images[modalIndex].title }}</h3>
          <div class="modal-image-wrapper">
            <img :src="images[modalIndex].src" :alt="images[modalIndex].title" class="modal-image" />
            <button class="minimize-btn" @click="closeModal" aria-label="Diminuir imagem">
              <span class="minimize-icon">⤓</span>
              <span class="minimize-text">Diminuir</span>
            </button>
          </div>
          <button @click="modalPrev" class="modal-nav modal-prev">‹</button>
          <button @click="modalNext" class="modal-nav modal-next">›</button>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<style scoped>
.page-section { background: #000000; }

.aurora-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  opacity: 0.6;
  pointer-events: none;
  transition: opacity 0.5s ease;
}

.page-title {
  font-family: 'Orbitron', 'Rajdhani', monospace;
  letter-spacing: 4px;
  text-transform: uppercase;
  color: #00ff88;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.8), 0 0 20px rgba(0, 255, 136, 0.5);
}

.title-bracket { color: #00ccff; font-weight: 300; opacity: 0.8; }

.carousel-wrapper { padding-top: 80px; }

.carousel-container { height: 400px; }

.carousel-track { perspective: 1000px; }

.carousel-item {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.4s ease;
  border: 2px solid rgba(0, 255, 136, 0.3);
}

.carousel-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-side {
  width: 180px;
  height: 240px;
  opacity: 0.5;
  filter: blur(2px) brightness(0.6);
  transform: scale(0.85);
}

.carousel-side:hover { opacity: 0.7; filter: blur(1px) brightness(0.8); }

.carousel-center {
  width: 320px;
  height: 360px;
  z-index: 5;
  border-color: #00ff88;
  box-shadow: 0 0 30px rgba(0, 255, 136, 0.4), 0 0 60px rgba(0, 255, 136, 0.2);
}

.carousel-center:hover { transform: scale(1.02); box-shadow: 0 0 40px rgba(0, 255, 136, 0.6); }

.image-title {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
  color: #00ff88;
  font-family: 'Orbitron', monospace;
  font-size: 0.9rem;
  text-align: center;
  letter-spacing: 2px;
}

.expand-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 40px;
  height: 40px;
  background: rgba(0, 0, 0, 0.7);
  border: 2px solid #00ff88;
  border-radius: 8px;
  color: #00ff88;
  font-size: 1.4rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  overflow: hidden;
}

.expand-icon { transition: all 0.3s ease; }
.expand-text {
  position: absolute;
  font-family: 'Orbitron', monospace;
  font-size: 0.7rem;
  letter-spacing: 1px;
  white-space: nowrap;
  opacity: 0;
  transform: translateX(10px);
  transition: all 0.3s ease;
}

.carousel-center:hover .expand-btn { opacity: 1; }

.expand-btn:hover {
  width: 100px;
  background: rgba(0, 255, 136, 0.2);
  box-shadow: 0 0 15px rgba(0, 255, 136, 0.5);
}

.expand-btn:hover .expand-icon { opacity: 0; transform: translateX(-10px); }
.expand-btn:hover .expand-text { opacity: 1; transform: translateX(0); }

.nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  background: rgba(0, 255, 136, 0.1);
  border: 2px solid rgba(0, 255, 136, 0.5);
  border-radius: 50%;
  color: #00ff88;
  font-size: 2rem;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 10;
}

.nav-btn:hover { background: rgba(0, 255, 136, 0.3); border-color: #00ff88; box-shadow: 0 0 20px rgba(0, 255, 136, 0.5); }
.nav-prev { left: 20px; }
.nav-next { right: 20px; }

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(0, 255, 136, 0.3);
  border: 1px solid rgba(0, 255, 136, 0.5);
  cursor: pointer;
  transition: all 0.3s ease;
}

.dot:hover { background: rgba(0, 255, 136, 0.5); }
.dot.active { background: #00ff88; box-shadow: 0 0 10px rgba(0, 255, 136, 0.8); transform: scale(1.2); }

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(10px);
}

.modal-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.modal-title {
  color: #00ff88;
  font-family: 'Orbitron', monospace;
  font-size: 1.5rem;
  letter-spacing: 4px;
  text-transform: uppercase;
  margin-bottom: 16px;
  text-shadow: 0 0 20px rgba(0, 255, 136, 0.8);
}

.modal-image {
  max-width: 85vw;
  max-height: 75vh;
  object-fit: contain;
  border-radius: 12px;
  border: 2px solid #00ff88;
  box-shadow: 0 0 50px rgba(0, 255, 136, 0.4);
}

.modal-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 60px;
  height: 60px;
  background: rgba(0, 255, 136, 0.15);
  border: 2px solid #00ff88;
  border-radius: 50%;
  color: #00ff88;
  font-size: 2.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.modal-nav:hover { background: rgba(0, 255, 136, 0.4); box-shadow: 0 0 30px rgba(0, 255, 136, 0.6); }
.modal-prev { left: -80px; }
.modal-next { right: -80px; }

.modal-image-wrapper {
  position: relative;
}

.minimize-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 40px;
  height: 40px;
  background: rgba(0, 0, 0, 0.7);
  border: 2px solid #00ff88;
  border-radius: 8px;
  color: #00ff88;
  font-size: 1.4rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.minimize-icon { transition: all 0.3s ease; }
.minimize-text {
  position: absolute;
  font-family: 'Orbitron', monospace;
  font-size: 0.7rem;
  letter-spacing: 1px;
  white-space: nowrap;
  opacity: 0;
  transform: translateX(10px);
  transition: all 0.3s ease;
}

.minimize-btn:hover {
  width: 100px;
  background: rgba(0, 255, 136, 0.2);
  box-shadow: 0 0 15px rgba(0, 255, 136, 0.5);
}

.minimize-btn:hover .minimize-icon { opacity: 0; transform: translateX(-10px); }
.minimize-btn:hover .minimize-text { opacity: 1; transform: translateX(0); }

/* Back Button Styles */
.cyber-btn {
  --neon-primary: #00ff88;
  --neon-secondary: #00ccff;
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
  transition: color 0.3s ease, text-shadow 0.3s ease, filter 0.3s ease;
  animation: neonPulse 3s ease-in-out infinite;
  will-change: transform, filter;
  transform: translateZ(0);
  contain: layout style;
}

.cyber-btn-small { padding: 12px 32px; font-size: 0.85rem; letter-spacing: 3px; }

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
  transition: background 0.3s ease, box-shadow 0.3s ease;
}

.cyber-btn .corner { position: absolute; width: 8px; height: 8px; border: 2px solid var(--neon-primary); transition: border-color 0.3s ease, box-shadow 0.3s ease; }
.cyber-btn .corner-tl { top: -4px; left: -4px; border-right: none; border-bottom: none; }
.cyber-btn .corner-tr { top: -4px; right: -4px; border-left: none; border-bottom: none; }
.cyber-btn .corner-bl { bottom: -4px; left: -4px; border-right: none; border-top: none; }
.cyber-btn .corner-br { bottom: -4px; right: -4px; border-left: none; border-top: none; }

.cyber-btn .btn-text { position: relative; z-index: 10; display: flex; align-items: center; gap: 8px; }
.cyber-btn .btn-icon { font-size: 1.4em; line-height: 1; transition: transform 0.3s ease; }
.cyber-btn:hover .btn-icon { transform: translateX(-4px); }
.cyber-btn .glitch { position: relative; }
.cyber-btn .scanline { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 255, 136, 0.03) 2px, rgba(0, 255, 136, 0.03) 4px); pointer-events: none; opacity: 0; transition: opacity 0.3s ease; }

.cyber-btn:hover { color: #fff; text-shadow: 0 0 10px var(--neon-primary), 0 0 20px var(--neon-primary); filter: brightness(1.2); }
.cyber-btn:hover::after { background: rgba(0, 255, 136, 0.15); }
.cyber-btn:hover .corner { border-color: #fff; box-shadow: 0 0 10px var(--neon-primary); }
.cyber-btn:hover .scanline { opacity: 1; }
.cyber-btn:active { transform: scale(0.98); }

@keyframes neonPulse {
  0%, 100% { box-shadow: 0 0 5px rgba(0, 255, 136, 0.3), 0 0 10px rgba(0, 255, 136, 0.2); }
  50% { box-shadow: 0 0 10px rgba(0, 255, 136, 0.5), 0 0 20px rgba(0, 255, 136, 0.3); }
}

@media (max-width: 768px) {
  .carousel-side { display: none; }
  .carousel-center { width: 280px; height: 320px; }
  .modal-prev { left: 10px; width: 50px; height: 50px; font-size: 2rem; }
  .modal-next { right: 10px; width: 50px; height: 50px; font-size: 2rem; }
  .modal-title { font-size: 1.2rem; letter-spacing: 2px; }
  .modal-image { max-width: 95vw; max-height: 70vh; }
}
</style>
