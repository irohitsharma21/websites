// Look at the deployed site (own Chrome, no local server).  node apps/jewellery/tools/peeklive.mjs <outDir> [url]
import fs from 'node:fs'
import path from 'node:path'
import { launchChrome, VIEWPORTS } from '../../../scripts/browser.mjs'
const dir = process.argv[2]
const url = process.argv[3] || 'https://rohit-jewellery.vercel.app'
fs.mkdirSync(dir, { recursive: true })
const browser = await launchChrome()
for (const w of [390, 1440]) {
  const vp = VIEWPORTS[w]
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, ...(vp.userAgent ? { userAgent: vp.userAgent } : {}) })
  const page = await ctx.newPage()
  page.on('console', (m) => m.type() === 'error' && console.log(w, 'console:', m.text().slice(0, 200)))
  page.on('pageerror', (e) => console.log(w, 'pageerror:', String(e).slice(0, 200)))
  page.on('requestfailed', (r) => console.log(w, 'failed:', r.url()))
  const hosts = new Set()
  page.on('request', (r) => hosts.add(new URL(r.url()).host))
  await page.goto(url + '/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(3000)
  await page.screenshot({ path: path.join(dir, `${w}-live-top.jpg`), type: 'jpeg', quality: 86 })
  for (const u of [3.4, 8.4]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(vp.height * u))
    await page.waitForTimeout(1800)
    await page.screenshot({ path: path.join(dir, `${w}-live-u${u}.jpg`), type: 'jpeg', quality: 82 })
  }
  console.log(w, 'live canvas:', await page.evaluate(() => !!document.querySelector('canvas')), 'hosts:', [...hosts].join(','))
  await ctx.close()
}
await browser.close()
