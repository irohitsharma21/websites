// Lifts single breads out of the photographs already used on this site, for the bake-sheet trays, the pre-order
// list and the shelves of the rendered shop. Each outline is drawn by hand and smoothed; the photo's own matte
// still applies. Also writes a pale "dough" version of each, for trays that have not gone in yet.
//   node apps/cafe/blender/pieces.mjs   ->  assets-src/img/piece/*.png
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = path.dirname(fileURLToPath(import.meta.url))
const src = path.join(here, '../assets-src/img')
const out = path.join(src, 'piece')
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })

const P = {
  'pav-a': ['bakes/pav.jpg', [[738, 925], [762, 860], [830, 780], [930, 720], [1050, 695], [1150, 715], [1250, 775], [1330, 870], [1380, 960], [1392, 1040], [1330, 1085], [1230, 1120], [1120, 1165], [1010, 1192], [900, 1165], [850, 1080], [790, 1000]]],
  'pav-b': ['bakes/pav.jpg', [[1060, 640], [1080, 575], [1140, 505], [1220, 458], [1310, 446], [1400, 472], [1470, 525], [1520, 600], [1543, 665], [1500, 690], [1420, 720], [1350, 760], [1285, 800], [1200, 770], [1110, 720], [1062, 690]]],
  'bun-a': ['cut/bun.png', null],
  'milk-b': ['cut/milk-bread.png', null],
  'puff-a': ['cut/puff.png', [[-10, 640], [30, 575], [150, 500], [260, 470], [440, 448], [640, 432], [860, 436], [1050, 425], [1122, 440], [1108, 520], [1135, 590], [1100, 650], [960, 745], [780, 850], [560, 985], [480, 960], [300, 850], [120, 750], [10, 690]]],
  'puff-b': ['cut/puff.png', [[398, 160], [470, 140], [530, 110], [560, 30], [680, -8], [880, 20], [1080, 80], [1200, 130], [1250, 230], [1205, 330], [1190, 400], [1000, 420], [780, 436], [600, 436], [480, 428], [395, 385], [420, 280]]],
  'patties-a': ['cut/patties.png', [[432, 168], [470, 100], [560, 28], [680, -8], [790, 28], [860, 110], [892, 230], [878, 340], [800, 450], [700, 515], [600, 542], [520, 510], [512, 420], [500, 300], [470, 220]]],
  'patties-b': ['cut/patties.png', [[45, 260], [120, 185], [220, 140], [300, 130], [400, 165], [470, 230], [505, 310], [518, 420], [495, 500], [440, 575], [300, 566], [150, 554], [40, 540], [12, 460], [22, 350]]],
  'fruit-cake-a': ['cut/fruit-cake.png', [[150, 220], [200, 130], [285, 30], [360, 18], [430, 70], [480, 0], [560, 20], [660, 70], [760, 160], [815, 240], [822, 290], [770, 370], [690, 474], [600, 440], [520, 415], [450, 468], [380, 440], [280, 370], [180, 290]]],
  'nankhatai-a': ['cut/nankhatai.png', [[440, 790], [455, 720], [505, 645], [590, 590], [690, 567], [790, 583], [865, 640], [903, 720], [900, 810], [860, 900], [780, 970], [670, 998], [580, 985], [500, 925], [450, 860]]],
  'nankhatai-b': ['cut/nankhatai.png', [[512, 400], [530, 325], [590, 255], [680, 215], [770, 212], [870, 245], [945, 315], [972, 400], [960, 490], [920, 565], [860, 615], [790, 580], [690, 565], [600, 585], [545, 540], [518, 480]]],
  'rusk-a': ['cut/rusk.png', [[782, 480], [800, 440], [862, 392], [960, 400], [1080, 430], [1190, 480], [1215, 540], [1212, 640], [1240, 660], [1222, 740], [1182, 855], [1060, 826], [900, 775], [812, 735], [820, 660], [796, 610]]],
  'rusk-b': ['cut/rusk.png', [[812, 730], [822, 650], [848, 558], [960, 580], [1080, 615], [1190, 640], [1240, 660], [1222, 740], [1182, 855], [1060, 826], [900, 775]]],
}
// Smooth closed curve through the points (Catmull-Rom as Béziers).
const curve = (p) => {
  const n = p.length
  let d = `M${p[0]}`
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [p[(i - 1 + n) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]]
    d += `C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`
  }
  return d + 'Z'
}
for (const [name, [file, pts]] of Object.entries(P)) {
  const image = sharp(path.join(src, file)).ensureAlpha()
  const { width: w, height: h } = await image.metadata()
  let raw = await image.png().toBuffer()
  if (pts) {
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><filter id="f"><feGaussianBlur stdDeviation="1.6"/></filter></defs><path d="${curve(pts)}" fill="#fff" filter="url(#f)"/></svg>`)
    raw = await sharp(raw).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
  }
  let cut = sharp(await sharp(raw).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 }).png().toBuffer())
  // the pav photograph is darker than the cut-outs, and buns and rusk need lifting to sit in the same set
  if (name.startsWith('pav')) cut = cut.modulate({ brightness: 1.16, saturation: 1.12 }).linear([1.08, 1.04, 0.98], [4, 2, 0])
  if (name.startsWith('bun')) cut = cut.modulate({ brightness: 1.3, saturation: 0.92 })
  if (name.startsWith('rusk')) cut = cut.modulate({ brightness: 1.14, saturation: 0.86, hue: 8 })
  if (name.startsWith('patties')) cut = cut.modulate({ brightness: 1.06 })
  const png = await cut.resize({ width: 640, withoutEnlargement: true }).png().toBuffer()
  fs.writeFileSync(path.join(out, `${name}.png`), png)
  // Dough: the same shape before the oven, pale and warm.
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < data.length; i += 4) {
    const l = (0.35 * data[i] + 0.55 * data[i + 1] + 0.1 * data[i + 2]) / 255
    const v = Math.pow(l, 0.6)
    data[i] = Math.min(255, 150 + v * 132)
    data[i + 1] = Math.min(255, 100 + v * 162)
    data[i + 2] = Math.min(255, 48 + v * 176)
  }
  await sharp(data, { raw: info }).blur(0.8).png().toFile(path.join(out, `${name}-dough.png`))
}
console.log('done')
