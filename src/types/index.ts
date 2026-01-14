// Page types
export type PageType = 'vortex' | 'welcome'

// Transition states
export type TransitionState = 'idle' | 'entering' | 'exiting'

// Easing function type
export type EasingFunction = (t: number) => number

// Vector types
export type Vec2 = [number, number]
export type Vec3 = [number, number, number]
export type Vec4 = [number, number, number, number]

// Shader uniform interfaces
export interface VortexUniforms {
  time: number
  resolution: Vec2
  mousePosition: Vec2
  noiseIntensity: number
  vortexCenter: Vec2
  vortexRadius: number
  rotationSpeed: number
  zoomLevel: number
  distortion: number
  colorPrimary: Vec3   // Cyan accent
  colorSecondary: Vec3 // Magenta accent
}

export interface LightCrackUniforms {
  time: number
  resolution: Vec2
  crackOrigin: Vec2
  crackIntensity: number
  glowRadius: number
  particleCount: number
  fireIntensity: number
  colorGlow: Vec3
}

// Page state
export interface PageState {
  id: PageType
  isActive: boolean
  shaderUniforms: VortexUniforms | LightCrackUniforms
  transitionState: TransitionState
}

// Transition uniforms for shader communication
export interface TransitionUniforms {
  progress: number      // 0.0 - 1.0
  zoomLevel: number     // Camera zoom multiplier
  rotationSpeed: number // Vortex rotation acceleration
  distortion: number    // Shader distortion intensity
}

// GPU Pipeline configuration
export interface PipelineConfig {
  vertexShader: string
  fragmentShader: string
  uniforms: UniformDescriptor[]
}

export interface UniformDescriptor {
  name: string
  type: 'f32' | 'vec2' | 'vec3' | 'vec4' | 'mat4'
  binding: number
}

// Camera system
export interface CameraState {
  position: Vec3
  target: Vec3
  fov: number
}

// PDF Export configuration
export interface ExportConfig {
  width: number        // 1920
  height: number       // 1080
  quality: number      // 0.95
  format: 'pdf'
  filename: string
}

// Application state
export interface AppState {
  currentPage: PageType
  pages: Map<PageType, PageState>
  gpuSupported: boolean
  isExporting: boolean
}

// GPU Error types
export enum GPUError {
  NOT_SUPPORTED = 'WebGPU is not supported in this browser',
  ADAPTER_NOT_FOUND = 'No suitable GPU adapter found',
  DEVICE_LOST = 'GPU device was lost during operation',
  SHADER_COMPILATION = 'Shader compilation failed',
  OUT_OF_MEMORY = 'GPU out of memory',
}
