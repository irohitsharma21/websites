// Two cut-outs, so big type can stand inside the pictures (same idea as the sky / type / land stills).
//   node apps/hotel/tools/cut-photos.mjs   (after grade-photos.mjs)
// land/ridge-front.png  the pine ridge in front of the graded hills (keyed on colour: trees are warmer than the blue hills behind them)
// table/thali.png       the steel thali lifted off its table (an ellipse for the rim, circles and a strip for what crosses it)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const APP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const IN = path.join(APP, 'assets-src/photos')
const OUT = path.join(APP, 'assets-src/img')
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

async function ridge() {
  const graded = sharp(path.join(OUT, 'land/ridge.jpg'))
  const { width: W, height: H } = await graded.metadata()
  const src = await sharp(path.join(IN, 'land-ridge.jpg')).resize(W, H, { fit: 'fill' }).removeAlpha().raw().toBuffer()
  const key = Buffer.alloc(W * H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3
      const r = src[i] / 255, g = src[i + 1] / 255, b = src[i + 2] / 255
      const l = 0.21 * r + 0.72 * g + 0.07 * b
      const warm = ss(-0.03, 0.05, Math.max(r, g) - b - 0.02) // trees are green or gold, hills are blue
      const dark = 1 - ss(0.5, 0.62, l)
      const black = 1 - ss(0.1, 0.17, l)
      const below = ss(0.33, 0.39, y / H)
      const inside = (y / H > 0.8 && x / W < 0.52) ? 1 : 0 // the slope at the bottom left is solid
      key[y * W + x] = x / W > 0.9 ? 0 : Math.round(255 * Math.max(inside, warm * dark, black) * below)
    }
  }
  const one = { raw: { width: W, height: H, channels: 1 } }
  const soft = await sharp(key, one).blur(9).extractChannel(0).raw().toBuffer()
  const wide = await sharp(key, one).blur(34).extractChannel(0).raw().toBuffer()
  const a = Buffer.alloc(W * H)
  for (let i = 0; i < a.length; i++) {
    const body = ss(0.52, 0.72, soft[i] / 255) // fills the small holes inside the crowns
    const keep = ss(0.12, 0.3, wide[i] / 255) // drops specks out on the far hills
    a[i] = Math.round(255 * Math.max(key[i] / 255, body) * keep)
  }
  const rgb = await graded.removeAlpha().raw().toBuffer()
  await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).joinChannel(a, one).png().toFile(path.join(OUT, 'land/ridge-front.png'))
  console.log('land/ridge-front', W, H)
}

async function thali() {
  const W = 1600, H = Math.round((W * 4) / 3)
  const s = W / 1000
  // points read off the rim of the plate (its left edge is just out of the frame, so that side is closed with the same curve), joined with a smooth closed curve (Catmull-Rom)
  const rim = [[203, 191], [253, 164], [329, 135], [412, 122], [482, 119], [612, 136], [759, 192], [884, 304], [919, 351], [939, 396], [957, 441], [973, 500], [987, 560], [996, 640], [997, 740], [987, 810], [968, 870], [947, 910], [913, 965], [879, 1002], [839, 1041], [799, 1077], [764, 1096], [665, 1150], [529, 1184], [420, 1185], [350, 1177], [300, 1164], [250, 1144], [200, 1122], [150, 1088], [100, 1043], [58, 1002], [26, 925], [9, 830], [2, 740], [1, 640], [4, 540], [10, 450], [17, 384], [90, 272]]
  const at = (i) => rim[(i + rim.length) % rim.length]
  let d = `M${rim[0]}`
  for (let i = 0; i < rim.length; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`
  }
  const mask = Buffer.from(`<svg width="${W}" height="${H}" viewBox="0 0 1000 1333"><g fill="#fff">
    <path d="${d}Z"/><ellipse cx="220" cy="384" rx="203" ry="192"/><circle cx="581" cy="930" r="241"/>
    <path d="M880 840 L904 802 L936 864 L1000 964 L1000 1092 L951 1002 L906 902Z"/></g></svg>`)
  const alpha = await sharp(mask).blur(1.1).extractChannel(3).raw().toBuffer()
  const { data } = await sharp(path.join(IN, 'table-thali.jpg')).resize(W, H, { fit: 'fill' }).modulate({ saturation: 0.9, brightness: 0.96 }).linear([1.04, 0.98, 0.9], [-6, -7, -6]).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  fs.mkdirSync(path.join(OUT, 'table'), { recursive: true })
  const cut = await sharp(data, { raw: { width: W, height: H, channels: 3 } }).joinChannel(alpha, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer()
  await sharp(cut).extract({ left: 0, top: Math.round(114 * s), width: W, height: Math.round(1078 * s) }).png().toFile(path.join(OUT, 'table/thali.png'))
  console.log('table/thali')
}
await ridge()
await thali()
