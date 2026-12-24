// Does a drag turn the ring, and does a vertical swipe on the ring still scroll the page on a phone?
//   node apps/jewellery/tools/dragtest.mjs <outDir>
import fs from 'node:fs'
import path from 'node:path'
import { launchChrome, VIEWPORTS } from '../../../scripts/browser.mjs'
import { serveSlug } from '../../../scripts/serve.mjs'
const dir = process.argv[2]
fs.mkdirSync(dir, { recursive: true })
const server = await serveSlug('jewellery', 4613)
const browser = await launchChrome()
{
  const vp = VIEWPORTS[390]
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, ...(vp.userAgent ? { userAgent: vp.userAgent } : {}) })
  const page = await ctx.newPage()
  await page.goto(server.url + '/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(2500)
  const cdp = await ctx.newCDPSession(page)
  // vertical swipe starting on the ring
  await cdp.send('Input.synthesizeScrollGesture', { x: 195, y: 380, yDistance: -500, speed: 900, gestureSourceType: 'touch' })
  await page.waitForTimeout(600)
  console.log('phone: scrollY after a vertical swipe on the ring =', await page.evaluate(() => Math.round(window.scrollY)))
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(900)
  await page.screenshot({ path: path.join(dir, 'phone-before.jpg'), type: 'jpeg', quality: 80 })
  // horizontal swipe on the ring: should turn it and not scroll
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] })
  await touch('touchStart', 300, 380)
  for (let i = 1; i <= 12; i++) {
    await touch('touchMove', 300 - i * 18, 380 + (i % 2))
    await page.waitForTimeout(16)
  }
  await touch('touchEnd', 84, 380)
  await page.waitForTimeout(350)
  await page.screenshot({ path: path.join(dir, 'phone-after.jpg'), type: 'jpeg', quality: 80 })
  console.log('phone: scrollY after a horizontal swipe =', await page.evaluate(() => Math.round(window.scrollY)))
  await ctx.close()
}
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto(server.url + '/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(2500)
  await page.mouse.move(820, 450)
  await page.mouse.down()
  for (let i = 1; i <= 14; i++) {
    await page.mouse.move(820 - i * 22, 450)
    await page.waitForTimeout(16)
  }
  await page.mouse.up()
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(dir, 'desk-after-250ms.jpg'), type: 'jpeg', quality: 80 })
  await page.waitForTimeout(1200)
  await page.screenshot({ path: path.join(dir, 'desk-after-1450ms.jpg'), type: 'jpeg', quality: 80 })
  await page.keyboard.press('Tab')
  await ctx.close()
}
await browser.close()
await server.close()
