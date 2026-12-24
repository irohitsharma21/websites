#!/usr/bin/env node
// Put the first screen of every site in ONE image, to check that no two could be the same designer's template.
//   node scripts/contact-sheet.mjs [--view desktop|phone] [--out docs/first-screens.jpg]
// Uses the captures made by scripts/capture.mjs (apps/hub/assets-src/img/samples/<slug>/<view>.png).
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { appDir, parseArgs, readSites, ROOT } from './lib.mjs'

const args = parseArgs()
const view = String(args.view ?? 'desktop')
const data = readSites()
const slugs = ['hub', ...data.samples.map((s) => s.slug)]
const cellW = view === 'phone' ? 300 : 640
const cellH = view === 'phone' ? 650 : 400
const label = 34
const cols = view === 'phone' ? 7 : 4
const gap = 14
const items = []
for (const slug of slugs) {
  const file = path.join(appDir('hub'), 'assets-src/img/samples', slug, `${view}.png`)
  if (fs.existsSync(file)) items.push({ slug, file })
}
if (items.length === 0) {
  console.error('No captures yet. Run: node scripts/capture.mjs <slug>')
  process.exit(1)
}
const rows = Math.ceil(items.length / cols)
const W = cols * cellW + (cols + 1) * gap
const H = rows * (cellH + label) + (rows + 1) * gap
const layers = []
for (let i = 0; i < items.length; i++) {
  const x = gap + (i % cols) * (cellW + gap)
  const y = gap + Math.floor(i / cols) * (cellH + label + gap)
  layers.push({ input: await sharp(items[i].file).resize(cellW, cellH, { fit: 'cover', position: 'top' }).png().toBuffer(), left: x, top: y })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cellW}" height="${label}"><text x="2" y="23" font-family="Helvetica, Arial, sans-serif" font-size="19" fill="#111">${items[i].slug}</text></svg>`
  layers.push({ input: Buffer.from(svg), left: x, top: y + cellH })
}
const out = path.resolve(ROOT, String(args.out ?? `docs/first-screens-${view}.jpg`))
await sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } }).composite(layers).jpeg({ quality: 84 }).toFile(out)
console.log(`${items.length} sites → ${path.relative(ROOT, out)} (${W}x${H})`)
