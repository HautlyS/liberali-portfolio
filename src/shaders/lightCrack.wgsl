// Light Crack Shader - Ethereal light cracks with fire particles
// Modern WGSL with glow effects and energy particles

struct Uniforms {
  time: f32,              // offset 0
  resolutionX: f32,       // offset 4
  resolutionY: f32,       // offset 8
  crackOriginX: f32,      // offset 12
  crackOriginY: f32,      // offset 16
  crackIntensity: f32,    // offset 20
  glowRadius: f32,        // offset 24
  fireIntensity: f32,     // offset 28
  colorGlowR: f32,        // offset 32
  colorGlowG: f32,        // offset 36
  colorGlowB: f32,        // offset 40
  _padding: f32,          // offset 44 (padding to 48 bytes)
}

@group(0) @binding(0) var<uniform> u: Uniforms;

// High-quality random functions
fn hash21(p: vec2<f32>) -> f32 {
  var p3 = fract(vec3<f32>(p.x, p.y, p.x) * 0.1031);
  p3 = p3 + dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

fn hash22(p: vec2<f32>) -> vec2<f32> {
  var p3 = fract(vec3<f32>(p.x, p.y, p.x) * vec3<f32>(0.1031, 0.1030, 0.0973));
  p3 = p3 + dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

// Smooth noise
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

// Fractal noise for organic patterns
fn fbm(p: vec2<f32>) -> f32 {
  var value = 0.0;
  var amplitude = 0.5;
  var pos = p;
  
  for (var i = 0; i < 5; i++) {
    value += amplitude * noise(pos);
    pos *= 2.0;
    amplitude *= 0.5;
  }
  
  return value;
}

// Create branching crack pattern
fn crackPattern(uv: vec2<f32>, origin: vec2<f32>, time: f32) -> f32 {
  let delta = uv - origin;
  let dist = length(delta);
  let angle = atan2(delta.y, delta.x);
  
  // Number of main crack branches
  let branches = 7.0;
  
  // Create angular segments for branches
  let segmentAngle = 3.14159 * 2.0 / branches;
  let branchIndex = floor((angle + 3.14159) / segmentAngle);
  let branchAngle = branchIndex * segmentAngle - 3.14159;
  
  // Distance from nearest branch line
  let angleDiff = abs(angle - branchAngle);
  let altAngleDiff = abs(angle - branchAngle - segmentAngle);
  let minAngleDiff = min(angleDiff, altAngleDiff);
  
  // Crack width varies with distance (thinner at edges)
  let baseWidth = 0.015;
  let widthFalloff = 1.0 / (dist * 3.0 + 0.5);
  let crackWidth = baseWidth * widthFalloff;
  
  // Add noise to crack edges for organic look
  let edgeNoise = fbm(uv * 20.0 + time * 0.5) * 0.02;
  
  // Main crack line
  let crack = smoothstep(crackWidth + edgeNoise, 0.0, minAngleDiff * dist);
  
  // Animate crack growth from center
  let growthSpeed = 0.8;
  let maxDist = time * growthSpeed;
  let growth = smoothstep(maxDist, maxDist - 0.1, dist);
  
  // Secondary micro-cracks
  let microCrackNoise = noise(uv * 50.0 + time);
  let microCracks = smoothstep(0.7, 0.9, microCrackNoise) * 0.3;
  
  return (crack + microCracks * crack) * growth;
}

// Glow effect around cracks
fn glowEffect(uv: vec2<f32>, origin: vec2<f32>, crackValue: f32, time: f32) -> f32 {
  let dist = length(uv - origin);
  
  // Central glow
  let centralGlow = exp(-dist * 4.0) * u.glowRadius;
  
  // Crack-following glow
  let crackGlow = crackValue * 2.0 * exp(-dist * 2.0);
  
  // Pulsating effect
  let pulse = 0.8 + 0.2 * sin(time * 2.0);
  
  return (centralGlow + crackGlow) * pulse;
}

// Fire/energy particles along cracks
fn fireParticles(uv: vec2<f32>, origin: vec2<f32>, crackValue: f32, time: f32) -> vec3<f32> {
  var fire = vec3<f32>(0.0);
  
  // Multiple particle layers
  for (var i = 0; i < 3; i++) {
    let layerOffset = f32(i) * 0.3;
    let particleUV = uv * (10.0 + f32(i) * 5.0);
    
    // Animated particle positions
    let particleTime = time * (1.0 + f32(i) * 0.5) + layerOffset;
    let particleNoise = hash22(floor(particleUV) + particleTime * 0.1);
    
    // Particle intensity based on crack proximity
    let particleIntensity = crackValue * particleNoise.x;
    
    // Rising motion
    let rise = fract(particleNoise.y + particleTime * 0.3);
    let riseFade = rise * (1.0 - rise) * 4.0;
    
    // Fire colors (orange to yellow)
    let fireColor = mix(
      vec3<f32>(1.0, 0.3, 0.0),  // Orange
      vec3<f32>(1.0, 0.8, 0.2),  // Yellow
      particleNoise.x
    );
    
    fire += fireColor * particleIntensity * riseFade * u.fireIntensity;
  }
  
  return fire;
}

// Energy sparks
fn energySparks(uv: vec2<f32>, time: f32) -> f32 {
  let sparkUV = uv * 30.0;
  let sparkNoise = hash21(floor(sparkUV) + floor(time * 10.0));
  
  // Sparse bright sparks
  let spark = step(0.98, sparkNoise);
  let sparkFade = fract(time * 5.0 + sparkNoise);
  
  return spark * sparkFade * (1.0 - sparkFade) * 4.0;
}

@fragment
fn main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let origin = vec2<f32>(u.crackOriginX, u.crackOriginY);
  let time = u.time;
  let colorGlow = vec3<f32>(u.colorGlowR, u.colorGlowG, u.colorGlowB);
  
  // Pure black background (AMOLED)
  var color = vec3<f32>(0.0, 0.0, 0.0);
  
  // Calculate crack pattern
  let crack = crackPattern(uv, origin, time);
  
  // Glow effect
  let glow = glowEffect(uv, origin, crack, time);
  
  // Light color (warm white with slight gold tint)
  let lightColor = colorGlow;
  
  // Apply crack lighting
  let crackLight = lightColor * crack * u.crackIntensity;
  color += crackLight;
  
  // Apply glow
  let glowColor = lightColor * glow * 0.5;
  color += glowColor;
  
  // Fire particles
  let fire = fireParticles(uv, origin, crack, time);
  color += fire;
  
  // Energy sparks
  let sparks = energySparks(uv, time) * crack;
  color += vec3<f32>(1.0, 0.9, 0.7) * sparks;
  
  // Ambient light bleeding from cracks
  let dist = length(uv - origin);
  let ambientBleed = exp(-dist * 2.0) * 0.05;
  color += lightColor * ambientBleed;
  
  // Subtle vignette
  let vignette = 1.0 - smoothstep(0.3, 0.9, dist);
  color *= 0.8 + vignette * 0.2;
  
  // HDR-like bloom simulation
  let brightness = dot(color, vec3<f32>(0.299, 0.587, 0.114));
  if (brightness > 0.8) {
    color += (color - 0.8) * 0.5;
  }
  
  // Clamp to valid range
  color = clamp(color, vec3<f32>(0.0), vec3<f32>(1.0));
  
  return vec4<f32>(color, 1.0);
}
