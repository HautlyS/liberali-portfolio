// Color utilities for AMOLED theme validation

export const AMOLED_BLACK = '#000000'
export const AMOLED_BLACK_RGB = { r: 0, g: 0, b: 0 }

/**
 * Parse hex color to RGB
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null
}

/**
 * Convert RGB to hex
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('')
}

/**
 * Check if a color is pure AMOLED black
 */
export function isAmoledBlack(color: string | { r: number; g: number; b: number }): boolean {
  if (typeof color === 'string') {
    const rgb = hexToRgb(color)
    if (!rgb) return false
    return rgb.r === 0 && rgb.g === 0 && rgb.b === 0
  }
  return color.r === 0 && color.g === 0 && color.b === 0
}

/**
 * Calculate relative luminance (WCAG formula)
 */
export function getRelativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map(c => {
    c = c / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

/**
 * Calculate contrast ratio between two colors (WCAG)
 */
export function getContrastRatio(
  color1: { r: number; g: number; b: number },
  color2: { r: number; g: number; b: number }
): number {
  const l1 = getRelativeLuminance(color1.r, color1.g, color1.b)
  const l2 = getRelativeLuminance(color2.r, color2.g, color2.b)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Check if contrast ratio meets WCAG AA standard (4.5:1 for normal text)
 */
export function meetsWcagAA(
  foreground: { r: number; g: number; b: number },
  background: { r: number; g: number; b: number }
): boolean {
  return getContrastRatio(foreground, background) >= 4.5
}

/**
 * Check if contrast ratio meets WCAG AAA standard (7:1 for normal text)
 */
export function meetsWcagAAA(
  foreground: { r: number; g: number; b: number },
  background: { r: number; g: number; b: number }
): boolean {
  return getContrastRatio(foreground, background) >= 7
}

/**
 * Calculate average luminance of pixel data
 */
export function getAverageLuminance(pixels: Uint8ClampedArray): number {
  let totalLuminance = 0
  const pixelCount = pixels.length / 4

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i]
    const g = pixels[i + 1]
    const b = pixels[i + 2]
    // Simple luminance formula
    totalLuminance += (0.299 * r + 0.587 * g + 0.114 * b)
  }

  return totalLuminance / pixelCount
}
