// Fetch Terrarium elevation tiles (Mapzen / AWS Open Data "terrain tiles") for the Hampta Pass area and
// stitch them into one Float32 heightmap. Run: node apps/travel/scripts/fetch-dem.mjs
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
const root = path.resolve(import.meta.dirname, '..')
const tilesDir = path.join(root, 'assets-src/tiles')
fs.mkdirSync(tilesDir, { recursive: true })
const Z = 12, X0 = 2926, X1 = 2929, Y0 = 1658, Y1 = 1660
const W = (X1 - X0 + 1) * 256, H = (Y1 - Y0 + 1) * 256
const dem = new Float32Array(W * H)
for (let ty = Y0; ty <= Y1; ty++) for (let tx = X0; tx <= X1; tx++) {
  const f = path.join(tilesDir, `${Z}-${tx}-${ty}.png`)
  if (!fs.existsSync(f)) {
    const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${tx}/${ty}.png`)
    if (!r.ok) throw new Error(`tile ${tx}/${ty}: ${r.status}`)
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()))
  }
  const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const i = (y * 256 + x) * info.channels
    dem[((ty - Y0) * 256 + y) * W + (tx - X0) * 256 + x] = data[i] * 256 + data[i + 1] + data[i + 2] / 256 - 32768
  }
}
fs.writeFileSync(path.join(root, 'assets-src/dem.f32'), Buffer.from(dem.buffer))
fs.writeFileSync(path.join(root, 'assets-src/dem.json'), JSON.stringify({ Z, X0, Y0, W, H }))
let mn = 1e9, mx = -1e9; for (const v of dem) { if (v < mn) mn = v; if (v > mx) mx = v }
console.log('dem', W, H, 'min', mn, 'max', mx)
