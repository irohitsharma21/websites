// Quick look at chosen scroll positions (own server, own Chrome).  node apps/jewellery/tools/peek.mjs <outDir> [reduced|x] [widths] [us]
import fs from 'node:fs'
import path from 'node:path'
import { launchChrome, VIEWPORTS } from '../../../scripts/browser.mjs'
import { serveSlug } from '../../../scripts/serve.mjs'
const dir = process.argv[2]
const reduced = process.argv[3] === 'reduced'
const only = process.argv[4] ? process.argv[4].split(',').map(Number) : [390, 1440]
const us = process.argv[5] ? process.argv[5].split(',').map(Number) : [0.5, 1.3, 2.7, 3.4, 4.2, 4.9, 6.1, 7.3, 8.5, 9.2, 10.15]
fs.mkdirSync(dir, { recursive: true })
const server = await serveSlug('jewellery', 4611)
const browser = await launchChrome()
for (const w of only) {
  const vp = VIEWPORTS[w]
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, ...(vp.userAgent ? { userAgent: vp.userAgent } : {}), reducedMotion: reduced ? 'reduce' : 'no-preference' })
  const page = await ctx.newPage()
  page.on('console', (m) => m.type() === 'error' && console.log(w, 'console:', m.text().slice(0, 200)))
  page.on('pageerror', (e) => console.log(w, 'pageerror:', String(e).slice(0, 200)))
  page.on('requestfailed', (r) => console.log(w, 'failed:', r.url()))
  const shot = async (name) => page.screenshot({ path: path.join(dir, `${w}-${name}.jpg`), type: 'jpeg', quality: 80 })
  await page.goto(server.url + '/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  await shot('home-first')
  await page.waitForTimeout(2600)
  await shot('home-u0')
  const h = await page.evaluate(() => document.documentElement.scrollHeight)
  if (!reduced) {
    for (const u of us) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(vp.height * u))
      await page.waitForTimeout(1700)
      await shot(`home-u${u}`)
    }
  } else {
    for (const f of [0.12, 0.25, 0.4, 0.6]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(h * f))
      await page.waitForTimeout(700)
      await shot(`home-f${f}`)
    }
  }
  if (!reduced) {
    await page.evaluate(() => document.querySelector('#slip').scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(1200)
    await shot('home-slip')
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
    await page.waitForTimeout(900)
    await shot('home-end')
  }
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  console.log(w, 'overflow', over, 'pageH', h)
  await ctx.close()
}
await browser.close()
await server.close()
