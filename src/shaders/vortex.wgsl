// Vortex Shader - Cyberpunk space-time vortex effect
// Modern WGSL with optimized performance for low-light rendering

struct Uniforms {
  time: f32,              // offset 0
  resolutionX: f32,       // offset 4
  resolutionY: f32,       // offset 8
  vortexCenterX: f32,     // offset 12
  vortexCenterY: f32,     // offset 16
  rotationSpeed: f32,     // offset 20
  zoomLevel: f32,         // offset 24
  noiseIntensity: f32,    // offset 28
  distortion: f32,        // offset 32
  colorPrimaryR: f32,     // offset 36
  colorPrimaryG: f32,     // offset 40
  colorPrimaryB: f32,     // offset 44
  colorSecondaryR: f32,   // offset 48
  colorSecondaryG: f32,   // offset 52
  colorSecondaryB: f32,   // offset 56
  _padding: f32,          // offset 60 (padding to 64 bytes)
}

@group(0) @binding(0) var<uniform> u: Uniforms;

// High-quality hash function for noise
fn hash21(p: vec2<f32>) -> f32 {
  var p3 = fract(vec3<f32>(p.x, p.y, p.x) * 0.1031);
  p3 = p3 + dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

fn hash22(p: vec2<f32>) -> vec2<f32> {
  let k = vec2<f32>(0.3183099, 0.3678794);
  var n = p * k + k.yx;
  return fract(16.0 * k * fract(n.x * n.y * (n.x + n.y)));
}

// Simplex-like noise for cyberpunk grain
fn noise(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  
  return mix(
    mix(hash21(i), hash21(i + vec2<f32>(1.0, 0.0)), u.x),
    mix(hash21(i + vec2<f32>(0.0, 1.0)), hash21(i + vec2<f32>(1.0, 1.0)), u.x),
    u.y
  );
}

// Fractal Brownian Motion for complex noise patterns
fn fbm(p: vec2<f32>) -> f32 {
  var value = 0.0;
  var amplitude = 0.5;
  var frequency = 1.0;
  var pos = p;
  
  for (var i = 0; i < 4; i++) {
    value += amplitude * noise(pos * frequency);
    amplitude *= 0.5;
    frequency *= 2.0;
  }
  
  return value;
}

// Vortex distortion function
fn vortexDistortion(uv: vec2<f32>, center: vec2<f32>, time: f32) -> vec2<f32> {
  let delta = uv - center;
  let dist = length(delta);
  let angle = atan2(delta.y, delta.x);
  
  // Spiral effect with zoom influence
  let spiralStrength = (1.0 / (dist + 0.1)) * u.rotationSpeed;
  let spiral = angle + spiralStrength * time * (1.0 + u.zoomLevel * 0.5);
  
  // Pulsating distortion
  let pulse = sin(time * 2.0 + dist * 10.0) * u.distortion * 0.3;
  let newDist = dist * (1.0 - pulse);
  
  return center + vec2<f32>(cos(spiral), sin(spiral)) * newDist;
}

// Event horizon glow
fn eventHorizon(dist: f32, time: f32) -> f32 {
  let horizonRadius = 0.15 * (1.0 - u.zoomLevel * 0.3);
  let glow = smoothstep(horizonRadius + 0.1, horizonRadius, dist);
  let pulse = 0.5 + 0.5 * sin(time * 3.0);
  return glow * (0.8 + 0.2 * pulse);
}

// Spiral arms
fn spiralArms(uv: vec2<f32>, center: vec2<f32>, time: f32) -> f32 {
  let delta = uv - center;
  let dist = length(delta);
  let angle = atan2(delta.y, delta.x);
  
  let arms = 4.0;
  let twist = dist * 8.0 - time * u.rotationSpeed;
  let spiral = sin(angle * arms + twist) * 0.5 + 0.5;
  
  let falloff = smoothstep(0.6, 0.1, dist);
  return spiral * falloff * (1.0 - smoothstep(0.0, 0.2, dist));
}

@fragment
fn main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let center = vec2<f32>(u.vortexCenterX, u.vortexCenterY);
  let time = u.time;
  let colorPrimary = vec3<f32>(u.colorPrimaryR, u.colorPrimaryG, u.colorPrimaryB);
  let colorSecondary = vec3<f32>(u.colorSecondaryR, u.colorSecondaryG, u.colorSecondaryB);
  
  // Apply vortex distortion
  let distortedUV = vortexDistortion(uv, center, time);
  
  // Distance from center
  let dist = length(uv - center);
  let distortedDist = length(distortedUV - center);
  
  // Base dark background (AMOLED black)
  var color = vec3<f32>(0.0, 0.0, 0.0);
  
  // Vortex color gradient (cyan to magenta)
  let colorMix = sin(time * 0.5 + distortedDist * 15.0) * 0.5 + 0.5;
  let vortexColor = mix(colorPrimary, colorSecondary, colorMix);
  
  // Spiral arms contribution
  let arms = spiralArms(uv, center, time);
  color += vortexColor * arms * 0.6;
  
  // Event horizon glow
  let horizon = eventHorizon(dist, time);
  let horizonColor = mix(colorPrimary, vec3<f32>(1.0, 1.0, 1.0), horizon * 0.3);
  color += horizonColor * horizon * 0.4;
  
  // Outer glow rings
  let rings = sin(dist * 30.0 - time * 2.0) * 0.5 + 0.5;
  let ringFalloff = smoothstep(0.8, 0.2, dist) * smoothstep(0.1, 0.2, dist);
  color += vortexColor * rings * ringFalloff * 0.2;
  
  // Dark hole at center (pure black)
  let holeIntensity = smoothstep(0.0, 0.15 * (1.0 - u.zoomLevel * 0.5), dist);
  color *= holeIntensity;
  
  // High-frequency noise overlay (cyberpunk grain)
  let noiseCoord = uv * 200.0 + time * 10.0;
  let grainNoise = noise(noiseCoord) * u.noiseIntensity;
  color += vec3<f32>(grainNoise * 0.5);
  
  // FBM noise for atmosphere
  let atmosphereNoise = fbm(uv * 3.0 + time * 0.1) * 0.1;
  color += vortexColor * atmosphereNoise * (1.0 - dist);
  
  // Zoom effect - increase brightness and saturation during transition
  let zoomBrightness = 1.0 + u.zoomLevel * 0.5;
  color *= zoomBrightness;
  
  // Vignette effect
  let vignette = 1.0 - smoothstep(0.3, 0.9, dist);
  color *= 0.7 + vignette * 0.3;
  
  // Ensure we don't exceed valid color range
  color = clamp(color, vec3<f32>(0.0), vec3<f32>(1.0));
  
  return vec4<f32>(color, 1.0);
}
