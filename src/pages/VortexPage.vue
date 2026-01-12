<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useWebGPU } from '../composables/useWebGPU'
import { useTransition } from '../composables/useTransition'
import vertexShaderCode from '../shaders/fullscreen.wgsl?raw'
import fragmentShaderCode from '../shaders/vortex.wgsl?raw'

const props = defineProps<{
  transitionProgress: number
  isTransitioning: boolean
}>()

const canvas = ref<HTMLCanvasElement | null>(null)
const { device, context, format, initialize, createShaderModule, createUniformBuffer, writeBuffer } = useWebGPU()
const { startTransition } = useTransition()

let animationId: number | null = null
let pipeline: GPURenderPipeline | null = null
let uniformBuffer: GPUBuffer | null = null
let bindGroup: GPUBindGroup | null = null
let startTime = performance.now()

// Uniform buffer size (must be 16-byte aligned)
// Structure: 16 floats * 4 bytes = 64 bytes
const UNIFORM_SIZE = 64

async function initWebGPU() {
  if (!canvas.value) return

  const success = await initialize(canvas.value)
  if (!success || !device.value) return

  // Create shaders
  const vertexShader = createShaderModule(vertexShaderCode, 'vertex')
  const fragmentShader = createShaderModule(fragmentShaderCode, 'vortex-fragment')
  
  if (!vertexShader || !fragmentShader) return

  // Create uniform buffer
  uniformBuffer = createUniformBuffer(UNIFORM_SIZE)
  if (!uniformBuffer) return

  // Create bind group layout
  const bindGroupLayout = device.value.createBindGroupLayout({
    entries: [{
      binding: 0,
      visibility: GPUShaderStage.FRAGMENT,
      buffer: { type: 'uniform' }
    }]
  })

  // Create bind group
  bindGroup = device.value.createBindGroup({
    layout: bindGroupLayout,
    entries: [{
      binding: 0,
      resource: { buffer: uniformBuffer }
    }]
  })

  // Create pipeline
  const pipelineLayout = device.value.createPipelineLayout({
    bindGroupLayouts: [bindGroupLayout]
  })

  pipeline = device.value.createRenderPipeline({
    layout: pipelineLayout,
    vertex: {
      module: vertexShader,
      entryPoint: 'main'
    },
    fragment: {
      module: fragmentShader,
      entryPoint: 'main',
      targets: [{ format: format.value }]
    },
    primitive: {
      topology: 'triangle-list'
    }
  })

  // Start render loop
  render()
}

function render() {
  if (!device.value || !context.value || !pipeline || !uniformBuffer || !bindGroup) {
    animationId = requestAnimationFrame(render)
    return
  }

  const currentTime = (performance.now() - startTime) / 1000
  const width = canvas.value?.width || 1920
  const height = canvas.value?.height || 1080

  // Calculate transition-based uniforms
  const baseRotationSpeed = 1.0
  const baseDistortion = 0.1
  const progress = props.transitionProgress

  // Uniforms increase during transition
  const rotationSpeed = baseRotationSpeed + progress * 3.0
  const distortion = baseDistortion + progress * 0.5
  const zoomLevel = progress

  // Create uniform data (16 floats = 64 bytes)
  const uniforms = new Float32Array([
    currentTime,                    // time
    width,                          // resolutionX
    height,                         // resolutionY
    0.5,                            // vortexCenterX
    0.5,                            // vortexCenterY
    rotationSpeed,                  // rotationSpeed
    zoomLevel,                      // zoomLevel
    0.03,                           // noiseIntensity
    distortion,                     // distortion
    0.0,                            // colorPrimaryR (cyan)
    0.8,                            // colorPrimaryG
    1.0,                            // colorPrimaryB
    1.0,                            // colorSecondaryR (magenta)
    0.0,                            // colorSecondaryG
    0.8,                            // colorSecondaryB
    0.0                             // padding
  ])

  writeBuffer(uniformBuffer, uniforms)

  // Render
  const commandEncoder = device.value.createCommandEncoder()
  const textureView = context.value.getCurrentTexture().createView()

  const renderPass = commandEncoder.beginRenderPass({
    colorAttachments: [{
      view: textureView,
      clearValue: { r: 0, g: 0, b: 0, a: 1 },
      loadOp: 'clear',
      storeOp: 'store'
    }]
  })

  renderPass.setPipeline(pipeline)
  renderPass.setBindGroup(0, bindGroup)
  renderPass.draw(6)
  renderPass.end()

  device.value.queue.submit([commandEncoder.finish()])

  animationId = requestAnimationFrame(render)
}

function handleResize() {
  if (!canvas.value) return
  canvas.value.width = window.innerWidth
  canvas.value.height = window.innerHeight
}

function handleInteraction() {
  if (!props.isTransitioning) {
    startTransition('vortex', 'welcome')
  }
}

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
  initWebGPU()
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div 
    class="vortex-page w-full h-full bg-amoled-black relative cursor-pointer"
    @click="handleInteraction"
    @keydown="handleInteraction"
    tabindex="0"
  >
    <canvas 
      ref="canvas" 
      class="canvas-fullscreen gpu-accelerated"
    />
    
    <!-- Hint text -->
    <div 
      v-if="!isTransitioning"
      class="absolute bottom-8 left-1/2 -translate-x-1/2 text-center animate-pulse-slow"
    >
      <p class="text-gray-500 text-sm font-light tracking-widest uppercase">
        Click or press any key to enter
      </p>
    </div>
  </div>
</template>

<style scoped>
.vortex-page:focus {
  outline: none;
}
</style>
