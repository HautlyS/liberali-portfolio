<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAnimationSettings } from '../composables/useAnimationSettings'

const { isMobile } = useAnimationSettings()

const emit = defineEmits<{
  (e: 'continue'): void
  (e: 'continueDesktop'): void
}>()

const showContent = ref(false)
const showDesktopConfirmation = ref(false)

function handleContinue(event: Event) {
  event.stopPropagation() // Prevent click from triggering global input handler
  emit('continue')
}

function handleDesktopModeClick(event: Event) {
  event.stopPropagation()
  showDesktopConfirmation.value = true
}

function handleConfirmDesktop(event: Event) {
  event.stopPropagation()
  emit('continueDesktop')
}

function handleCancelDesktop(event: Event) {
  event.stopPropagation()
  showDesktopConfirmation.value = false
  emit('continue')
}

// Different message for mobile vs desktop without WebGPU
const title = computed(() => isMobile.value ? 'Versão Mobile' : 'WebGPU Necessário')
const message = computed(() => isMobile.value 
  ? 'Você está acessando de um dispositivo móvel. Algumas animações foram desativadas para melhor performance.'
  : 'Este portfólio usa tecnologia WebGPU para efeitos visuais avançados. Seu navegador não suporta WebGPU.'
)

setTimeout(() => {
  showContent.value = true
}, 100)
</script>

<template>
  <div class="fallback-container w-full h-full flex items-center justify-center bg-amoled-black">
    <div 
      class="text-center max-w-lg px-8 transition-all duration-700"
      :class="showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
    >
      <!-- Animated icon -->
      <div class="mb-8 relative">
        <div class="w-24 h-24 mx-auto rounded-full border-2 border-cyber-cyan flex items-center justify-center icon-glow">
          <svg 
            v-if="isMobile"
            class="w-12 h-12 text-cyber-cyan" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              stroke-linecap="round" 
              stroke-linejoin="round" 
              stroke-width="2" 
              d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
          <svg 
            v-else
            class="w-12 h-12 text-cyber-cyan" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              stroke-linecap="round" 
              stroke-linejoin="round" 
              stroke-width="2" 
              d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>
        <!-- Glow effect -->
        <div class="absolute inset-0 w-24 h-24 mx-auto rounded-full bg-cyber-cyan/20 blur-xl"></div>
      </div>

      <!-- Title -->
      <h1 class="text-2xl sm:text-3xl font-bold text-white mb-4 text-glow-cyan">
        {{ title }}
      </h1>

      <!-- Message -->
      <p class="text-gray-400 mb-6 leading-relaxed text-sm sm:text-base">
        {{ message }}
      </p>

      <!-- Continue button for mobile -->
      <button 
        v-if="isMobile && !showDesktopConfirmation"
        @click="handleContinue"
        class="continue-btn px-8 py-3 bg-transparent border-2 border-cyber-cyan text-cyber-cyan rounded-lg font-medium tracking-wider uppercase transition-all duration-300 hover:bg-cyber-cyan/20 hover:shadow-lg hover:shadow-cyber-cyan/30 mb-4"
      >
        Continuar
      </button>

      <!-- Desktop mode button for mobile -->
      <button 
        v-if="isMobile && !showDesktopConfirmation"
        @click="handleDesktopModeClick"
        class="desktop-mode-btn px-6 py-2 bg-transparent border border-cyber-magenta/50 text-cyber-magenta/80 rounded-lg text-sm tracking-wide transition-all duration-300 hover:bg-cyber-magenta/10 hover:border-cyber-magenta hover:text-cyber-magenta"
      >
        Continuar para versão de computador/animações
      </button>

      <!-- Desktop mode confirmation dialog -->
      <div 
        v-if="showDesktopConfirmation"
        class="confirmation-dialog bg-amoled-dark border-2 border-red-500/60 rounded-xl p-6 max-w-md mx-auto"
      >
        <div class="warning-icon mb-4">
          <div class="w-16 h-16 mx-auto rounded-full border-2 border-red-500 flex items-center justify-center bg-red-500/10">
            <svg class="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>

        <h2 class="text-xl font-bold text-red-400 mb-3">⚠️ Tem certeza?</h2>
        
        <div class="warning-text text-left bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-5">
          <p class="text-red-300 text-sm font-medium mb-2">AVISO IMPORTANTE:</p>
          <ul class="text-gray-300 text-sm space-y-2">
            <li>• <strong class="text-red-400">Travamentos</strong> podem ocorrer em dispositivos móveis</li>
            <li>• <strong class="text-red-400">Animações pesadas</strong> podem causar lentidão extrema</li>
            <li>• <strong class="text-red-400">Alto consumo de bateria</strong> e aquecimento do dispositivo</li>
            <li>• <strong class="text-red-400">Possível crash</strong> do navegador ou do site</li>
          </ul>
          <p class="text-yellow-400 text-xs mt-3 italic">Esta opção é recomendada apenas para dispositivos potentes.</p>
        </div>

        <div class="flex flex-col gap-3">
          <button 
            @click="handleConfirmDesktop"
            class="confirm-btn px-6 py-3 bg-red-500/20 border-2 border-red-500 text-red-400 rounded-lg font-medium tracking-wide transition-all duration-300 hover:bg-red-500/30"
          >
            Sim, continuar mesmo assim
          </button>
          <button 
            @click="handleCancelDesktop"
            class="cancel-btn px-6 py-3 bg-cyber-cyan/10 border-2 border-cyber-cyan text-cyber-cyan rounded-lg font-medium tracking-wide transition-all duration-300 hover:bg-cyber-cyan/20"
          >
            Não, continuar para a versão otimizada para mobile
          </button>
        </div>
      </div>

      <!-- Supported browsers for desktop -->
      <div v-if="!isMobile" class="bg-amoled-dark rounded-lg p-4 mb-6">
        <p class="text-sm text-gray-500 mb-3">Navegadores suportados:</p>
        <div class="flex flex-wrap justify-center gap-2 sm:gap-4">
          <span class="px-3 py-1 bg-cyber-cyan/10 text-cyber-cyan rounded text-xs sm:text-sm">
            Chrome 113+
          </span>
          <span class="px-3 py-1 bg-cyber-magenta/10 text-cyber-magenta rounded text-xs sm:text-sm">
            Edge 113+
          </span>
          <span class="px-3 py-1 bg-cyber-blue/10 text-cyber-blue rounded text-xs sm:text-sm">
            Firefox (Nightly)
          </span>
        </div>
      </div>

      <!-- Action hint -->
      <p v-if="!isMobile" class="text-xs text-gray-600">
        Por favor, atualize seu navegador ou tente outro para ver o portfólio completo.
      </p>
    </div>
  </div>
</template>

<style scoped>
.fallback-container {
  background: radial-gradient(ellipse at center, #0a0a0a 0%, #000000 100%);
}

.icon-glow {
  animation: pulse-glow 3s ease-in-out infinite;
}

@keyframes pulse-glow {
  0%, 100% { 
    box-shadow: 0 0 20px rgba(0, 255, 255, 0.3);
  }
  50% { 
    box-shadow: 0 0 40px rgba(0, 255, 255, 0.6);
  }
}

.continue-btn:active,
.desktop-mode-btn:active,
.confirm-btn:active,
.cancel-btn:active {
  transform: scale(0.98);
}

.confirmation-dialog {
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.warning-icon {
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-5px); }
  40% { transform: translateX(5px); }
  60% { transform: translateX(-5px); }
  80% { transform: translateX(5px); }
}
</style>
