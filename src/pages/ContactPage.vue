<script setup lang="ts">
import RippleGrid from '../components/RippleGrid.vue'

defineProps<{
  onBack: () => void
}>()
</script>

<template>
  <section class="page-section w-full h-full bg-amoled-black relative overflow-hidden">
    <!-- RippleGrid Background - Cyberpunk Style -->
    <div class="ripple-container">
      <RippleGrid
        grid-color="#0a4a5c"
        :ripple-intensity="0.04"
        :reduced-ripple-intensity="0.008"
        :grid-size="12"
        :grid-thickness="20"
        :fade-distance="1.8"
        :vignette-strength="2.5"
        :glow-intensity="0.15"
        :opacity="0.6"
        :grid-rotation="45"
        :mouse-interaction="true"
        :mouse-interaction-radius="1.2"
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
        <span class="title-text" data-text="Contato">Contato</span>
        <span class="title-bracket">]</span>
      </h2>
      
      <p class="talk-text mb-8">Vamos conversar</p>
      
      <div class="contact-cards flex flex-col sm:flex-row gap-4 sm:gap-6 w-full max-w-md sm:max-w-none px-4">
        <a href="mailto:macliberali@gmail.com" class="contact-card">
          <span class="contact-icon">✉</span>
          <span class="contact-label">Email</span>
          <span class="contact-value">macliberali@gmail.com</span>
        </a>
        
        <a href="https://github.com/liberalicode" target="_blank" class="contact-card">
          <span class="contact-icon">⌘</span>
          <span class="contact-label">GitHub</span>
          <span class="contact-value">liberalicode</span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.page-section { background: #000000; }

.ripple-container {
  position: absolute;
  inset: 0;
  z-index: 1;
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

.talk-text {
  font-family: 'Rajdhani', sans-serif;
  font-size: 1.5rem;
  color: #00ccff;
  font-style: italic;
  text-shadow: 0 0 15px rgba(0, 204, 255, 0.5);
}

.contact-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  background: rgba(0, 255, 136, 0.03);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-radius: 12px;
  padding: 20px 24px;
  text-decoration: none;
  transition: color 0.3s ease, text-shadow 0.3s ease, filter 0.3s ease;
  will-change: transform, filter;
  transform: translateZ(0);
  contain: layout style;
  flex: 1;
}

@media (min-width: 640px) {
  .contact-card {
    padding: 24px 40px;
  }
}

.contact-card:hover {
  background: rgba(0, 255, 136, 0.08);
  border-color: rgba(0, 255, 136, 0.5);
  box-shadow: 0 0 30px rgba(0, 255, 136, 0.2);
  transform: translateY(-4px);
}

.contact-icon {
  font-size: 2rem;
  color: #00ff88;
  text-shadow: 0 0 15px rgba(0, 255, 136, 0.8);
}

.contact-label {
  font-family: 'Orbitron', monospace;
  font-size: 0.8rem;
  color: #00ccff;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.contact-value {
  font-family: 'Rajdhani', sans-serif;
  font-size: 1.1rem;
  color: #e0e0e0;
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