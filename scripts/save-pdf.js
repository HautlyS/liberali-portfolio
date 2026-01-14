#!/usr/bin/env node

/**
 * PDF Export Script
 * Captures the portfolio pages and exports them as a PDF
 * 
 * Usage: pnpm run save-pdf
 */

import puppeteer from 'puppeteer'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { existsSync, mkdirSync } from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Configuration
const CONFIG = {
  width: 1920,
  height: 1080,
  baseUrl: 'http://localhost:5173',
  outputDir: join(__dirname, '..', 'exports'),
  captureDelay: 2000, // Wait for shaders to render
}

/**
 * Generate filename with timestamp
 */
function generateFilename() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  
  return `portfolio-${year}-${month}-${day}-${hours}${minutes}${seconds}.pdf`
}

/**
 * Main export function
 */
async function exportPDF() {
  console.log('🚀 Starting PDF export...')
  
  // Ensure output directory exists
  if (!existsSync(CONFIG.outputDir)) {
    mkdirSync(CONFIG.outputDir, { recursive: true })
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--enable-webgpu',
      '--enable-unsafe-webgpu',
      '--use-angle=default',
      `--window-size=${CONFIG.width},${CONFIG.height}`,
    ],
  })

  try {
    const page = await browser.newPage()
    
    await page.setViewport({
      width: CONFIG.width,
      height: CONFIG.height,
      deviceScaleFactor: 1,
    })

    console.log(`📄 Loading ${CONFIG.baseUrl}...`)
    await page.goto(CONFIG.baseUrl, { waitUntil: 'networkidle0' })
    
    // Wait for WebGPU to initialize and render
    console.log('⏳ Waiting for shaders to render...')
    await page.waitForTimeout(CONFIG.captureDelay)

    // Generate PDF
    const filename = generateFilename()
    const outputPath = join(CONFIG.outputDir, filename)

    console.log('📸 Capturing pages...')
    await page.pdf({
      path: outputPath,
      width: CONFIG.width,
      height: CONFIG.height,
      printBackground: true,
      preferCSSPageSize: true,
    })

    console.log(`✅ PDF saved to: ${outputPath}`)
    return outputPath
  } catch (error) {
    console.error('❌ Export failed:', error.message)
    throw error
  } finally {
    await browser.close()
  }
}

// Run if called directly
exportPDF()
  .then(() => process.exit(0))
  .catch(() => process.exit(1))
