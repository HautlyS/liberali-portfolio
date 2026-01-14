import { ref, shallowRef } from 'vue'
import { GPUError } from '../types'

// Shader cache for compiled shaders
const shaderCache = new Map<string, GPUShaderModule>()
let compilationCount = 0

export function useWebGPU() {
  const isSupported = ref(true)
  const device = shallowRef<GPUDevice | null>(null)
  const context = shallowRef<GPUCanvasContext | null>(null)
  const format = ref<GPUTextureFormat>('bgra8unorm')
  const error = ref<GPUError | null>(null)

  async function checkSupport(): Promise<boolean> {
    // Check if mobile - WebGPU is rarely supported on mobile
    const userAgent = navigator.userAgent.toLowerCase()
    const mobileKeywords = ['android', 'webos', 'iphone', 'ipad', 'ipod', 'blackberry', 'windows phone']
    const isMobile = mobileKeywords.some(keyword => userAgent.includes(keyword)) || 
      ('ontouchstart' in window && window.innerWidth < 1024)
    
    if (isMobile) {
      // Skip WebGPU on mobile - go straight to fallback
      isSupported.value = false
      error.value = GPUError.NOT_SUPPORTED
      return false
    }

    if (!navigator.gpu) {
      isSupported.value = false
      error.value = GPUError.NOT_SUPPORTED
      return false
    }
    
    // Try to get adapter to confirm actual support
    try {
      const adapter = await navigator.gpu.requestAdapter()
      if (!adapter) {
        isSupported.value = false
        error.value = GPUError.ADAPTER_NOT_FOUND
        return false
      }
    } catch {
      isSupported.value = false
      error.value = GPUError.NOT_SUPPORTED
      return false
    }
    
    isSupported.value = true
    return true
  }

  async function initialize(canvas: HTMLCanvasElement): Promise<boolean> {
    try {
      if (!navigator.gpu) {
        isSupported.value = false
        error.value = GPUError.NOT_SUPPORTED
        return false
      }

      const adapter = await navigator.gpu.requestAdapter()
      if (!adapter) {
        error.value = GPUError.ADAPTER_NOT_FOUND
        return false
      }

      const gpuDevice = await adapter.requestDevice()
      device.value = gpuDevice

      // Handle device lost
      gpuDevice.lost.then((info) => {
        console.error('GPU device lost:', info.message)
        error.value = GPUError.DEVICE_LOST
        device.value = null
      })

      const gpuContext = canvas.getContext('webgpu')
      if (!gpuContext) {
        error.value = GPUError.NOT_SUPPORTED
        return false
      }
      context.value = gpuContext

      const preferredFormat = navigator.gpu.getPreferredCanvasFormat()
      format.value = preferredFormat

      gpuContext.configure({
        device: gpuDevice,
        format: preferredFormat,
        alphaMode: 'premultiplied',
      })

      return true
    } catch (e) {
      console.error('WebGPU initialization error:', e)
      error.value = GPUError.NOT_SUPPORTED
      return false
    }
  }

  function createShaderModule(code: string, label?: string): GPUShaderModule | null {
    if (!device.value) return null

    // Check cache first
    const cacheKey = code
    if (shaderCache.has(cacheKey)) {
      return shaderCache.get(cacheKey)!
    }

    // Compile new shader
    compilationCount++
    const shaderModule = device.value.createShaderModule({
      label: label || 'shader',
      code,
    })

    // Cache the compiled shader
    shaderCache.set(cacheKey, shaderModule)
    return shaderModule
  }

  function createRenderPipeline(
    vertexShader: GPUShaderModule,
    fragmentShader: GPUShaderModule,
    bindGroupLayout: GPUBindGroupLayout
  ): GPURenderPipeline | null {
    if (!device.value) return null

    const pipelineLayout = device.value.createPipelineLayout({
      bindGroupLayouts: [bindGroupLayout],
    })

    return device.value.createRenderPipeline({
      layout: pipelineLayout,
      vertex: {
        module: vertexShader,
        entryPoint: 'main',
      },
      fragment: {
        module: fragmentShader,
        entryPoint: 'main',
        targets: [{ format: format.value }],
      },
      primitive: {
        topology: 'triangle-list',
      },
    })
  }

  function createUniformBuffer(size: number): GPUBuffer | null {
    if (!device.value) return null

    return device.value.createBuffer({
      size,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    })
  }

  function writeBuffer(buffer: GPUBuffer, data: Float32Array): void {
    if (!device.value) return
    device.value.queue.writeBuffer(buffer, 0, data)
  }

  function destroy(): void {
    if (device.value) {
      device.value.destroy()
      device.value = null
    }
    context.value = null
    shaderCache.clear()
  }

  // Expose for testing
  function getCompilationCount(): number {
    return compilationCount
  }

  function clearCache(): void {
    shaderCache.clear()
    compilationCount = 0
  }

  function getCacheSize(): number {
    return shaderCache.size
  }

  return {
    isSupported,
    device,
    context,
    format,
    error,
    checkSupport,
    initialize,
    createShaderModule,
    createRenderPipeline,
    createUniformBuffer,
    writeBuffer,
    destroy,
    // Testing utilities
    getCompilationCount,
    clearCache,
    getCacheSize,
  }
}

// Export for testing
export { shaderCache, compilationCount }
