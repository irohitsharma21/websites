// The rendered truck and wheel centre, cut to the files the page loads.  node apps/company/blender/pieces.mjs [draft.png]
import fs from 'node:fs'
import sharp from 'sharp'
const here = new URL('../', import.meta.url).pathname
const src = process.argv[2] ?? `${here}assets-src/truck/truck.png`
const out = `${here}public/truck/`
// the sheen on the window, turned down to a third
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const k = info.width / 1800
for (let y = Math.round(200 * k); y < 368 * k; y++)
  for (let x = Math.round(1480 * k); x < 1586 * k; x++) {
    const i = (y * info.width + x) * 4
    if (data[i + 1] > 60) [44, 51, 49].forEach((c, n) => (data[i + n] = Math.round(c + (data[i + n] - c) * 0.34)))
  }
const truck = () => sharp(data, { raw: info })
fs.mkdirSync(out, { recursive: true })
for (const w of [900, 1800]) await truck().resize({ width: w }).avif({ quality: 62, effort: 6 }).toFile(`${out}truck-${w}.avif`)
await truck().resize({ width: 1800 }).webp({ quality: 82, alphaQuality: 92 }).toFile(`${out}truck-1800.webp`)
const rim = `${here}assets-src/truck/rim.png`
if (fs.existsSync(rim)) await sharp(rim).webp({ quality: 86 }).toFile(`${out}rim.webp`)
else await sharp({ create: { width: 240, height: 240, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).webp().toFile(`${out}rim.webp`)
for (const f of fs.readdirSync(out)) console.log(f, (fs.statSync(out + f).size / 1024).toFixed(0) + ' KB')
