// Match every render's border to the page colour (#0F4C45) so the table melts into the page, then hand the
// frames to scripts/img.mjs.   node apps/restaurant/blender/grade.mjs
// The correction is additive (a few levels) and follows the border's own colour along each side, so the diya's glow
// and the shadows near the edges fade into the page without tinting the bright things on the table.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = path.dirname(fileURLToPath(import.meta.url))
const src = path.join(here, '../assets-src/renders/final/graded')
const out = path.join(here, '../assets-src/img/table')
fs.mkdirSync(out, { recursive: true })
const PAGE = [15, 76, 69]
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))

function blur1(a, r) {
  const n = a.length, o = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    let s = 0, k = 0
    for (let j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) { s += a[j]; k++ }
    o[i] = s / k
  }
  return o
}

for (const file of fs.readdirSync(src).filter((f) => f.endsWith('.png'))) {
  const name = file.replace('.png', '')
  if (name === 'coveronly') {
    await sharp(path.join(src, file)).png().toFile(path.join(out, 'cover.png'))
    continue
  }
  const { data, info } = await sharp(path.join(src, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const band = Math.max(4, Math.round(W * 0.012))
  // colour of the border along each side
  const prof = { l: [], r: [], t: [], b: [] }
  for (let c = 0; c < 3; c++) {
    const l = new Float32Array(H), r = new Float32Array(H), t = new Float32Array(W), b = new Float32Array(W)
    for (let y = 0; y < H; y++) {
      let sl = 0, sr = 0
      for (let x = 0; x < band; x++) { sl += data[(y * W + x) * 3 + c]; sr += data[(y * W + (W - 1 - x)) * 3 + c] }
      l[y] = sl / band; r[y] = sr / band
    }
    for (let x = 0; x < W; x++) {
      let st = 0, sb = 0
      for (let y = 0; y < band; y++) { st += data[(y * W + x) * 3 + c]; sb += data[((H - 1 - y) * W + x) * 3 + c] }
      t[x] = st / band; b[x] = sb / band
    }
    const rr = Math.round(W * 0.03)
    prof.l.push(blur1(l, rr)); prof.r.push(blur1(r, rr)); prof.t.push(blur1(t, rr)); prof.b.push(blur1(b, rr))
  }
  const reach = 0.2
  for (let y = 0; y < H; y++) {
    const wt = smooth(1 - y / H / reach) ** 2, wb = smooth(1 - (1 - y / H) / reach) ** 2
    for (let x = 0; x < W; x++) {
      const wl = smooth(1 - x / W / reach) ** 2, wr = smooth(1 - (1 - x / W) / reach) ** 2
      const tot = wl + wr + wt + wb
      if (tot === 0) continue
      const k = Math.max(wl, wr, wt, wb) / tot
      const i = (y * W + x) * 3
      // leave bright things alone: the offset is for cloth
      const lum = Math.max(data[i], data[i + 1], data[i + 2])
      const keep = 1 - smooth((lum - 120) / 80)
      for (let c = 0; c < 3; c++) {
        const off = wl * (PAGE[c] - prof.l[c][y]) + wr * (PAGE[c] - prof.r[c][y]) + wt * (PAGE[c] - prof.t[c][x]) + wb * (PAGE[c] - prof.b[c][x])
        const v = data[i + c] + off * k * keep
        data[i + c] = v > 255 ? 255 : v < 0 ? 0 : v
      }
    }
  }
  await sharp(data, { raw: { width: W, height: H, channels: 3 } }).png({ compressionLevel: 6 }).toFile(path.join(out, name + '.png'))
  const px = (x, y) => [0, 1, 2].map((c) => data[(y * W + x) * 3 + c]).join(',')
  console.log(name, 'edges', px(2, H >> 1), px(W - 3, H >> 1), px(W >> 1, 2), px(W >> 1, H - 3), 'corner', px(3, 3))
}
