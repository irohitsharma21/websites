// PNG frames from Blender -> two WebP sets with alpha (l = 1000 px, s = 640 px) in public/seq, plus a contact sheet.
// The floor shadow is cleaned on the way: the faint veil the shadow catcher leaves over the whole floor is
// removed, the shadow is deepened a little, smoothed, and faded out before the edge of the picture, so the
// frame has no visible rectangle when it sits on the page.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const app = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const srcDir = path.join(app, 'assets-src', 'seq')
const files = fs.readdirSync(srcDir).filter((f) => /^f_\d+\.png$/.test(f)).sort()
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const shadow = (a) => (a <= 80 ? Math.max(0, a - 18) * 2.3 : 142.6 + ((a - 80) * (255 - 142.6)) / 175)

export async function clean(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const W = info.width, H = info.height
  const S = Buffer.alloc(W * H)
  for (let y = 0; y < H; y++) {
    const wy = smooth(y / (H * 0.05)) * smooth((H - 1 - y) / (H * 0.07))
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      const a = data[i * 4 + 3]
      if (a <= 128) S[i] = Math.round(shadow(a) * wy * smooth(x / (W * 0.08)) * smooth((W - 1 - x) / (W * 0.08)))
    }
  }
  const blurred = await sharp(S, { raw: { width: W, height: H, channels: 1 } }).blur(3.5).raw().toBuffer()
  for (let i = 0; i < W * H; i++) {
    const a = data[i * 4 + 3]
    if (a > 128) continue
    data[i * 4] = 14
    data[i * 4 + 1] = 16
    data[i * 4 + 2] = 18
    data[i * 4 + 3] = blurred[i]
  }
  return sharp(data, { raw: { width: W, height: H, channels: 4 } })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const total = { l: 0, s: 0 }
  const cleaned = path.join(app, 'assets-src', 'seq-clean')
  fs.mkdirSync(cleaned, { recursive: true })
  for (const f of files) {
    const img = await clean(path.join(srcDir, f))
    const png = await img.png().toBuffer()
    fs.writeFileSync(path.join(cleaned, f), png)
    for (const [set, size, q, aq] of [['l', 1000, 76, 100], ['s', 640, 66, 100]]) {
      const out = path.join(app, 'public', 'seq', set)
      fs.mkdirSync(out, { recursive: true })
      const dst = path.join(out, f.replace('.png', '.webp'))
      await sharp(png).resize(size, size).webp({ quality: q, alphaQuality: aq, effort: 5 }).toFile(dst)
      total[set] += fs.statSync(dst).size
    }
  }
  console.log(files.length, 'frames', 'l', Math.round(total.l / 1024), 'KB', 's', Math.round(total.s / 1024), 'KB')
  // contact sheet on the page colour, with the tracked anchors drawn in, to check alignment by eye
  const data = JSON.parse(fs.readFileSync(path.join(app, 'content', 'corner.json'), 'utf8'))
  const pick = [0, 8, 14, 20, 26, 31]
  const tiles = await Promise.all(
    pick.map(async (i) => {
      const dots = Object.values(data.parts)
        .map((p) => `<circle cx="${p.at[i][0] * 500}" cy="${p.at[i][1] * 500}" r="5" fill="#e1251b" stroke="#fff" stroke-width="2"/>`)
        .join('')
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500">${dots}</svg>`)
      return sharp(path.join(app, 'public', 'seq', 's', `f_${String(i).padStart(3, '0')}.webp`)).resize(500, 500).composite([{ input: svg }]).png().toBuffer()
    }),
  )
  await sharp({ create: { width: 1500, height: 1000, channels: 3, background: '#c9cccb' } })
    .composite(tiles.map((input, k) => ({ input, left: (k % 3) * 500, top: Math.floor(k / 3) * 500 })))
    .jpeg({ quality: 90 })
    .toFile(path.join(app, 'assets-src', 'sheet.jpg'))
}
