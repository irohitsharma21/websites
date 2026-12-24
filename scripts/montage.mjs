// node montage.mjs name=url ...  -> one image per site: desktop top + 2 scroll frames, phone top + 1 scroll frame
import path from 'node:path'
import sharp from 'sharp'
import { launchChrome, VIEWPORTS } from './browser.mjs'
const out = process.env.OUT
const browser = await launchChrome()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await Promise.all(process.argv.slice(2).map(async (arg) => {
  const [name, url] = arg.split('=')
  const shots = []
  for (const [vp, ys, w] of [[VIEWPORTS[1440], [0, 1, 2.2], 700], [VIEWPORTS[390], [0, 1.2], 300]]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, locale: 'en-IN', timezoneId: 'Asia/Kolkata' })
    const page = await ctx.newPage()
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 40000 })
      await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {})
      await sleep(1800)
      for (const k of ys) {
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(k * vp.height))
        await sleep(700)
        const buf = await page.screenshot({ type: 'png' })
        shots.push(await sharp(buf).resize({ width: w }).png().toBuffer())
      }
    } catch (e) { console.log(name, 'ERR', e.message.slice(0, 100)) }
    await ctx.close()
  }
  if (!shots.length) return
  const metas = await Promise.all(shots.map((b) => sharp(b).metadata()))
  let x = 0
  const layers = shots.map((b, i) => { const l = { input: b, left: x, top: 0 }; x += metas[i].width + 8; return l })
  const H = Math.max(...metas.map((m) => m.height))
  await sharp({ create: { width: x, height: H, channels: 3, background: '#222' } }).composite(layers).jpeg({ quality: 80 }).toFile(path.join(out, `${name}.jpg`))
  console.log(name, 'ok')
}))
await browser.close()
