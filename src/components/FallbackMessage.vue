<script setup lang="ts">
// Fallback component for browsers without WebGPU support
</script>

<template>
  <div class="fallback-container w-full h-full flex items-center justify-center bg-amoled-black">
    <div class="text-center max-w-lg px-8">
      <!-- Animated icon -->
      <div class="mb-8 relative">
        <div class="w-24 h-24 mx-auto rounded-full border-2 border-cyber-cyan animate-pulse-slow flex items-center justify-center">
          <svg 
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
        <div class="absolute inset-0 w-24 h-24 mx-auto rounded-full bg-cyber-cyan/20 blur-xl animate-pulse"></div>
      </div>

      <!-- Title -->
      <h1 class="text-3xl font-bold text-white mb-4 text-glow-cyan">
        WebGPU Required
      </h1>

      <!-- Message -->
      <p class="text-gray-400 mb-6 leading-relaxed">
        This interactive portfolio uses cutting-edge WebGPU technology for 
        stunning visual effects. Your browser doesn't support WebGPU yet.
      </p>

      <!-- Supported browsers -->
      <div class="bg-amoled-dark rounded-lg p-4 mb-6">
        <p class="text-sm text-gray-500 mb-3">Supported browsers:</p>
        <div class="flex justify-center gap-4">
          <span class="px-3 py-1 bg-cyber-cyan/10 text-cyber-cyan rounded text-sm">
            Chrome 113+
          </span>
          <span class="px-3 py-1 bg-cyber-magenta/10 text-cyber-magenta rounded text-sm">
            Edge 113+
          </span>
          <span class="px-3 py-1 bg-cyber-blue/10 text-cyber-blue rounded text-sm">
            Firefox (Nightly)
          </span>
        </div>
      </div>

      <!-- Action hint -->
      <p class="text-xs text-gray-600">
        Please update your browser or try a different one to experience the full portfolio.
      </p>
    </div>
  </div>
</template>

<style scoped>
.fallback-container {
  background: radial-gradient(ellipse at center, #0a0a0a 0%, #000000 100%);
}
</style>
