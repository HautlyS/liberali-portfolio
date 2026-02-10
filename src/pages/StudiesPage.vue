<script setup lang="ts">
import Particles from '../components/Particles.vue'

defineProps<{
  onBack: () => void
}>()
</script>

<template>
  <section class="page-section w-full h-full bg-amoled-black relative overflow-hidden">
    <!-- Particles Background -->
    <div class="particles-container">
      <Particles
        :particle-count="150"
        :particle-spread="12"
        :speed="0.05"
        :particle-colors="['#00ff88', '#00ccff', '#ff00aa']"
        :alpha-particles="true"
        :particle-base-size="80"
        :size-randomness="0.8"
        :camera-distance="25"
      />
    </div>

    <button @click="onBack" class="cyber-btn cyber-btn-small absolute top-8 left-8 z-10">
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
    
    <div class="content-wrapper h-full flex flex-col items-center justify-center px-8">
      <h2 class="page-title text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-8 px-4">
        <span class="title-bracket">[</span>
        <span class="title-text" data-text="Sobre Mim + Estudos">Sobre Mim + Estudos</span>
        <span class="title-bracket">]</span>
      </h2>
      
      <div class="about-card max-w-3xl mx-auto px-4">
        <p class="about-text">
          Me chamo <span class="highlight">Marcio Liberali</span>, tenho <span class="highlight">18 anos</span>, sou estudante de programação, desenvolvimento de aplicativos, back-end, front-end, websites e criador deste portfólio.
        </p>
        
        <div class="future-section">
          <h3 class="future-title">Planos para o Futuro</h3>
          <p class="about-text">
            Busco evoluir constantemente, aprimorando meus conhecimentos em tecnologia e máquinas. Acredito em um futuro onde <span class="highlight">tecnologia, flora e fauna</span> caminhem lado a lado, em harmonia.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.page-section { background: #000000; }

.particles-container {
  position: absolute;
  inset: 0;
  z-index: 1;
  opacity: 0.6;
}

.content-wrapper { position: relative; z-index: 5; }

.page-title {
  font-family: 'Orbitron', 'Rajdhani', monospace;
  letter-spacing: 4px;
  text-transform: uppercase;
  color: #00ff88;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.8), 0 0 20px rgba(0, 255, 136, 0.5);
}

.title-bracket { color: #00ccff; font-weight: 300; opacity: 0.8; }
.title-text { position: relative; display: inline-block; }

.about-card {
  background: rgba(0, 255, 136, 0.03);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-radius: 12px;
  padding: 24px 20px;
  transition: color 0.3s ease, text-shadow 0.3s ease, filter 0.3s ease;
  will-change: transform, filter;
  transform: translateZ(0);
  contain: layout style;
}

@media (min-width: 640px) {
  .about-card {
    padding: 32px 40px;
  }
}

.about-card:hover {
  background: rgba(0, 255, 136, 0.06);
  border-color: rgba(0, 255, 136, 0.4);
  box-shadow: 0 0 30px rgba(0, 255, 136, 0.15);
}

.about-text {
  color: #e0e0e0;
  font-family: 'Rajdhani', sans-serif;
  font-size: 1rem;
  line-height: 1.8;
  text-align: center;
}

@media (min-width: 640px) {
  .about-text {
    font-size: 1.2rem;
  }
}

.highlight {
  color: #00ff88;
  font-weight: 600;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.5);
}

.future-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid rgba(0, 255, 136, 0.15);
}

.future-title {
  font-family: 'Orbitron', 'Rajdhani', monospace;
  font-size: 1rem;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: #00ccff;
  text-align: center;
  margin-bottom: 16px;
  text-shadow: 0 0 10px rgba(0, 204, 255, 0.5);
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
  transition: color 0.3s ease, text-shadow 0.3s ease, filter 0.3s ease;
  will-change: transform, filter;
  transform: translateZ(0);
  contain: layout style;
  animation: neonPulse 3s ease-in-out infinite;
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
  transition: background 0.3s ease;
}

.cyber-btn .corner { position: absolute; width: 8px; height: 8px; border: 2px solid var(--neon-primary); transition: color 0.3s ease, text-shadow 0.3s ease, filter 0.3s ease;
  will-change: transform, filter;
  transform: translateZ(0);
  contain: layout style; }
.cyber-btn .corner-tl { top: -4px; left: -4px; border-right: none; border-bottom: none; }
.cyber-btn .corner-tr { top: -4px; right: -4px; border-left: none; border-bottom: none; }
.cyber-btn .corner-bl { bottom: -4px; left: -4px; border-right: none; border-top: none; }
.cyber-btn .corner-br { bottom: -4px; right: -4px; border-left: none; border-top: none; }

.cyber-btn .btn-text { position: relative; z-index: 10; display: flex; align-items: center; gap: 8px; }
.cyber-btn .btn-icon { font-size: 1.4em; line-height: 1; transition: transform 0.3s ease; }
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
