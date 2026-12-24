#!/usr/bin/env node
// Record a short silent clip of a sample's best moment, in real Chrome with the GPU, for the main site.
//   node scripts/record.mjs <slug> [--script apps/<slug>/record.script.mjs] [--url https://live-site] [--path /]
//                                  [--width 1280] [--height 800] [--seconds 8] [--fps 30] [--out-width 960] [--crf 27]
// --out-width: the page is still laid out at --width, only the saved clip is scaled down (smaller files).
// --webm 0: write the .mp4 only (quicker; every browser plays it).
// The script module: export default async function ({ page, glide, scrollSmooth, wheelBy, sleep, base }) { … }
//   glide(x1, y1, x2, y2, ms)   moves the mouse smoothly      scrollSmooth(toY, ms)   eased scroll to a position
//   wheelBy(dy, ms)   eased scroll by an amount. Both scroll with real wheel input.
// Without a script it scrolls gently down the first screens (--screens 1.6) and back, with wheel input.
// Writes apps/hub/public/clips/<slug>.mp4 + .webm and updates apps/hub/content/clips.json.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import ffmpegPath from 'ffmpeg-static'
import { appDir, parseArgs, sleep } from './lib.mjs'
import { launchChrome, shiftClock } from './browser.mjs'
import { serveSlug } from './serve.mjs'

const args = parseArgs()
const slug = args._[0]
if (!slug) {
  console.error('usage: node scripts/record.mjs <slug> [--script file] [--url …] [--seconds 8]')
  process.exit(2)
}
const W = Number(args.width ?? 1280)
const H = Number(args.height ?? 800)
const FPS = Number(args.fps ?? 30)
const seconds = Number(args.seconds ?? 8)
// saved size: same shape as the viewport, even numbers (H.264 needs them)
const OW = Math.round(Number(args['out-width'] ?? args.outWidth ?? W) / 2) * 2
const OH = Math.round((OW * H) / W / 2) * 2
const server = args.url ? { url: String(args.url).replace(/\/$/, ''), close: async () => {} } : await serveSlug(slug)
const scriptFile = args.script ? path.resolve(String(args.script)) : path.join(appDir(slug), 'record.script.mjs')
const custom = fs.existsSync(scriptFile) ? (await import(pathToFileURL(scriptFile).href)).default : null

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `clip-${slug}-`))
const __releaseChrome = await (await import('./lib.mjs')).acquireLock('chrome', { slots: 3, quiet: true })
const browser = await launchChrome()
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, locale: 'en-IN', timezoneId: 'Asia/Kolkata' })
await shiftClock(context, args.clock)
const page = await context.newPage()
await page.goto(server.url + String(args.path ?? '/'), { waitUntil: 'load', timeout: 45000 })
await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {})
await page.evaluate(() => document.fonts.ready)
await sleep(1800)

const cdp = await context.newCDPSession(page)
const frames = []
cdp.on('Page.screencastFrame', async (f) => {
  const file = path.join(tmp, `f${String(frames.length).padStart(5, '0')}.jpg`)
  fs.writeFileSync(file, Buffer.from(f.data, 'base64'))
  frames.push({ file, t: f.metadata.timestamp })
  cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {})
})
const glide = async (x1, y1, x2, y2, ms = 900) => {
  const steps = Math.max(2, Math.round(ms / 16))
  for (let i = 0; i <= steps; i++) {
    const k = i / steps
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
    await page.mouse.move(x1 + (x2 - x1) * e, y1 + (y2 - y1) * e)
    await sleep(ms / steps)
  }
}
// Scrolling is done with real wheel input, eased: smooth-scroll libraries and scroll-driven scenes only follow
// real input, a scripted window.scrollTo leaves them standing still.
const wheelBy = async (dy, ms = 1500) => {
  await page.mouse.move(W / 2, H / 2)
  const steps = Math.max(8, Math.round(ms / 16))
  const t0 = Date.now()
  let sent = 0
  for (let i = 1; i <= steps; i++) {
    const k = i / steps
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
    const d = Math.round(dy * e) - sent
    if (d !== 0) {
      await page.mouse.wheel(0, d)
      sent += d
    }
    const wait = t0 + (ms * i) / steps - Date.now()
    if (wait > 0) await sleep(wait)
  }
}
/** Eased scroll to a page position (wheel input). Going back to 0 it pushes a little further, to be sure of the top. */
const scrollSmooth = async (toY, ms = 1500) => {
  const from = await page.evaluate(() => window.scrollY)
  await wheelBy(toY - from - (toY <= 0 ? 400 : 0), ms)
}
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 })
const t0 = Date.now()
if (custom) await custom({ page, glide, scrollSmooth, wheelBy, sleep, base: server.url, width: W, height: H })
else {
  await sleep(700)
  await wheelBy(H * Number(args.screens ?? 1.6), seconds * 1000 * 0.55)
  await sleep(600)
  await scrollSmooth(0, seconds * 1000 * 0.25)
}
await sleep(350)
await cdp.send('Page.stopScreencast')
const took = (Date.now() - t0) / 1000
await browser.close()
await server.close()
if (frames.length < 5) {
  console.error(`Only ${frames.length} frame(s) captured — nothing moved on screen. Give the clip a script.`)
  process.exit(1)
}
// variable frame times -> constant fps
let list = ''
for (let i = 0; i < frames.length; i++) {
  const d = i < frames.length - 1 ? Math.max(0.001, frames[i + 1].t - frames[i].t) : 1 / FPS
  list += `file '${frames[i].file}'\nduration ${d.toFixed(4)}\n`
}
list += `file '${frames[frames.length - 1].file}'\n`
const listFile = path.join(tmp, 'list.txt')
fs.writeFileSync(listFile, list)
const outDir = path.join(appDir('hub'), 'public/clips')
fs.mkdirSync(outDir, { recursive: true })
const mp4 = path.join(outDir, `${slug}.mp4`)
const webm = path.join(outDir, `${slug}.webm`)
const base = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-vf', `fps=${FPS},scale=${OW}:${OH}:flags=lanczos,format=yuv420p`, '-an']
const a = spawnSync(ffmpegPath, [...base, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(args.crf ?? 27), '-movflags', '+faststart', '-pix_fmt', 'yuv420p', mp4], { stdio: 'inherit' })
const wantWebm = String(args.webm ?? '1') !== '0'
if (!wantWebm) fs.rmSync(webm, { force: true })
const b = !wantWebm ? { status: 0 } : spawnSync(ffmpegPath, [...base, '-c:v', 'libvpx-vp9', '-crf', String(Number(args.crf ?? 27) + 9), '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', webm], { stdio: 'inherit' })
fs.rmSync(tmp, { recursive: true, force: true })
if (a.status !== 0 || b.status !== 0) process.exit(1)
const clipsFile = path.join(appDir('hub'), 'content/clips.json')
const clips = fs.existsSync(clipsFile) ? JSON.parse(fs.readFileSync(clipsFile, 'utf8')) : {}
clips[slug] = { mp4: `/clips/${slug}.mp4`, ...(wantWebm ? { webm: `/clips/${slug}.webm` } : {}), poster: `samples/${slug}/desktop`, w: OW, h: OH, seconds: Number(took.toFixed(1)) }
fs.mkdirSync(path.dirname(clipsFile), { recursive: true })
fs.writeFileSync(clipsFile, JSON.stringify(clips, null, 2) + '\n')
const kb = (f) => (fs.statSync(f).size / 1024).toFixed(0)
console.log(`${frames.length} frames over ${took.toFixed(1)} s (${(frames.length / took).toFixed(0)} fps captured)  →  ${slug}.mp4 ${kb(mp4)} KB${wantWebm ? `, ${slug}.webm ${kb(webm)} KB` : ''}`)
process.exit(0)
