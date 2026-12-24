// Quick look at chosen scroll positions (own server, own Chrome).  node apps/jewellery/tools/peek.mjs <outDir> [reduced]
import fs from 'node:fs'
import path from 'node:path'
import { launchChrome, VIEWPORTS } from '../../../scripts/browser.mjs'
import { serveSlug } from '../../../scripts/serve.mjs'
const dir = process.argv[2]
const reduced = process.argv[3] === 'reduced'
const only = process.argv[4] ? process.argv[4].split(',').map(Number) : [390, 1440]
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
  await page.waitForTimeout(2500)
  await shot('home-0')
  const h = await page.evaluate(() => document.documentElement.scrollHeight)
  const story = await page.evaluate(() => document.querySelector('[data-chapter]').parentElement.parentElement.offsetHeight)
  let i = 1
  for (const f of [0.22, 0.42, 0.62, 0.84]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(story * f))
    await page.waitForTimeout(1500)
    await shot(`home-${i++}`)
  }
  for (const y of [story + 100, story + vp.height * 1.2, story + vp.height * 2.4, h - vp.height]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(y))
    await page.waitForTimeout(500)
    await shot(`home-${i++}`)
  }
  await page.goto(server.url + '/make/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(2200)
  await shot('make-0')
  await page.evaluate(() => document.querySelector('input[name="metal"][type="radio"]:nth-of-type(1)'))
  await page.locator('label:has-text("Platinum 950")').click()
  await page.locator('label:has-text("Blue sapphire")').click()
  await page.locator('label:has-text("Oval")').click()
  await page.locator('#engrave').fill('Anaya & Kabir')
  await page.waitForTimeout(1400)
  await shot('make-1')
  await page.evaluate(() => document.querySelector('#slip').scrollIntoView({ block: 'center' }))
  await page.waitForTimeout(900)
  await shot('make-2')
  await page.evaluate(() => document.querySelector('#enquire').scrollIntoView({ block: 'start' }))
  await page.waitForTimeout(600)
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(500)
  await shot('make-3')
  await page.goto(server.url + '/visit/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  await shot('visit-0')
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  console.log(w, 'overflow', over, 'pageH', h, 'story', story)
  await ctx.close()
}
await browser.close()
await server.close()
