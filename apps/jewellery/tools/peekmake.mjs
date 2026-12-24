// One look at /make/ at 390 and 1440 (own server, own Chrome).  node apps/jewellery/tools/peekmake.mjs <outDir>
import fs from 'node:fs'
import path from 'node:path'
import { launchChrome, VIEWPORTS } from '../../../scripts/browser.mjs'
import { serveSlug } from '../../../scripts/serve.mjs'
const dir = process.argv[2]
fs.mkdirSync(dir, { recursive: true })
const server = await serveSlug('jewellery', 4612)
const browser = await launchChrome()
for (const w of [390, 1440]) {
  const vp = VIEWPORTS[w]
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, ...(vp.userAgent ? { userAgent: vp.userAgent } : {}) })
  const page = await ctx.newPage()
  page.on('console', (m) => m.type() === 'error' && console.log(w, 'console:', m.text().slice(0, 200)))
  page.on('pageerror', (e) => console.log(w, 'pageerror:', String(e).slice(0, 200)))
  for (const p of ['/make/', '/visit/']) {
    await page.goto(server.url + p, { waitUntil: 'networkidle' })
    await page.waitForTimeout(2600)
    await page.screenshot({ path: path.join(dir, `${w}${p.replace(/\//g, '-')}top.jpg`), type: 'jpeg', quality: 80 })
  }
  console.log(w, 'overflow', await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
  await ctx.close()
}
await browser.close()
await server.close()
