# Design Document: Interactive Portfolio

## Overview

Este documento detalha a arquitetura técnica do portfólio interativo cyberpunk, incluindo a estrutura de componentes Vue.js 3, implementação de shaders WGSL para WebGPU, sistema de transições cinematográficas e módulo de exportação PDF.

A aplicação utiliza uma arquitetura baseada em composição Vue 3 com Composition API, renderização WebGPU para efeitos visuais de alta performance, e Tailwind CSS para estilização consistente.

## Architecture

```mermaid
graph TB
    subgraph "Vue.js Application"
        App[App.vue]
        Router[Vue Router]
        PageManager[Page Manager]
    end
    
    subgraph "Pages"
        VortexPage[Vortex Page]
        WelcomePage[Welcome Page]
    end
    
    subgraph "WebGPU Rendering"
        GPUContext[GPU Context Manager]
        VortexShader[Vortex WGSL Shader]
        LightCrackShader[Light Crack WGSL Shader]
        NoiseShader[Noise Generator Shader]
    end
    
    subgraph "Transition System"
        TransitionController[Transition Controller]
        CameraSystem[Camera System]
        EasingFunctions[Easing Functions]
    end
    
    subgraph "Export System"
        PDFExporter[PDF Exporter]
        CanvasCapture[Canvas Capture]
        PageRenderer[Page Renderer]
    end
    
    App --> Router
    Router --> PageManager
    PageManager --> VortexPage
    PageManager --> WelcomePage
    
    VortexPage --> GPUContext
    WelcomePage --> GPUContext
    
    GPUContext --> VortexShader
    GPUContext --> LightCrackShader
    GPUContext --> NoiseShader
    
    PageManager --> TransitionController
    TransitionController --> CameraSystem
    TransitionController --> EasingFunctions
    
    PDFExporter --> CanvasCapture
    CanvasCapture --> PageRenderer
```

## Components and Interfaces

### GPU Context Manager

```typescript
interface GPUContextManager {
  device: GPUDevice | null;
  context: GPUCanvasContext | null;
  format: GPUTextureFormat;
  
  initialize(canvas: HTMLCanvasElement): Promise<boolean>;
  createShaderModule(code: string): GPUShaderModule;
  createRenderPipeline(config: PipelineConfig): GPURenderPipeline;
  render(pipeline: GPURenderPipeline, uniforms: Float32Array): void;
  destroy(): void;
}

interface PipelineConfig {
  vertexShader: string;
  fragmentShader: string;
  uniforms: UniformDescriptor[];
}

interface UniformDescriptor {
  name: string;
  type: 'f32' | 'vec2' | 'vec3' | 'vec4' | 'mat4';
  binding: number;
}
```

### Page Transition System

```typescript
interface TransitionController {
  currentPage: PageType;
  isTransitioning: boolean;
  transitionProgress: number;
  
  startTransition(from: PageType, to: PageType): void;
  updateTransition(deltaTime: number): void;
  getTransitionUniforms(): TransitionUniforms;
}

interface TransitionUniforms {
  progress: number;      // 0.0 - 1.0
  zoomLevel: number;     // Camera zoom multiplier
  rotationSpeed: number; // Vortex rotation acceleration
  distortion: number;    // Shader distortion intensity
}

interface CameraSystem {
  position: Vec3;
  target: Vec3;
  fov: number;
  
  zoomTo(target: Vec3, duration: number, easing: EasingFunction): void;
  update(deltaTime: number): void;
  getViewMatrix(): Mat4;
}

type EasingFunction = (t: number) => number;
type PageType = 'vortex' | 'welcome';
```

### PDF Export System

```typescript
interface PDFExporter {
  exportPortfolio(): Promise<Blob>;
  capturePage(pageId: string): Promise<ImageData>;
  generatePDF(pages: ImageData[]): Promise<Blob>;
}

interface ExportConfig {
  width: number;        // 1920
  height: number;       // 1080
  quality: number;      // 0.95
  format: 'pdf';
  filename: string;
}
```

## Data Models

### Shader Uniform Buffers

```typescript
interface VortexUniforms {
  time: number;
  resolution: [number, number];
  mousePosition: [number, number];
  noiseIntensity: number;
  vortexCenter: [number, number];
  vortexRadius: number;
  rotationSpeed: number;
  zoomLevel: number;
  colorPrimary: [number, number, number];   // Cyan accent
  colorSecondary: [number, number, number]; // Magenta accent
}

interface LightCrackUniforms {
  time: number;
  resolution: [number, number];
  crackOrigin: [number, number];
  crackIntensity: number;
  glowRadius: number;
  particleCount: number;
  fireIntensity: number;
  colorGlow: [number, number, number];
}

interface PageState {
  id: PageType;
  isActive: boolean;
  shaderUniforms: VortexUniforms | LightCrackUniforms;
  transitionState: 'idle' | 'entering' | 'exiting';
}
```

### Application State

```typescript
interface AppState {
  currentPage: PageType;
  pages: Map<PageType, PageState>;
  gpuSupported: boolean;
  isExporting: boolean;
  transitionController: TransitionController;
}
```

## WGSL Shader Implementations

### Vortex Shader (Fragment)

```wgsl
struct Uniforms {
  time: f32,
  resolution: vec2<f32>,
  vortexCenter: vec2<f32>,
  rotationSpeed: f32,
  zoomLevel: f32,
  noiseIntensity: f32,
}

@group(0) @binding(0) var<uniform> u: Uniforms;

// Simplex noise function for cyberpunk grain
fn hash(p: vec2<f32>) -> f32 {
  return fract(sin(dot(p, vec2<f32>(127.1, 311.7))) * 43758.5453);
}

fn noise(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2<f32>(1.0, 0.0)), u.x),
    mix(hash(i + vec2<f32>(0.0, 1.0)), hash(i + vec2<f32>(1.0, 1.0)), u.x),
    u.y
  );
}

fn vortexDistortion(uv: vec2<f32>, center: vec2<f32>, time: f32) -> vec2<f32> {
  let delta = uv - center;
  let dist = length(delta);
  let angle = atan2(delta.y, delta.x);
  let spiral = angle + (1.0 / (dist + 0.1)) * u.rotationSpeed * time;
  let newDist = dist * (1.0 - 0.3 * sin(time * 2.0 + dist * 10.0));
  return center + vec2<f32>(cos(spiral), sin(spiral)) * newDist;
}

@fragment
fn main(@location(0) fragCoord: vec2<f32>) -> @location(0) vec4<f32> {
  let uv = fragCoord / u.resolution;
  let center = u.vortexCenter;
  
  // Apply vortex distortion
  let distortedUV = vortexDistortion(uv, center, u.time);
  
  // Distance from center for vortex effect
  let dist = length(uv - center);
  
  // Vortex color gradient (dark to cyan/magenta)
  let vortexColor = mix(
    vec3<f32>(0.0, 0.8, 1.0),  // Cyan
    vec3<f32>(1.0, 0.0, 0.8),  // Magenta
    sin(u.time + dist * 10.0) * 0.5 + 0.5
  );
  
  // Dark hole at center
  let holeIntensity = smoothstep(0.0, 0.3, dist);
  
  // Noise overlay
  let noiseVal = noise(uv * 200.0 + u.time * 10.0) * u.noiseIntensity;
  
  // Final color
  let finalColor = vortexColor * holeIntensity * (0.3 + dist * 0.7);
  return vec4<f32>(finalColor + noiseVal, 1.0);
}
```

### Light Crack Shader (Fragment)

```wgsl
struct Uniforms {
  time: f32,
  resolution: vec2<f32>,
  crackOrigin: vec2<f32>,
  crackIntensity: f32,
  glowRadius: f32,
}

@group(0) @binding(0) var<uniform> u: Uniforms;

fn random(st: vec2<f32>) -> f32 {
  return fract(sin(dot(st, vec2<f32>(12.9898, 78.233))) * 43758.5453123);
}

fn crackPattern(uv: vec2<f32>, origin: vec2<f32>, time: f32) -> f32 {
  let delta = uv - origin;
  let angle = atan2(delta.y, delta.x);
  let dist = length(delta);
  
  // Create branching crack pattern
  let branches = 5.0;
  let branchAngle = floor(angle * branches / 3.14159) / branches * 3.14159;
  let crackLine = abs(angle - branchAngle);
  
  // Crack width decreases with distance
  let crackWidth = 0.02 / (dist + 0.1);
  let crack = smoothstep(crackWidth, 0.0, crackLine);
  
  // Animate crack growth
  let growth = smoothstep(0.0, dist, time * 0.5);
  
  return crack * growth * (1.0 - dist);
}

fn fireParticle(uv: vec2<f32>, time: f32) -> vec3<f32> {
  let noise = random(uv + time);
  let fire = vec3<f32>(1.0, 0.5 + noise * 0.3, 0.1);
  return fire * noise * 0.5;
}

@fragment
fn main(@location(0) fragCoord: vec2<f32>) -> @location(0) vec4<f32> {
  let uv = fragCoord / u.resolution;
  let origin = u.crackOrigin;
  
  // Crack pattern
  let crack = crackPattern(uv, origin, u.time);
  
  // Glow effect around cracks
  let dist = length(uv - origin);
  let glow = exp(-dist * 3.0) * u.glowRadius;
  
  // Light color (warm white to orange)
  let lightColor = vec3<f32>(1.0, 0.9, 0.7);
  let crackColor = lightColor * crack * u.crackIntensity;
  
  // Fire particles along cracks
  let fire = fireParticle(uv, u.time) * crack;
  
  // Ambient glow
  let ambientGlow = lightColor * glow * 0.3;
  
  // Dark background
  let bgColor = vec3<f32>(0.0, 0.0, 0.0);
  
  let finalColor = bgColor + crackColor + fire + ambientGlow;
  return vec4<f32>(finalColor, 1.0);
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Input Events Trigger Page Transition

*For any* user input event (click or keypress) on the Vortex page, the transition system should initiate a transition to the Welcome page, setting `isTransitioning` to true and `transitionProgress` to 0.

**Validates: Requirements 2.1, 2.2**

### Property 2: Transition Duration Within Bounds

*For any* transition from Vortex to Welcome page, the total duration should be between 1.5 and 2.5 seconds, measured from `transitionProgress = 0` to `transitionProgress = 1`.

**Validates: Requirements 2.3**

### Property 3: Transition Uniforms Increase With Progress

*For any* transition progress value `p` where `0 < p < 1`, the shader uniforms `rotationSpeed` and `distortion` should be greater than their values at progress `0`, following a monotonically increasing relationship.

**Validates: Requirements 2.4**

### Property 4: Transition Completion Changes Page

*For any* transition that reaches `transitionProgress = 1.0`, the `currentPage` state should change from 'vortex' to 'welcome', and `isTransitioning` should become false.

**Validates: Requirements 2.5**

### Property 5: Easing Function Mathematical Properties

*For any* easing function `f` used in the transition system, `f(0) = 0`, `f(1) = 1`, and for all `t` in `[0, 1]`, `f(t)` should be in `[0, 1]`.

**Validates: Requirements 2.6**

### Property 6: PDF Exporter Captures All Pages

*For any* portfolio with `n` pages, the PDF exporter should produce a document with exactly `n` pages, each corresponding to a portfolio page.

**Validates: Requirements 4.1**

### Property 7: PDF Resolution Minimum

*For any* page captured by the PDF exporter, the image dimensions should be at least 1920 pixels wide and 1080 pixels tall.

**Validates: Requirements 4.2**

### Property 8: PDF Preserves Dark Aesthetic

*For any* page captured by the PDF exporter, the average pixel luminance of the background regions should be below 10 (on a 0-255 scale), preserving the AMOLED dark aesthetic.

**Validates: Requirements 4.3**

### Property 9: PDF Proper Pagination

*For any* multi-page PDF export, each page should be a separate PDF page with no content overflow between pages.

**Validates: Requirements 4.4**

### Property 10: PDF Filename Contains Timestamp

*For any* PDF export, the generated filename should match the pattern `portfolio-YYYY-MM-DD-HHmmss.pdf` where the timestamp reflects the export time.

**Validates: Requirements 4.5**

### Property 11: Shader Caching Efficiency

*For any* shader that has been compiled once, subsequent requests for the same shader should return the cached version without recompilation, verified by compilation count remaining constant.

**Validates: Requirements 5.5**

### Property 12: Background Color AMOLED Black

*For any* page in the portfolio, the primary background color should be pure black (#000000) to optimize for AMOLED displays.

**Validates: Requirements 6.2**

### Property 13: Text Contrast Accessibility

*For any* text element displayed on the portfolio, the contrast ratio between text color and background should be at least 4.5:1 (WCAG AA standard).

**Validates: Requirements 6.4**



## Error Handling

### WebGPU Initialization Errors

```typescript
enum GPUError {
  NOT_SUPPORTED = 'WebGPU is not supported in this browser',
  ADAPTER_NOT_FOUND = 'No suitable GPU adapter found',
  DEVICE_LOST = 'GPU device was lost during operation',
  SHADER_COMPILATION = 'Shader compilation failed',
  OUT_OF_MEMORY = 'GPU out of memory',
}

interface ErrorHandler {
  handleGPUError(error: GPUError): void;
  showFallbackUI(): void;
  logError(error: Error, context: string): void;
}
```

### Graceful Degradation Strategy

1. **WebGPU Not Supported**: Display static fallback with CSS animations
2. **Shader Compilation Error**: Log error, show simplified version
3. **Device Lost**: Attempt reconnection, show loading state
4. **PDF Export Failure**: Show error message, offer retry

### Error Recovery Flow

```mermaid
graph TD
    A[Error Detected] --> B{Error Type}
    B -->|WebGPU Not Supported| C[Show Fallback UI]
    B -->|Shader Error| D[Log & Use Fallback Shader]
    B -->|Device Lost| E[Attempt Reconnect]
    B -->|Export Error| F[Show Retry Dialog]
    
    E -->|Success| G[Resume Normal Operation]
    E -->|Failure| C
```

## Testing Strategy

### Unit Tests

Unit tests will cover:
- Easing function calculations
- Transition state management
- PDF filename generation
- Color contrast calculations
- Shader uniform calculations

### Property-Based Tests

Using **fast-check** library for TypeScript property-based testing.

Each property test will:
- Run minimum 100 iterations
- Generate random valid inputs
- Verify the property holds for all generated cases
- Tag tests with design document property references

**Test Configuration:**
```typescript
import fc from 'fast-check';

// Minimum 100 iterations per property
const propertyConfig = { numRuns: 100 };
```

**Property Test Annotations:**
Each test will include a comment referencing the design property:
```typescript
// Feature: interactive-portfolio, Property 5: Easing Function Mathematical Properties
// Validates: Requirements 2.6
```

### Integration Tests

- Full page transition flow
- PDF export end-to-end
- WebGPU initialization and rendering

### Test File Structure

```
src/
├── composables/
│   ├── useTransition.ts
│   ├── useTransition.test.ts
│   └── useTransition.property.test.ts
├── utils/
│   ├── easing.ts
│   ├── easing.test.ts
│   └── easing.property.test.ts
├── services/
│   ├── pdfExporter.ts
│   ├── pdfExporter.test.ts
│   └── pdfExporter.property.test.ts
└── shaders/
    ├── vortex.wgsl
    └── lightCrack.wgsl
```
