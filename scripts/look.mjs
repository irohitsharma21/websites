#!/usr/bin/env node
// Look at any page: N scroll frames at one width, joined into a single image, plus the page's text outline.
//   OUT=/dir node scripts/look.mjs name=url [--w 1440] [--frames 6] [--wait 2500] [--wheel]
import path from 'node:path'
import fs from 'node:fs'
import sharp from 'sharp'
import { launchChrome } from './browser.mjs'
import { parseArgs } from './lib.mjs'
// share the machine: at most five Chromes from these scripts at once
const __releaseChrome = await (await import('./lib.mjs')).acquireLock('chrome', { slots: 5, quiet: true })
process.on('exit', __releaseChrome)
const { _: items, ...o } = parseArgs(process.argv.slice(2))
const W = Number(o.w ?? 1440), N = Number(o.frames ?? 6), WAIT = Number(o.wait ?? 2500)
const H = W < 600 ? 844 : 900
const out = process.env.OUT ?? '.'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await launchChrome()
for (const arg of items) {
  const i = arg.indexOf('=')
  const name = arg.slice(0, i), url = arg.slice(i + 1)
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: W < 600, hasTouch: W < 600, locale: 'en-IN', timezoneId: 'Asia/Kolkata' })
  const page = await ctx.newPage()
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {})
    await sleep(WAIT)
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    const shots = []
    for (let k = 0; k < N; k++) {
      const y = Math.round(((total - H) * k) / Math.max(1, N - 1))
      if (o.wheel) {
        // scroll like a person: wheel ticks until the page reaches y (smooth-scroll libraries only follow real input)
        await page.mouse.move(W / 2, H / 2)
        for (let n = 0; n < 400; n++) {
          const at = await page.evaluate(() => window.scrollY)
          if (at >= y - 4) break
          await page.mouse.wheel(0, Math.min(240, y - at))
          await sleep(40)
        }
        await sleep(1400)
      } else {
        await page.mouse.wheel(0, 1)
        await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
        await sleep(1100)
      }
      shots.push(await sharp(await page.screenshot({ type: 'png' })).resize({ width: W < 600 ? 300 : 820 }).png().toBuffer())
    }
    const metas = await Promise.all(shots.map((b) => sharp(b).metadata()))
    const cols = W < 600 ? shots.length : 3
    const cw = metas[0].width + 8, ch = metas[0].height + 8
    const rows = Math.ceil(shots.length / cols)
    await sharp({ create: { width: cw * cols, height: ch * rows, channels: 3, background: '#222' } })
      .composite(shots.map((b, k) => ({ input: b, left: (k % cols) * cw, top: Math.floor(k / cols) * ch })))
      .jpeg({ quality: 82 }).toFile(path.join(out, `${name}-${W}.jpg`))
    const text = await page.evaluate(() => {
      const pick = (sel) => [...document.querySelectorAll(sel)].map((e) => e.innerText.trim().replace(/\s+/g, ' ')).filter(Boolean)
      return {
        title: document.title, height: document.documentElement.scrollHeight,
        h: pick('h1,h2,h3').slice(0, 40), nav: pick('nav a, header a').slice(0, 20), buttons: pick('button, a[role=button]').slice(0, 25),
        videos: document.querySelectorAll('video').length, canvases: document.querySelectorAll('canvas').length, iframes: document.querySelectorAll('iframe').length,
        fonts: [...new Set([...document.querySelectorAll('h1,h2,p,button')].slice(0, 60).map((e) => getComputedStyle(e).fontFamily.split(',')[0].trim()))],
        bg: getComputedStyle(document.body).backgroundColor,
      }
    })
    fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify(text, null, 1))
    console.log(name, 'ok', total + 'px', `videos ${text.videos} canvases ${text.canvases}`)
  } catch (e) { console.log(name, 'ERR', e.message.slice(0, 160)) }
  await ctx.close()
}
await browser.close()
