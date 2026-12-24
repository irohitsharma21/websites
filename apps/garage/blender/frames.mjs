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
// alpha under 38 is the catcher's noise, not shadow: over the white letters even 3% grey shows as a smudge
const shadow = (a) => (a <= 80 ? (Math.max(0, a - 38) * 142.6) / 42 : 142.6 + ((a - 80) * (255 - 142.6)) / 175)

// The caliper and the spring were first rendered red. On the red wall they are workshop yellow, so frames from
// the first render are shifted here: only strongly red pixels change, and they keep their shading.
export function toYellow(d, o) {
  const r = d[o], g = d[o + 1], bl = d[o + 2]
  if (r < 40) return
  const sat = (r - Math.max(g, bl)) / r
  const w = smooth((sat - 0.3) / 0.3)
  if (w <= 0) return
  const R = Math.min(255, r * 1.09)
  d[o] = Math.round(r + (R - r) * w)
  d[o + 1] = Math.round(g + (Math.max(g, R * 0.74) - g) * w)
  d[o + 2] = Math.round(bl + (Math.min(bl, R * 0.1) - bl) * w)
}

// gate = { y, k }: while the corner stands in front of the white letters (the first frames), only the shadow
// around the foot of the tyre is kept. The spring's shadow on the floor far behind lands high in the picture,
// and over white type it reads as a smudge.
export async function clean(file, gate = null) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const W = info.width, H = info.height
  const S = Buffer.alloc(W * H)
  for (let y = 0; y < H; y++) {
    let wy = smooth(y / (H * 0.05)) * smooth((H - 1 - y) / (H * 0.07))
    if (gate) wy *= 1 - gate.k * (1 - smooth((y / H - gate.y) / 0.08))
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      const a = data[i * 4 + 3]
      if (a <= 128) S[i] = Math.round(shadow(a) * wy * smooth(x / (W * 0.08)) * smooth((W - 1 - x) / (W * 0.08)))
    }
  }
  const blurred = await sharp(S, { raw: { width: W, height: H, channels: 1 } }).blur(3.5).raw().toBuffer()
  for (let i = 0; i < W * H; i++) {
    const a = data[i * 4 + 3]
    if (a > 128) {
      toYellow(data, i * 4)
      continue
    }
    data[i * 4] = 14
    data[i * 4 + 1] = 16
    data[i * 4 + 2] = 18
    data[i * 4 + 3] = Math.round(blurred[i] * smooth((blurred[i] - 5) / 14)) // drop the last specks of veil
  }
  return sharp(data, { raw: { width: W, height: H, channels: 4 } })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const total = { l: 0, s: 0 }
  const cleaned = path.join(app, 'assets-src', 'seq-clean')
  fs.mkdirSync(cleaned, { recursive: true })
  const boxes = JSON.parse(fs.readFileSync(path.join(app, 'content', 'corner.json'), 'utf8')).parts.tyre.box
  for (const f of files) {
    const i = Number(f.slice(2, 5))
    const b = boxes[i]
    const k = i <= 4 ? 1 : i <= 8 ? (9 - i) / 5 : 0
    const img = await clean(path.join(srcDir, f), k > 0 ? { y: b[1] + (b[3] - b[1]) * 0.45, k } : null)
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
  const pick = [0, 7, 8, 16, 24, 31]
  const tiles = await Promise.all(
    pick.map(async (i) => {
      const dots = Object.values(data.parts)
        .map((p) => `<circle cx="${p.at[i][0] * 500}" cy="${p.at[i][1] * 500}" r="5" fill="#e1251b" stroke="#fff" stroke-width="2"/>`)
        .join('')
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500">${dots}</svg>`)
      return sharp(path.join(app, 'public', 'seq', 's', `f_${String(i).padStart(3, '0')}.webp`)).resize(500, 500).composite([{ input: svg }]).png().toBuffer()
    }),
  )
  await sharp({ create: { width: 1500, height: 1000, channels: 3, background: '#d9231a' } })
    .composite(tiles.map((input, k) => ({ input, left: (k % 3) * 500, top: Math.floor(k / 3) * 500 })))
    .jpeg({ quality: 90 })
    .toFile(path.join(app, 'assets-src', 'sheet.jpg'))

  // the turning wheel: only the patch that changes (the tyre's box on frame 0) is kept, and drawn over frame 0
  const data0 = JSON.parse(fs.readFileSync(path.join(app, 'content', 'corner.json'), 'utf8'))
  const spinDir = path.join(app, 'assets-src', 'spin')
  const spins = fs.existsSync(spinDir) ? fs.readdirSync(spinDir).filter((f) => /^s_\d+\.png$/.test(f)).sort() : []
  if (spins.length) {
    const b = data0.parts.tyre.box[0]
    const pad = 0.012
    const even = (v) => Math.round(v / 2) * 2
    const X = even(Math.max(0, b[0] - pad) * 1000), Y = even(Math.max(0, b[1] - pad) * 1000)
    const Wd = even(Math.min(1, b[2] + pad) * 1000) - X, Ht = even(Math.min(1, b[3] + pad) * 1000) - Y
    let kb = { l: 0, s: 0 }
    for (const f of spins) {
      const png = await (await clean(path.join(spinDir, f))).extract({ left: X, top: Y, width: Wd, height: Ht }).png().toBuffer()
      for (const [set, k, q] of [['l', 1, 74], ['s', 0.64, 62]]) {
        const out = path.join(app, 'public', 'spin', set)
        fs.mkdirSync(out, { recursive: true })
        const dst = path.join(out, f.replace('.png', '.webp'))
        await sharp(png).resize(Math.round(Wd * k), Math.round(Ht * k)).webp({ quality: q, alphaQuality: 100, effort: 5 }).toFile(dst)
        kb[set] += fs.statSync(dst).size
      }
    }
    fs.writeFileSync(path.join(app, 'content', 'spin.json'), JSON.stringify({ n: spins.length, rect: [X / 1000, Y / 1000, Wd / 1000, Ht / 1000] }))
    console.log(spins.length, 'spin patches', 'l', Math.round(kb.l / 1024), 'KB', 's', Math.round(kb.s / 1024), 'KB')
  }
  // each part alone, for the service menu
  const partDir = path.join(app, 'assets-src', 'parts')
  if (fs.existsSync(partDir)) {
    fs.mkdirSync(path.join(app, 'public', 'parts'), { recursive: true })
    for (const f of fs.readdirSync(partDir).filter((f) => f.endsWith('.png'))) {
      const px = f === 'face.png' ? 880 : 560
      await (await clean(path.join(partDir, f))).resize(px, px).webp({ quality: 78, alphaQuality: 100, effort: 5 }).toFile(path.join(app, 'public', 'parts', f.replace('.png', '.webp')))
    }
    console.log('parts done')
  }
  // before / after detailing: one close render of the wheel. "After" is the render; "before" is the same picture
  // dulled and browned here (brake dust), so the two line up exactly under the wipe.
  const still = path.join(app, 'assets-src', 'still', 'alloy.png')
  if (fs.existsSync(still)) {
    const { data: px, info } = await sharp(still).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const n = info.width * info.height
    const after = Buffer.from(px)
    const before = Buffer.from(px)
    let seed = 7
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
    for (let i = 0; i < n; i++) {
      const o = i * 4
      if (after[o + 3] > 128) toYellow(after, o)
      if (before[o + 3] > 128) {
        toYellow(before, o)
        const r = before[o], g = before[o + 1], b = before[o + 2]
        const l = 0.3 * r + 0.59 * g + 0.11 * b
        const flat = 34 + Math.min(l, 150) * 0.62 + (rnd() - 0.5) * 16 // highlights gone, a dusty film on everything
        before[o] = Math.round(Math.min(255, (flat * 0.72 + r * 0.28) * 1.1))
        before[o + 1] = Math.round((flat * 0.72 + g * 0.28) * 0.9)
        before[o + 2] = Math.round((flat * 0.72 + b * 0.28) * 0.7)
      }
    }
    const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${info.width}" height="${info.height}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6d9d8"/><stop offset="0.62" stop-color="#c2c6c5"/><stop offset="1" stop-color="#8f9493"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`)
    fs.mkdirSync(path.join(app, 'public', 'img', 'detail'), { recursive: true })
    for (const [name, buf] of [['after', after], ['before', before]]) {
      const layer = await sharp(buf, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()
      const flatImg = await sharp(bg).composite([{ input: layer }]).png().toBuffer()
      for (const w of [720, 1200]) {
        await sharp(flatImg).resize(w).webp({ quality: 76, effort: 5 }).toFile(path.join(app, 'public', 'img', 'detail', `${name}-${w}.webp`))
      }
    }
    console.log('before/after done')
  }
}
