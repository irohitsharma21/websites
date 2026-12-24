#!/usr/bin/env node
// Frame-rate check in real Chrome with the GPU: scroll the whole page at a steady pace and time every frame.
//   node scripts/fps.mjs <slug> [--paths /] [--url https://live-site]
// Two passes: desktop 1440px at full speed (target: 60 fps), and phone 390px with 4x CPU slowdown
// (target: no visible stutter = 95% of frames under 34 ms and almost none over 50 ms).
import { parseArgs, sleep, acquireLock } from './lib.mjs'
import { launchChrome, readWebGL, VIEWPORTS } from './browser.mjs'
import { serveSlug } from './serve.mjs'

const args = parseArgs()
const slug = args._[0]
if (!slug) {
  console.error('usage: node scripts/fps.mjs <slug> [--paths /] [--url …]')
  process.exit(2)
}
const paths = String(args.paths ?? '/').split(',')
const server = args.url ? { url: String(args.url).replace(/\/$/, ''), close: async () => {} } : await serveSlug(slug)
const release = await acquireLock('lighthouse')
const browser = await launchChrome()
let bad = false
try {
  for (const p of paths) {
    for (const mode of [
      { name: 'desktop 1440, full speed', vp: VIEWPORTS[1440], throttle: 1 },
      { name: 'phone 390, 4x CPU slowdown', vp: VIEWPORTS[390], throttle: 4 },
    ]) {
      const context = await browser.newContext({ viewport: { width: mode.vp.width, height: mode.vp.height }, deviceScaleFactor: mode.vp.isMobile ? 2 : 1, isMobile: Boolean(mode.vp.isMobile), hasTouch: Boolean(mode.vp.hasTouch), ...(mode.vp.userAgent ? { userAgent: mode.vp.userAgent } : {}) })
      const page = await context.newPage()
      await page.goto(server.url + p, { waitUntil: 'load', timeout: 45000 })
      await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {})
      await sleep(2000)
      const gl = await page.evaluate(readWebGL)
      const cdp = await context.newCDPSession(page)
      if (mode.throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: mode.throttle })
      const result = await page.evaluate(
        () =>
          new Promise((resolve) => {
            const max = Math.max(0, document.documentElement.scrollHeight - innerHeight)
            const pxPerSec = 1100
            const dts = []
            let last = performance.now()
            const start = last
            const duration = Math.min(24000, Math.max(2500, (max / pxPerSec) * 1000))
            function tick(now) {
              dts.push(now - last)
              last = now
              const t = Math.min(1, (now - start) / duration)
              window.scrollTo({ top: max * t, behavior: 'instant' })
              if (t < 1) requestAnimationFrame(tick)
              else resolve({ dts: dts.slice(1), max, duration })
            }
            requestAnimationFrame(tick)
          }),
      )
      const d = result.dts.slice().sort((a, b) => a - b)
      const avg = d.reduce((s, x) => s + x, 0) / Math.max(1, d.length)
      const p95 = d[Math.floor(d.length * 0.95)] ?? 0
      const over34 = d.filter((x) => x > 34).length
      const over50 = d.filter((x) => x > 50).length
      const fps = 1000 / avg
      const ok = mode.throttle > 1 ? p95 <= 34 && over50 / d.length <= 0.02 : fps >= 57 && p95 <= 20
      if (!ok) bad = true
      console.log(`${p}  ${mode.name.padEnd(28)} avg ${fps.toFixed(1)} fps   95% of frames ≤ ${p95.toFixed(1)} ms   >34ms: ${over34}   >50ms: ${over50}   worst ${d[d.length - 1]?.toFixed(0)} ms   (${d.length} frames over ${result.max}px)   ${ok ? 'SMOOTH' : 'STUTTER'}${gl.software ? '   ⚠ SOFTWARE WebGL' : ''}`)
      await context.close()
    }
  }
} finally {
  await browser.close()
  release()
  await server.close()
}
process.exit(bad ? 1 : 0)
