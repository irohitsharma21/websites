import sharp from 'sharp'
import path from 'node:path'
const dir = process.argv[2]
const out = process.argv[3]
const names = process.argv.slice(4)
const W = 582, H = 503
const tiles = await Promise.all(names.map((n) => sharp(path.join(dir, n)).extract({ left: 60, top: 397, width: W, height: H }).toBuffer()))
const cols = 2, rows = Math.ceil(tiles.length / cols)
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: '#fff' } })
  .composite(tiles.map((b, i) => ({ input: b, left: (i % cols) * W, top: Math.floor(i / cols) * H })))
  .jpeg({ quality: 82 }).toFile(out)
