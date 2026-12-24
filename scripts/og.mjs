#!/usr/bin/env node
// Make the share image from the site's own /og/ route: public/og.jpg, 1200x630, under 300 KB.
//   node scripts/og.mjs <slug> [--path /og/]
// Needs a fresh `npm run build -w apps/<slug>`; rebuild again afterwards so out/ contains the new image.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { appDir, parseArgs, sleep } from './lib.mjs'
import { launchChrome } from './browser.mjs'
import { serveSlug } from './serve.mjs'

const args = parseArgs()
const slug = args._[0]
if (!slug) {
  console.error('usage: node scripts/og.mjs <slug> [--path /og/]')
  process.exit(2)
}
const server = await serveSlug(slug)
const __releaseChrome = await (await import('./lib.mjs')).acquireLock('chrome', { slots: 3, quiet: true })
const browser = await launchChrome()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.goto(server.url + String(args.path ?? '/og/'), { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await sleep(700)
const png = await page.screenshot({ type: 'png' })
await browser.close()
await server.close()
const out = path.join(appDir(slug), 'public/og.jpg')
let q = 86
let buf
do {
  buf = await sharp(png).jpeg({ quality: q, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer()
  q -= 6
} while (buf.length > 290 * 1024 && q > 40)
fs.writeFileSync(out, buf)
console.log(`public/og.jpg  ${(buf.length / 1024).toFixed(0)} KB (quality ${q + 6}). Open it and check it reads well small.`)
