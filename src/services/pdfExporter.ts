import type { ExportConfig } from '../types'

// Default export configuration
const DEFAULT_CONFIG: ExportConfig = {
  width: 1920,
  height: 1080,
  quality: 0.95,
  format: 'pdf',
  filename: 'portfolio',
}

// Page definitions for export
export interface PageDefinition {
  id: string
  name: string
  captureDelay?: number // ms to wait before capture
}

const PORTFOLIO_PAGES: PageDefinition[] = [
  { id: 'vortex', name: 'Vortex', captureDelay: 500 },
  { id: 'welcome', name: 'Welcome', captureDelay: 500 },
]

/**
 * Generate filename with timestamp
 * Format: portfolio-YYYY-MM-DD-HHmmss.pdf
 */
export function generateFilename(baseName: string = 'portfolio'): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  
  return `${baseName}-${year}-${month}-${day}-${hours}${minutes}${seconds}.pdf`
}

/**
 * Validate filename matches expected pattern
 */
export function isValidFilename(filename: string): boolean {
  const pattern = /^[\w-]+-\d{4}-\d{2}-\d{2}-\d{6}\.pdf$/
  return pattern.test(filename)
}

/**
 * Capture canvas as image data
 */
export async function captureCanvas(canvas: HTMLCanvasElement): Promise<string> {
  return canvas.toDataURL('image/png', 0.95)
}

/**
 * Calculate average luminance of image data
 */
export function calculateAverageLuminance(imageData: ImageData): number {
  const data = imageData.data
  let totalLuminance = 0
  const pixelCount = data.length / 4

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    // Luminance formula
    totalLuminance += 0.299 * r + 0.587 * g + 0.114 * b
  }

  return totalLuminance / pixelCount
}

/**
 * Check if image preserves dark AMOLED aesthetic
 * Average luminance should be below 10 (on 0-255 scale)
 */
export function preservesDarkAesthetic(imageData: ImageData): boolean {
  const avgLuminance = calculateAverageLuminance(imageData)
  return avgLuminance < 10
}

/**
 * PDF Exporter class
 */
export class PDFExporter {
  private config: ExportConfig
  private pages: PageDefinition[]

  constructor(config: Partial<ExportConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.pages = PORTFOLIO_PAGES
  }

  /**
   * Get number of pages to export
   */
  getPageCount(): number {
    return this.pages.length
  }

  /**
   * Get page definitions
   */
  getPages(): PageDefinition[] {
    return [...this.pages]
  }

  /**
   * Generate export filename
   */
  getFilename(): string {
    return generateFilename(this.config.filename)
  }

  /**
   * Validate export dimensions
   */
  validateDimensions(): boolean {
    return this.config.width >= 1920 && this.config.height >= 1080
  }

  /**
   * Export portfolio to PDF
   * This is a placeholder - actual implementation requires browser environment
   */
  async exportPortfolio(): Promise<Blob> {
    // Dynamic import for browser-only modules
    const { jsPDF } = await import('jspdf')
    const html2canvas = (await import('html2canvas')).default

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'px',
      format: [this.config.width, this.config.height],
    })

    const appElement = document.getElementById('app')
    if (!appElement) {
      throw new Error('App element not found')
    }

    // Capture current page
    const canvas = await html2canvas(appElement, {
      width: this.config.width,
      height: this.config.height,
      backgroundColor: '#000000',
      scale: 1,
    })

    const imgData = canvas.toDataURL('image/png', this.config.quality)
    pdf.addImage(imgData, 'PNG', 0, 0, this.config.width, this.config.height)

    // Return as blob
    return pdf.output('blob')
  }

  /**
   * Save PDF to file
   */
  async savePDF(): Promise<string> {
    const blob = await this.exportPortfolio()
    const filename = this.getFilename()
    
    // Create download link
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    return filename
  }
}

// Export singleton instance
export const pdfExporter = new PDFExporter()
