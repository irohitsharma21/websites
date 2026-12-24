import sharp from 'sharp'
const f = process.argv[2]
const { data, info } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const W = info.width, H = info.height
// stats of low-alpha pixels: how light is their RGB
let n = 0, light = 0, sumA = 0
const out = Buffer.alloc(W * H * 3)
for (let i = 0; i < W * H; i++) {
  const a = data[i * 4 + 3], r = data[i * 4]
  if (a > 0 && a < 40) { n++; sumA += a; if (r > 120) light++ }
  // visualise: alpha x8 in red channel, RGB lightness in green for low alpha
  out[i * 3] = Math.min(255, a * 8); out[i * 3 + 1] = a > 0 && a < 40 ? r : 0; out[i * 3 + 2] = 0
}
console.log(f, 'low-alpha px', n, 'light-rgb among them', light, 'mean alpha', (sumA / Math.max(1, n)).toFixed(1))
await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 85 }).toFile(process.argv[3])
