<script setup lang="ts">
import MatrixRain from '../components/MatrixRain.vue'

defineProps<{
  onBack: () => void
}>()

const quotes = [
  "Em ilusão, a entidade viva está servindo neste mundo material. Embora atada à sua luxúria e desejos, ela se julga o senhor do mundo. Isto se chama ilusão.",
  "Os transcendentalistas diligentes, que estão situados na autorrealização, podem ver tudo isto com bastante clareza. Mas aqueles cujas mentes não estão desenvolvidas e que não estão situados na autorrealização não podem ver o que está acontecendo, mesmo que tentem.",
  "A energia ilusória manifesta‑se na dualidade produzida pelo desejo e pelo ódio.",
  "O corpo é a representação de todos esses fatores, e há mudanças do corpo, que são em número de seis: o corpo nasce, cresce, permanece, produz subprodutos, então começa a decair e na última fase desaparece.",
  "Quem tem esse conhecimento pode compreender que a entidade viva condicionada está sofrendo nesta existência material.",
  "Podemos conseguir asammoha, estar livre da dúvida e da ilusão, quando não mais hesitarmos e assim entendermos a filosofia transcendental."
]
</script>

<template>
  <section class="page-section w-full h-full bg-amoled-black relative overflow-hidden">
    <div class="matrix-container">
      <MatrixRain :font-size="16" :speed="0.6" :opacity="0.12" />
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
    
    <div class="content-wrapper h-full overflow-hidden flex flex-col items-center justify-center px-8">
      <h2 class="page-title text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-2 px-4">
        <span class="title-bracket">[</span>
        <span class="title-text">Citações / Inspirações</span>
        <span class="title-bracket">]</span>
      </h2>

      <p class="source-text text-center mb-6">Todas retiradas do livro "Bhagavad Gita", verdadeiros ensinamentos atemporais.</p>
      
      <div class="quotes-container max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="(quote, i) in quotes" :key="i" class="quote-card">
          <span class="quote-open">"</span>
          <p class="quote-text">{{ quote }}</p>
          <span class="quote-close">"</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.page-section { background: #000000; }
.matrix-container { position: absolute; inset: 0; z-index: 1; filter: blur(1px); }
.content-wrapper { scrollbar-width: thin; scrollbar-color: rgba(100, 100, 100, 0.3) transparent; position: relative; z-index: 5; }

.page-title {
  font-family: 'Orbitron', 'Rajdhani', monospace;
  letter-spacing: 4px;
  text-transform: uppercase;
  color: #00ff88;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.8), 0 0 20px rgba(0, 255, 136, 0.5);
}

.title-bracket { color: #00ccff; font-weight: 300; opacity: 0.8; }

.source-text {
  color: #00ccff;
  font-family: 'Rajdhani', sans-serif;
  font-size: 0.9rem;
  font-style: italic;
  opacity: 0.8;
}

.quote-card {
  position: relative;
  background: rgba(0, 255, 136, 0.03);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-radius: 8px;
  padding: 20px 16px;
  transition: color 0.3s ease, text-shadow 0.3s ease, filter 0.3s ease;
  will-change: transform, filter;
  transform: translateZ(0);
  contain: layout style;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (min-width: 640px) {
  .quote-card {
    padding: 24px 20px;
  }
}

.quote-card:hover {
  background: rgba(0, 255, 136, 0.08);
  border-color: rgba(0, 255, 136, 0.4);
  box-shadow: 0 0 20px rgba(0, 255, 136, 0.15);
}

.quote-open, .quote-close {
  font-family: Georgia, serif;
  font-size: 2.5rem;
  font-weight: bold;
  line-height: 1;
  color: #00ff88;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.8), 0 0 20px rgba(0, 204, 255, 0.5);
}

.quote-open {
  position: absolute;
  top: 8px;
  left: 12px;
}

.quote-close {
  position: absolute;
  bottom: 0px;
  right: 12px;
}

.quote-text {
  color: #e0e0e0;
  font-family: 'Rajdhani', sans-serif;
  font-size: 0.9rem;
  line-height: 1.6;
  text-align: center;
  font-style: italic;
  padding: 0 12px;
}

@media (min-width: 640px) {
  .quote-text {
    font-size: 1rem;
    padding: 0 16px;
  }
}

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

.cyber-btn:hover { color: #fff; text-shadow: 0 0 10px var(--neon-primary), 0 0 20px var(--neon-primary); filter: brightness(1.2); }
.cyber-btn:hover::after { background: rgba(0, 255, 136, 0.15); }
.cyber-btn:hover .corner { border-color: #fff; box-shadow: 0 0 10px var(--neon-primary); }
.cyber-btn:hover .scanline { opacity: 1; }
.cyber-btn:active { transform: scale(0.98); }

@keyframes neonPulse {
  0%, 100% { box-shadow: 0 0 5px rgba(0, 255, 136, 0.3), 0 0 10px rgba(0, 255, 136, 0.2); }
  50% { box-shadow: 0 0 10px rgba(0, 255, 136, 0.5), 0 0 20px rgba(0, 255, 136, 0.3); }
}
</style>
