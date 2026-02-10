#!/usr/bin/env node

import puppeteer from 'puppeteer'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { existsSync, mkdirSync, writeFileSync } from 'fs'
import { PDFDocument } from 'pdf-lib'
import { spawn, execSync } from 'child_process'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')

const CONFIG = {
  width: 1920,
  height: 1080,
  outputDir: join(rootDir, 'exports'),
}

async function waitForServer(url, maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(url, { method: 'HEAD' })
      if (res.ok) return true
    } catch {}
    await new Promise(r => setTimeout(r, 500))
  }
  return false
}

async function exportPDF() {
  console.log('🚀 Starting PDF export...')
  
  let serverUrl = null
  let previewServer = null
  
  // Try existing servers first
  for (const url of ['http://localhost:5173', 'http://localhost:4173']) {
    if (await waitForServer(url, 3)) {
      serverUrl = url
      console.log(`📡 Using existing server at ${url}`)
      break
    }
  }
  
  // Start preview server if none found
  if (!serverUrl) {
    console.log('📦 Building project...')
    execSync('pnpm build', { cwd: rootDir, stdio: 'inherit' })
    
    console.log('🌐 Starting preview server...')
    previewServer = spawn('pnpm', ['preview', '--port', '4173'], {
      cwd: rootDir,
      stdio: 'pipe',
    })
    
    serverUrl = 'http://localhost:4173'
    if (!await waitForServer(serverUrl, 30)) {
      throw new Error('Preview server failed to start')
    }
    console.log('✓ Server ready')
  }

  if (!existsSync(CONFIG.outputDir)) {
    mkdirSync(CONFIG.outputDir, { recursive: true })
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  })

  const screenshots = []
  const delay = (ms) => new Promise(r => setTimeout(r, ms))

  try {
    const page = await browser.newPage()
    await page.setViewport({ width: CONFIG.width, height: CONFIG.height })

    const capture = async (name) => {
      await delay(2000)
      // Hide settings gear and back button before capture
      await page.evaluate(() => {
        document.querySelectorAll('.settings-container, .cyber-btn-small').forEach(el => {
          el.style.display = 'none'
        })
      })
      await delay(100)
      const buffer = await page.screenshot({ type: 'png' })
      // Restore visibility
      await page.evaluate(() => {
        document.querySelectorAll('.settings-container, .cyber-btn-small').forEach(el => {
          el.style.display = ''
        })
      })
      screenshots.push(buffer)
      console.log(`📸 ${name}`)
    }

    // 1. Vortex
    console.log('📄 Loading portfolio...')
    await page.goto(serverUrl, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await delay(3000) // Wait for WebGPU/shaders
    await capture('Vortex Intro')

    // 2. Welcome - press key
    await page.keyboard.press('Space')
    await delay(3000)
    await capture('Welcome')

    // 3. Menu - click Acessar
    const acessarClicked = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'))
      for (const btn of buttons) {
        if (btn.textContent?.includes('Acessar')) {
          btn.click()
          return true
        }
      }
      return false
    })
    console.log('  → Acessar clicked:', acessarClicked)
    await delay(2500)
    await capture('Menu')

    // 4. Subpages
    const pages = [
      { emoji: '🎨', name: 'Gallery' },
      { emoji: '📚', name: 'Studies' },
      { emoji: '💡', name: 'Projects' },
      { emoji: '📬', name: 'Contact' },
    ]

    for (const { emoji, name } of pages) {
      // Click subpage button from menu
      const clicked = await page.evaluate((e) => {
        const buttons = Array.from(document.querySelectorAll('button'))
        for (const btn of buttons) {
          if (btn.textContent?.includes(e)) {
            btn.click()
            return { found: true, text: btn.textContent?.trim() }
          }
        }
        return { found: false, buttons: buttons.map(b => b.textContent?.trim().slice(0, 30)) }
      }, emoji)

      console.log(`  → ${name}:`, clicked)

      if (clicked.found) {
        await delay(2000)
        await capture(name)
        
        // Go back to menu - find the back button (cyber-btn-small at top-left)
        const backResult = await page.evaluate(() => {
          const backBtn = document.querySelector('.cyber-btn-small')
          if (backBtn) {
            backBtn.click()
            return true
          }
          return false
        })
        console.log(`  ← Back:`, backResult)
        await delay(1500)
      }
    }

    // Create PDF
    console.log('\n📑 Creating PDF...')
    const pdfDoc = await PDFDocument.create()
    
    for (const buffer of screenshots) {
      const img = await pdfDoc.embedPng(buffer)
      const pdfPage = pdfDoc.addPage([CONFIG.width, CONFIG.height])
      pdfPage.drawImage(img, { x: 0, y: 0, width: CONFIG.width, height: CONFIG.height })
    }

    const pdfBytes = await pdfDoc.save()
    const date = new Date().toISOString().slice(0, 10)
    const outputPath = join(CONFIG.outputDir, `portfolio-${date}.pdf`)
    writeFileSync(outputPath, pdfBytes)

    console.log(`✅ PDF saved: ${outputPath}`)
    console.log(`📄 Total pages: ${screenshots.length}`)
  } finally {
    await browser.close()
    if (previewServer) previewServer.kill()
  }
}

exportPDF()
  .then(() => process.exit(0))
  .catch((e) => { console.error('❌', e.message); process.exit(1) })
