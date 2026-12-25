// From raw renders to the pictures the site uses: joins the two halves of wide renders, grades every layer the same way,
// adds haze and blur by distance, cuts out the bus, and writes where things stand to content/scene.json.
//   node apps/school/blender/finish.mjs && node scripts/img.mjs school --widths 480,768,900,1080,1440,1920,2400 --avif 52
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const app = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const R = path.join(app, 'assets-src/renders')
const I = path.join(app, 'assets-src/img')
const has = (n) => fs.existsSync(path.join(R, n + '.png')) || fs.existsSync(path.join(R, n + '.0.png'))

async function load(n) {
  const one = path.join(R, n + '.png')
  const raw = (f) => sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  if (!fs.existsSync(path.join(R, n + '.0.png'))) return raw(one)
  const [a, b] = await Promise.all([raw(path.join(R, n + '.0.png')), raw(path.join(R, n + '.1.png'))])
  if (a.info.width < a.info.height + 200 && a.info.width === b.info.width && a.info.width < 1100) {
    // top and bottom halves of a tall picture
    const W = a.info.width
    const H = Math.round((a.info.height + b.info.height) / 1.04)
    const y1 = H - b.info.height
    const over = a.info.height - y1
    const out = Buffer.alloc(W * H * 4)
    for (let y = 0; y < H; y++) {
      const k = y < y1 ? 0 : y >= a.info.height ? 1 : (y - y1) / over
      for (let x = 0; x < W * 4; x++) out[y * W * 4 + x] = k === 0 ? a.data[y * W * 4 + x] : k === 1 ? b.data[(y - y1) * W * 4 + x] : Math.round(a.data[y * W * 4 + x] * (1 - k) + b.data[(y - y1) * W * 4 + x] * k)
    }
    return { data: out, info: { width: W, height: H, channels: 4 } }
  }
  const H = a.info.height
  const W = Math.round((a.info.width / 0.52 + b.info.width / 0.52) / 2)
  const x1 = W - b.info.width
  const over = a.info.width - x1
  const out = Buffer.alloc(W * H * 4)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4
      const ia = (y * a.info.width + x) * 4
      const ib = (y * b.info.width + x - x1) * 4
      const k = x < x1 ? 0 : x >= a.info.width ? 1 : (x - x1) / over
      for (let c = 0; c < 4; c++) out[o + c] = k === 0 ? a.data[ia + c] : k === 1 ? b.data[ib + c] : Math.round(a.data[ia + c] * (1 - k) + b.data[ib + c] * k)
    }
  return { data: out, info: { width: W, height: H, channels: 4 } }
}

/** One film look for everything: a soft S-curve, warm lights, cool deep shadows, a little more colour. */
function grade({ data, info }, { haze = 0, hazeTo = [172, 208, 240], sat = 1.12, contrast = 0.16, warm = 1, lift = 0 } = {}) {
  const d = Buffer.from(data)
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue
    let r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255
    const s = (v) => { v = v + lift * (1 - v); const t = v * v * (3 - 2 * v); return v + (t - v) * contrast * 2 }
    r = s(r); g = s(g); b = s(b)
    const l = 0.3 * r + 0.59 * g + 0.11 * b
    r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat
    r *= 1 + 0.045 * l * warm; b *= 1 - 0.06 * l * warm; b += 0.018 * (1 - l) * warm
    const m = (v, h) => Math.max(0, Math.min(255, Math.round(v * 255 * (1 - haze) + h * haze)))
    d[i] = m(r, hazeTo[0]); d[i + 1] = m(g, hazeTo[1]); d[i + 2] = m(b, hazeTo[2])
  }
  return { data: d, info }
}
const img = ({ data, info }) => sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
async function save(n, p) {
  const f = path.join(I, n + '.png'); fs.mkdirSync(path.dirname(f), { recursive: true }); await p.png().toFile(f); console.log(n)
}
function bbox({ data, info }, min = 6) {
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > min) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }
}

const sceneFile = path.join(app, 'content/scene.json')
const scene = fs.existsSync(sceneFile) ? JSON.parse(fs.readFileSync(sceneFile, 'utf8')) : {}
const CAM = { l: { x: -7, f: 2420 / 2000, hor: 0.41, asp: 2, bus: -12.4 }, p: { x: 0, f: 2870 / 900, hor: 0.43, asp: 0.5625, bus: -9.9 } }
const pct = (v) => +(v * 100).toFixed(3)

for (const k of ['l', 'p']) {
  const H = `hero-${k}-morning-`
  if (has(H + 'mid')) await save(`hero/${k}-mid`, img(grade(await load(H + 'mid'))))
  if (has(H + 'trees')) await save(`hero/${k}-trees`, img(grade(await load(H + 'trees'))))
  if (has(H + 'back')) await save(`hero/${k}-back`, img(grade(await load(H + 'back'), { haze: 0.3, sat: 1.05 })).blur(1.1))
  if (has(H + 'near')) await save(`hero/${k}-near`, img(grade(await load(H + 'near'))).blur(9))
  if (has(H + 'bus')) {
    const b = grade(await load(H + 'bus'))
    // the road catches a faint veil as well as the bus's shadow: take the veil off, keep the shadow
    for (let i = 3; i < b.data.length; i += 4) { const a = b.data[i]; b.data[i] = a < 250 ? Math.max(0, Math.round(((a - 28) * 250) / 222)) : a }
    const q = bbox(b, 8); const W = b.info.width, HH = b.info.height
    await save(`hero/${k}-bus`, img(b).extract(q))
    const c = CAM[k]; const by = -14.2 - 1.12 + 0.16 - 0.14; const d = by + 70
    const wheel = (wx) => { const cx = 0.5 + (c.f * (c.bus + wx - c.x)) / d; const cy = c.hor + (c.f * c.asp * (9.5 - 0.47)) / d; const r = (c.f * 0.3) / d
      return { x: pct((cx * W - q.left) / q.width), y: pct((cy * HH - q.top) / q.height), r: pct((r * W) / q.width) } }
    scene[k] = { bus: { x: pct(q.left / W), y: pct(q.top / HH), w: pct(q.width / W), ar: +(q.width / q.height).toFixed(4) }, wheels: [wheel(1.45), wheel(5.55)] }
  }
  const N = `hero-${k}-night-all`; if (has(N)) await save(`night/${k}-on`, img(grade(await load(N), { sat: 1.1, contrast: 0.1, warm: 0.4, lift: 0.05 })))
  const O = `hero-${k}-nightoff-all`; if (has(O)) await save(`night/${k}-off`, img(grade(await load(O), { sat: 1.1, contrast: 0.1, warm: 0.4, lift: 0.05 })))
  for (const t of ['morning', 'noon', 'gold', 'night']) {
    const y = `yard-${k}-${t}-all`; if (has(y)) await save(`yard/${k}-${t}`, img(grade(await load(y), t === 'night' ? { sat: 1.1, contrast: 0.1, warm: 0.4, lift: 0.05 } : {})))
  }
}
// Page heads: the wide picture cut close round the school, fading out at its left edge.
const flat = async () => { // the day picture is the finished layers laid on each other
  const L = (n) => path.join(I, `hero/l-${n}.png`); const { width, height } = await sharp(L('mid')).metadata(); const b = scene.l.bus
  return sharp(L('back')).composite([{ input: L('mid') }, { input: L('bus'), left: Math.round((b.x * width) / 100), top: Math.round((b.y * height) / 100) }, { input: L('trees') }]).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
}
for (const [src, name, o] of [['hero-l-morning-trees', 'day'], ['hero-l-night-all', 'night', { sat: 1.1, contrast: 0.1, warm: 0.4, lift: 0.05 }]]) if (has(src)) {
  const g = o ? grade(await load(src), o) : await flat(); const W = g.info.width, H = g.info.height; const x0 = Math.round(W * 0.23), y0 = Math.round(H * 0.14)
  for (let y = 0; y < H; y++) for (let x = x0; x < W * 0.4; x++) { const t = Math.min(1, (x - x0) / (W * 0.13)); g.data[(y * W + x) * 4 + 3] *= t * t * (3 - 2 * t) }
  await save(`head/${name}`, img(g).extract({ left: x0, top: y0, width: Math.round(W * 0.68), height: Math.round(H * 0.78) }))
}
for (const c of ['coins', 'form', 'zones', 'lamp']) if (has('p-' + c)) await save('cards/' + c, img(grade(await load('p-' + c))).flatten({ background: '#000' }))
if (has('p-bell-bg')) await save('cards/bell-bg', img(grade(await load('p-bell-bg'))).flatten({ background: '#e8a21c' }))
if (has('p-bell-bell')) {
  const b = grade(await load('p-bell-bell')); const q = bbox(b)
  await save('cards/bell', img(b).extract(q))
  scene.bell = { x: pct(q.left / b.info.width), y: pct(q.top / b.info.height), w: pct(q.width / b.info.width) }
}
for (const c of ['cloud1', 'cloud2', 'kite', 'leaf0', 'leaf1', 'leaf2']) if (has('p-' + c)) { const b = grade(await load('p-' + c), c.startsWith('cloud') ? { sat: 1, contrast: 0.05, lift: 0.12 } : {}); await save('bits/' + c, img(b).extract(bbox(b))) }
fs.writeFileSync(sceneFile, JSON.stringify(scene, null, 1) + '\n')
