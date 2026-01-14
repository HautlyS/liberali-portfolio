<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useAnimationSettings } from '../composables/useAnimationSettings'
import { useClickSound } from '../composables/useClickSound'

const { animationsEnabled, toggleAnimations } = useAnimationSettings()
const { playHoverSound, stopHoverSound, playClick } = useClickSound()

// Computed to invert the visual logic of the switch
// reduceMotion = true when animationsEnabled = false
const reduceMotion = computed(() => !animationsEnabled.value)
const isMenuOpen = ref(false)
const showHint = ref(false)
const hintTimer = ref(8)
let hintIntervalId: number | null = null

const handleGearHover = () => {
  if (!isMenuOpen.value) {
    playHoverSound()
  }
}

const handleGearLeave = () => {
  stopHoverSound()
}

const toggleMenu = () => {
  playClick()
  isMenuOpen.value = !isMenuOpen.value
  // Close hint when menu opens
  if (isMenuOpen.value) {
    closeHint()
  }
}

const closeMenu = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (!target.closest('.settings-container')) {
    isMenuOpen.value = false
  }
}

const startHintTimer = () => {
  hintTimer.value = 5
  hintIntervalId = window.setInterval(() => {
    hintTimer.value--
    if (hintTimer.value <= 0) {
      closeHint()
    }
  }, 1000)
}

const stopHintTimer = () => {
  if (hintIntervalId) {
    clearInterval(hintIntervalId)
    hintIntervalId = null
  }
}

const closeHint = () => {
  stopHintTimer()
  showHint.value = false
}

watch(showHint, (newVal) => {
  if (newVal) {
    startHintTimer()
  } else {
    stopHintTimer()
  }
})

onMounted(() => {
  // Show hint almost instantly
  setTimeout(() => {
    showHint.value = true
  }, 300)
})

onUnmounted(() => {
  stopHintTimer()
})
</script>

<template>
  <div class="settings-container" @click.stop>
    <!-- Gear Button -->
    <button 
      class="gear-button"
      :class="{ 'is-open': isMenuOpen }"
      @click="toggleMenu"
      @mouseenter="handleGearHover"
      @mouseleave="handleGearLeave"
      aria-label="Configurações"
    >
      <svg 
        class="gear-icon" 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <path 
          d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" 
          stroke="currentColor" 
          stroke-width="1.5"
        />
        <path 
          d="M19.6224 10.3954L18.5247 7.7448L20 6L18 4L16.2647 5.48295L13.5578 4.36974L12.9353 2H10.981L10.3491 4.40113L7.70441 5.51596L6 4L4 6L5.45337 7.78885L4.3725 10.4463L2 11V13L4.40111 13.6555L5.51575 16.2997L4 18L6 20L7.79116 18.5403L10.397 19.6123L11 22H13L13.6045 19.6132L16.2551 18.5155C16.6969 18.8313 18 20 18 20L20 18L18.5159 16.2494L19.6139 13.598L21.9999 12.9772L22 11L19.6224 10.3954Z" 
          stroke="currentColor" 
          stroke-width="1.5" 
          stroke-linecap="round" 
          stroke-linejoin="round"
        />
      </svg>
      <span class="gear-glow"></span>
      
      <!-- Hover Label -->
      <span v-if="!isMenuOpen && !showHint" class="gear-label">Configurações</span>
    </button>

    <!-- Initial Hint Popup -->
    <Transition name="hint">
      <div v-if="showHint && !isMenuOpen" class="hint-popup">
        <p class="hint-text">Configuração de acessibilidade disponível.</p>
        <div class="hint-actions">
          <button class="hint-okay" @click.stop="closeHint">Okay!</button>
          <span class="hint-timer">{{ hintTimer }}s</span>
        </div>
      </div>
    </Transition>

    <!-- Settings Menu -->
    <Transition name="menu">
      <div v-if="isMenuOpen" class="settings-menu">
        <div class="menu-header">
          <span class="menu-title">CONFIGURAÇÕES</span>
          <span class="menu-decoration">◈</span>
        </div>
        
        <div class="menu-content">
          <!-- Animation Toggle -->
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-label-row">
                <span class="setting-label">Reduzir animações</span>
                <span class="info-icon">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/>
                    <path d="M12 16V12M12 8H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  </svg>
                  <span class="info-tooltip">
                    Reduz todas as animações do site. Ative se você é sensível a movimentos ou efeitos visuais intensos.
                  </span>
                </span>
              </div>
              <span class="setting-description">Ative para reduzir movimento</span>
            </div>
            
            <!-- Cyberpunk Switch -->
            <button 
              class="cyber-switch"
              :class="{ 'is-on': reduceMotion }"
              @click="toggleAnimations"
              :aria-pressed="reduceMotion"
              aria-label="Reduzir animações"
            >
              <span class="switch-track">
                <span class="switch-glow"></span>
                <span class="switch-scanlines"></span>
              </span>
              <span class="switch-thumb">
                <span class="thumb-inner"></span>
              </span>
              <span class="switch-status">{{ reduceMotion ? 'ON' : 'OFF' }}</span>
            </button>
          </div>
        </div>

        <div class="menu-footer">
          <span class="footer-text">▸ Acessibilidade</span>
        </div>
      </div>
    </Transition>
  </div>

  <!-- Backdrop for closing menu -->
  <Teleport to="body">
    <div 
      v-if="isMenuOpen" 
      class="settings-backdrop" 
      @click="closeMenu"
    ></div>
  </Teleport>
</template>

<style scoped>
.settings-container {
  position: fixed;
  bottom: 24px;
  left: 24px;
  z-index: 10000;
}

.settings-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9999;
  pointer-events: none;
}

/* Gear Button */
.gear-button {
  position: relative;
  width: 48px;
  height: 48px;
  background: rgba(0, 0, 0, 0.85);
  border: 1px solid rgba(0, 255, 136, 0.4);
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: 
    border-color 0.3s ease,
    box-shadow 0.3s ease,
    transform 0.2s ease;
  overflow: visible;
}

.gear-button::before {
  content: '';
  position: absolute;
  inset: -3px;
  border-radius: 50%;
  background: conic-gradient(
    from 0deg,
    rgba(0, 255, 136, 0.5),
    rgba(0, 204, 255, 0.5),
    rgba(0, 255, 136, 0.5)
  );
  opacity: 0;
  transition: opacity 0.4s ease;
  z-index: -1;
  animation: rotate-gradient 4s linear infinite paused;
}

.gear-button:hover::before,
.gear-button.is-open::before {
  opacity: 1;
  animation-play-state: running;
}

@keyframes rotate-gradient {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.gear-button::after {
  content: '';
  position: absolute;
  inset: 1px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.9);
  z-index: -1;
}

.gear-button:hover,
.gear-button.is-open {
  border-color: rgba(0, 255, 136, 0.8);
  box-shadow: 
    0 0 25px rgba(0, 255, 136, 0.4),
    0 0 50px rgba(0, 255, 136, 0.2),
    inset 0 0 20px rgba(0, 255, 136, 0.1);
}

.gear-button:active {
  transform: scale(0.95);
}

.gear-icon {
  width: 24px;
  height: 24px;
  color: #00ff88;
  transition: 
    transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1),
    filter 0.3s ease;
  filter: drop-shadow(0 0 2px rgba(0, 255, 136, 0.5));
}

.gear-button:hover .gear-icon {
  transform: rotate(180deg);
  filter: drop-shadow(0 0 6px rgba(0, 255, 136, 0.8));
}

.gear-button.is-open .gear-icon {
  transform: rotate(90deg);
  filter: drop-shadow(0 0 8px rgba(0, 255, 136, 1));
  animation: gear-pulse 1.5s ease-in-out infinite;
}

@keyframes gear-pulse {
  0%, 100% { 
    filter: drop-shadow(0 0 6px rgba(0, 255, 136, 0.8));
  }
  50% { 
    filter: drop-shadow(0 0 12px rgba(0, 255, 136, 1));
  }
}

.gear-glow {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(0, 255, 136, 0.3) 0%, transparent 70%);
  opacity: 0.6;
  animation: pulse-glow 2.5s ease-in-out infinite;
  pointer-events: none;
}

.gear-button:hover .gear-glow {
  animation: pulse-glow-active 1.5s ease-in-out infinite;
}

@keyframes pulse-glow {
  0%, 100% { 
    opacity: 0.4; 
    transform: scale(1); 
  }
  50% { 
    opacity: 0.7; 
    transform: scale(1.15); 
  }
}

@keyframes pulse-glow-active {
  0%, 100% { 
    opacity: 0.6; 
    transform: scale(1.1); 
  }
  50% { 
    opacity: 1; 
    transform: scale(1.25); 
  }
}

/* Gear Hover Label */
.gear-label {
  position: absolute;
  left: calc(100% + 12px);
  top: 50%;
  transform: translateY(-50%) translateX(-8px);
  padding: 8px 14px;
  background: rgba(5, 5, 5, 0.95);
  border: 1px solid rgba(0, 255, 136, 0.4);
  border-radius: 6px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 1px;
  color: #00ff88;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: 
    opacity 0.25s ease,
    transform 0.25s ease,
    visibility 0.25s ease;
  pointer-events: none;
  box-shadow: 
    0 4px 20px rgba(0, 0, 0, 0.6),
    0 0 15px rgba(0, 255, 136, 0.15);
  text-shadow: 0 0 8px rgba(0, 255, 136, 0.5);
}

.gear-label::before {
  content: '';
  position: absolute;
  right: 100%;
  top: 50%;
  transform: translateY(-50%);
  border: 6px solid transparent;
  border-right-color: rgba(0, 255, 136, 0.4);
}

.gear-button:hover .gear-label {
  opacity: 1;
  visibility: visible;
  transform: translateY(-50%) translateX(0);
}

/* Hint Popup */
.hint-popup {
  position: absolute;
  bottom: calc(100% + 12px);
  left: 0;
  padding: 12px 14px;
  background: rgba(5, 5, 5, 0.95);
  border: 1px solid rgba(0, 204, 255, 0.5);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  box-shadow: 
    0 4px 24px rgba(0, 0, 0, 0.6),
    0 0 20px rgba(0, 204, 255, 0.15);
  max-width: min(200px, calc(100vw - 60px));
}

.hint-popup::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 20px;
  border: 8px solid transparent;
  border-top-color: rgba(0, 204, 255, 0.5);
}

.hint-text {
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 10px 0;
}

.hint-okay {
  padding: 6px 12px;
  background: rgba(0, 204, 255, 0.15);
  border: 1px solid rgba(0, 204, 255, 0.4);
  border-radius: 4px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #00ccff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.hint-okay:hover {
  background: rgba(0, 204, 255, 0.25);
  border-color: rgba(0, 204, 255, 0.6);
  box-shadow: 0 0 10px rgba(0, 204, 255, 0.3);
}

.hint-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.hint-timer {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.4);
}

/* Hint Transition */
.hint-enter-active,
.hint-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.hint-enter-from,
.hint-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

/* Settings Menu */
.settings-menu {
  position: absolute;
  bottom: 60px;
  left: 0;
  width: min(280px, calc(100vw - 48px));
  background: rgba(5, 5, 5, 0.95);
  border: 1px solid rgba(0, 255, 136, 0.3);
  border-radius: 8px;
  overflow: visible;
  backdrop-filter: blur(10px);
  box-shadow: 
    0 0 30px rgba(0, 0, 0, 0.8),
    0 0 20px rgba(0, 255, 136, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.settings-menu::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 255, 136, 0.02) 2px,
    rgba(0, 255, 136, 0.02) 4px
  );
  pointer-events: none;
}

/* Menu Header */
.menu-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 255, 136, 0.2);
  background: rgba(0, 255, 136, 0.05);
  border-radius: 8px 8px 0 0;
}

.menu-title {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #00ff88;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.5);
}

.menu-decoration {
  color: #00ccff;
  animation: blink 1.5s ease-in-out infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

/* Menu Content */
.menu-content {
  padding: 16px;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.setting-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.setting-label {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
}

.setting-label-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Info Icon */
.info-icon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: rgba(0, 204, 255, 0.6);
  cursor: help;
  transition: color 0.2s ease;
}

.info-icon svg {
  width: 14px;
  height: 14px;
}

.info-icon:hover {
  color: #00ccff;
}

.info-tooltip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  width: 200px;
  padding: 10px 12px;
  background: rgba(0, 0, 0, 0.95);
  border: 1px solid rgba(0, 204, 255, 0.4);
  border-radius: 6px;
  font-family: 'Inter', sans-serif;
  font-size: 11px;
  font-weight: 400;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.9);
  text-align: center;
  opacity: 0;
  visibility: hidden;
  transition: all 0.2s ease;
  pointer-events: none;
  z-index: 100;
  box-shadow: 
    0 4px 20px rgba(0, 0, 0, 0.5),
    0 0 10px rgba(0, 204, 255, 0.1);
}

.info-tooltip::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 6px solid transparent;
  border-top-color: rgba(0, 204, 255, 0.4);
}

.info-icon:hover .info-tooltip {
  opacity: 1;
  visibility: visible;
}

.setting-description {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.5);
}

/* Cyberpunk Switch */
.cyber-switch {
  position: relative;
  width: 64px;
  height: 32px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
}

.switch-track {
  position: absolute;
  inset: 0;
  background: rgba(255, 0, 80, 0.2);
  border: 1px solid rgba(255, 0, 80, 0.5);
  border-radius: 4px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.cyber-switch.is-on .switch-track {
  background: rgba(0, 255, 136, 0.2);
  border-color: rgba(0, 255, 136, 0.5);
  box-shadow: 
    0 0 15px rgba(0, 255, 136, 0.3),
    inset 0 0 10px rgba(0, 255, 136, 0.1);
}

.switch-glow {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(0, 255, 136, 0.3), transparent);
  transform: translateX(-100%);
  transition: transform 0.3s ease;
}

.cyber-switch.is-on .switch-glow {
  transform: translateX(100%);
  animation: glow-sweep 2s ease-in-out infinite;
}

@keyframes glow-sweep {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.switch-scanlines {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 1px,
    rgba(0, 0, 0, 0.2) 1px,
    rgba(0, 0, 0, 0.2) 2px
  );
  pointer-events: none;
}

.switch-thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #ff0050, #cc0040);
  border-radius: 3px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 
    0 0 10px rgba(255, 0, 80, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.cyber-switch.is-on .switch-thumb {
  left: 36px;
  background: linear-gradient(135deg, #00ff88, #00cc6a);
  box-shadow: 
    0 0 10px rgba(0, 255, 136, 0.5),
    0 0 20px rgba(0, 255, 136, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.thumb-inner {
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  box-shadow: 0 0 5px rgba(255, 255, 255, 0.5);
}

.switch-status {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  font-family: 'JetBrains Mono', monospace;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 1px;
  color: rgba(255, 0, 80, 0.8);
  right: 8px;
  transition: all 0.3s ease;
}

.cyber-switch.is-on .switch-status {
  color: rgba(0, 255, 136, 0.8);
  left: 8px;
  right: auto;
  text-shadow: 0 0 5px rgba(0, 255, 136, 0.5);
}

/* Menu Footer */
.menu-footer {
  padding: 10px 16px;
  border-top: 1px solid rgba(0, 255, 136, 0.1);
  background: rgba(0, 0, 0, 0.3);
  border-radius: 0 0 8px 8px;
}

.footer-text {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  color: rgba(255, 228, 181, 0.6);
}

/* Menu Transition */
.menu-enter-active,
.menu-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.95);
}

/* Disable animations when global setting is off */
:global(.animations-disabled) .gear-glow,
:global(.animations-disabled) .menu-decoration,
:global(.animations-disabled) .switch-glow {
  animation: none !important;
}

:global(.animations-disabled) .gear-button::before {
  animation: none !important;
}

:global(.animations-disabled) .gear-button.is-open .gear-icon {
  animation: none !important;
}

:global(.animations-disabled) .gear-button:hover .gear-icon,
:global(.animations-disabled) .gear-button.is-open .gear-icon {
  transition: none;
}
</style>
