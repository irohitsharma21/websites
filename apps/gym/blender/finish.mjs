// Clean the renders for the page: the floor shadow fades out before the edge of the picture, so no box shows.
//   node apps/gym/blender/finish.mjs            assets-src/renders/*.png → assets-src/img/kit/*.png
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
const here = import.meta.dirname
const src = path.join(here, '../assets-src/renders')
const out = path.join(here, '../assets-src/img/kit')
fs.mkdirSync(out, { recursive: true })
const smooth = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t))
for (const f of fs.readdirSync(src).filter((x) => x.endsWith('.png'))) {
  const { data, info } = await sharp(path.join(src, f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const a = data[i + 3] / 255
      const lum = Math.max(data[i], data[i + 1], data[i + 2])
      if (a === 0 || a > 0.92 || lum > 40) continue // solid, or the soft edge of something light
      const edge = Math.min(smooth(x / (w * 0.2)), smooth((w - 1 - x) / (w * 0.2)), smooth(y / (h * 0.2)), smooth((h - 1 - y) / (h * 0.075)))
      data[i + 3] = Math.round(255 * Math.max(0, (a * edge - 0.05) / 0.95))
    }
  await sharp(data, { raw: info }).png().toFile(path.join(out, f))
  if (f === 'watch.png') {
    // the same stopwatch on a chalk-white cord, for the cobalt page head
    for (let i = 0; i < Math.round(h * 0.56) * w * 4; i += 4) {
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]]
      if (b < 30 || b < r * 1.35 || b < g * 1.25) continue
      const v = Math.min(1, 0.42 + (b / 255) * 0.62)
      data[i] = 243 * v
      data[i + 1] = 241 * v
      data[i + 2] = 234 * v
    }
    await sharp(data, { raw: info }).png().toFile(path.join(out, 'watch-chalk.png'))
  }
}
