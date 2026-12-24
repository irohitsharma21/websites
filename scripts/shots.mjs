#!/usr/bin/env node
// Look at a site the way a visitor does, in real Chrome with the GPU, at phone / tablet / laptop / desktop widths.
//   node scripts/shots.mjs <slug> [--paths /,/book/] [--widths 390,768,1440,1920] [--frames 7]
//                                 [--url https://live-site] [--script apps/<slug>/shots.script.mjs] [--headed]
// Writes apps/<slug>/.shots/<width>/<page>-00-top.jpg, -01 … (scrolling down the page), and report.json.
// Then OPEN the images and look at them. The printed summary lists console errors, broken requests,
// layout shift, sideways overflow, first-screen download size and which GPU drew WebGL.
// --script: a module exporting `default async function ({ page, shot, width, path })` for hover / click / drag
//           sequences. Call `await shot('name')` to save a frame.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { appDir, parseArgs, sleep } from './lib.mjs'
import { launchChrome, readWebGL, VIEWPORTS } from './browser.mjs'
import { serveSlug } from './serve.mjs'

const args = parseArgs()
const slug = args._[0]
if (!slug) {
  console.error('usage: node scripts/shots.mjs <slug> [--paths /,/x/] [--widths 390,768,1440,1920] [--frames 7] [--url …] [--script file] [--headed]')
  process.exit(2)
}
const paths = String(args.paths ?? '/').split(',')
const widths = String(args.widths ?? '390,768,1440,1920').split(',').map(Number)
const frames = Number(args.frames ?? 7)
const outRoot = path.join(appDir(slug), args.out ? String(args.out) : '.shots')
const server = args.url ? { url: String(args.url).replace(/\/$/, ''), close: async () => {} } : await serveSlug(slug)
const custom = args.script ? (await import(pathToFileURL(path.resolve(String(args.script))).href)).default : null

const __releaseChrome = await (await import('./lib.mjs')).acquireLock('chrome', { slots: 3, quiet: true })
const browser = await launchChrome({ headed: Boolean(args.headed) })
const report = { slug, base: server.url, when: new Date().toISOString(), runs: [] }
let problems = 0

for (const width of widths) {
  const vp = VIEWPORTS[width] ?? { width, height: Math.round(width * 0.625), deviceScaleFactor: 1 }
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.deviceScaleFactor > 1 ? 1.5 : 1,
    isMobile: Boolean(vp.isMobile),
    hasTouch: Boolean(vp.hasTouch),
    ...(vp.userAgent ? { userAgent: vp.userAgent } : {}),
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    reducedMotion: args.reduced ? 'reduce' : 'no-preference',
  })
  await context.addInitScript(() => {
    window.__cls = 0
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value
      }).observe({ type: 'layout-shift', buffered: true })
    } catch {}
  })
  for (const p of paths) {
    const page = await context.newPage()
    const run = { width, path: p, consoleErrors: [], failedRequests: [], firstScreenKB: 0 }
    page.on('console', (m) => {
      if (m.type() === 'error') run.consoleErrors.push(m.text().slice(0, 300))
    })
    page.on('pageerror', (e) => run.consoleErrors.push('PAGE ERROR: ' + String(e.message).slice(0, 300)))
    page.on('response', (r) => {
      if (r.status() >= 400) run.failedRequests.push(`${r.status()} ${r.url().replace(server.url, '')}`)
    })
    page.on('requestfailed', (r) => {
      if (!/ERR_ABORTED/.test(r.failure()?.errorText ?? '')) run.failedRequests.push(`FAILED ${r.url().replace(server.url, '')} ${r.failure()?.errorText ?? ''}`)
    })
    const cdp = await context.newCDPSession(page)
    await cdp.send('Network.enable')
    let bytes = 0
    let counting = true
    cdp.on('Network.loadingFinished', (e) => {
      if (counting) bytes += e.encodedDataLength
    })
    const name = (p.replace(/^\/|\/$/g, '') || 'home').replace(/\//g, '_')
    const dir = path.join(outRoot, String(width))
    fs.mkdirSync(dir, { recursive: true })
    let n = 0
    const shot = async (label) => {
      const file = path.join(dir, `${name}-${String(n++).padStart(2, '0')}-${label}.jpg`)
      await page.screenshot({ path: file, type: 'jpeg', quality: 74, scale: 'css' })
      return file
    }
    try {
      await page.goto(server.url + p, { waitUntil: 'load', timeout: 45000 })
      await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {})
      await sleep(1600)
      counting = false
      run.firstScreenKB = Math.round(bytes / 1024)
      run.webgl = await page.evaluate(readWebGL)
      run.title = await page.title()
      await shot('top')
      const total = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight))
      run.pageHeight = total
      run.overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      const maxY = Math.max(0, total - vp.height)
      const steps = maxY === 0 ? 0 : Math.min(frames, Math.max(1, Math.ceil(maxY / (vp.height * 0.9))))
      for (let i = 1; i <= steps; i++) {
        const y = Math.round((maxY * i) / steps)
        await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
        await sleep(650)
        await shot(`y${y}`)
      }
      if (custom) {
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
        await sleep(400)
        await custom({ page, shot, width, path: p, base: server.url })
      }
      run.cls = Number((await page.evaluate(() => window.__cls)).toFixed(4))
      run.imagesWithoutAlt = await page.evaluate(() => [...document.images].filter((i) => !i.hasAttribute('alt')).length)
      run.deadLinks = await page.evaluate(() => [...document.querySelectorAll('a')].filter((a) => !a.getAttribute('href') || a.getAttribute('href') === '#').length)
    } catch (e) {
      run.error = String(e.message).slice(0, 300)
    }
    run.frames = n
    report.runs.push(run)
    await page.close()
    const flags = []
    if (run.error) flags.push(`ERROR ${run.error}`)
    if (run.consoleErrors.length) flags.push(`${run.consoleErrors.length} console error(s)`)
    if (run.failedRequests.length) flags.push(`${run.failedRequests.length} failed request(s)`)
    if (run.cls > 0.05) flags.push(`layout shift ${run.cls} (limit 0.05)`)
    if (run.overflowX > 1) flags.push(`page is ${run.overflowX}px wider than the screen`)
    if (width === 390 && run.firstScreenKB > 2500) flags.push(`first screen ${run.firstScreenKB} KB (limit 2500)`)
    if (run.webgl?.software) flags.push(`WebGL is software-rendered: ${run.webgl.renderer}`)
    if (run.imagesWithoutAlt) flags.push(`${run.imagesWithoutAlt} image(s) without alt`)
    if (run.deadLinks) flags.push(`${run.deadLinks} link(s) going nowhere`)
    problems += flags.length
    console.log(`${String(width).padStart(4)}px ${p.padEnd(18)} ${String(run.frames).padStart(2)} frames  first-load ${String(run.firstScreenKB).padStart(5)} KB  CLS ${run.cls ?? '-'}  height ${run.pageHeight ?? '-'}  ${flags.length ? '⚠ ' + flags.join('; ') : 'ok'}`)
    for (const e of run.consoleErrors.slice(0, 5)) console.log('        console:', e)
    for (const e of run.failedRequests.slice(0, 5)) console.log('        request:', e)
  }
  await context.close()
}
await browser.close()
await server.close()
fs.writeFileSync(path.join(outRoot, 'report.json'), JSON.stringify(report, null, 2))
const gl = report.runs.find((r) => r.webgl)?.webgl
console.log(`WebGL renderer: ${gl?.renderer ?? 'unknown'}${gl?.software ? '  ← SOFTWARE, frame rates are meaningless' : ''}`)
console.log(`Frames saved under ${path.relative(process.cwd(), outRoot)}/ — open and LOOK at them. ${problems ? problems + ' flagged issue(s).' : 'No automatic flags.'}`)
process.exit(0)
