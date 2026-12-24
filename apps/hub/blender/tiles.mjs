#!/usr/bin/env node
// Stitch the rendered blocks into two aligned strips (lights off / lights on), add a soft glow to the lit one,
// then cut one tile per shop + a strip of lit pavement per shop + the foreground sprites.
//   node apps/hub/blender/tiles.mjs            (after the renders in assets-src/street/raw exist)
// out: assets-src/img/street/{off,on,spill,fg}/*.png, assets-src/img/og/street.png, content/street.json
// then: node scripts/img.mjs hub
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const APP = path.resolve(HERE, '..')
const RAW = path.join(APP, 'assets-src/street/raw')
const OUT = path.join(APP, 'assets-src/img/street')
const layout = JSON.parse(fs.readFileSync(path.join(HERE, 'layout.json'), 'utf8'))
const SCALE = 0.9
const PX = Math.round(layout.ppm * SCALE) // 120 px per metre
const H = Math.round((layout.smax - layout.smin) * PX)
const BLOCK = 21.8
const PAD = 0.4
const N = 6
const W = Math.round(layout.total * PX)
// below this line the picture is only pavement and road (no plinths or steps), so lit ground can spill sideways
const GROUND_PX = Math.round((-0.03 - layout.smin) * PX)
const SPILL_M = 1.5
// the road is wet: below the render the strip is continued downwards and mirrors the buildings
const EXT = 300
const ROAD_PX = 92
const H2 = H + EXT
const G2 = GROUND_PX + EXT
const NIGHT = [10, 18, 32]
const m2px = (m) => Math.round(m * PX)
sharp.cache(false)

async function stitch(pass) {
  const parts = []
  for (let i = 0; i < N; i++) {
    const file = path.join(RAW, `${pass}_${i}.png`)
    if (!fs.existsSync(file)) throw new Error(`missing ${file}`)
    const input = await sharp(file).extract({ left: m2px(PAD), top: 0, width: m2px(BLOCK), height: H }).png().toBuffer()
    parts.push({ input, left: i * m2px(BLOCK), top: 0 })
  }
  return sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }, limitInputPixels: false })
    .composite(parts)
    .png()
    .toBuffer()
}

async function glow(buf) {
  const alpha = await sharp(buf, { limitInputPixels: false }).extractChannel(3).toBuffer()
  const rgb = await sharp(buf, { limitInputPixels: false }).removeAlpha().png().toBuffer()
  const halo = await sharp(rgb, { limitInputPixels: false }).linear(2.4, -2.4 * 178).blur(9).modulate({ brightness: 0.75 }).png().toBuffer()
  const wide = await sharp(rgb, { limitInputPixels: false }).linear(2.0, -2.0 * 150).blur(34).modulate({ brightness: 0.4 }).png().toBuffer()
  const lit = await sharp(rgb, { limitInputPixels: false })
    .composite([
      { input: wide, blend: 'screen' },
      { input: halo, blend: 'screen' },
    ])
    .removeAlpha()
    .png()
    .toBuffer()
  // put the render's own transparency back by hand (sky stays clear)
  const l = await sharp(lit, { limitInputPixels: false }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const a = await sharp(alpha, { limitInputPixels: false }).extractChannel(0).raw().toBuffer()
  const n = l.info.width * l.info.height
  const out = Buffer.alloc(n * 4)
  for (let i = 0; i < n; i++) {
    out[i * 4] = l.data[i * 3]
    out[i * 4 + 1] = l.data[i * 3 + 1]
    out[i * 4 + 2] = l.data[i * 3 + 2]
    out[i * 4 + 3] = a[i]
  }
  return sharp(out, { raw: { width: l.info.width, height: l.info.height, channels: 4 }, limitInputPixels: false }).png().toBuffer()
}

async function wet(buf, gain) {
  const opt = { limitInputPixels: false }
  const RH = ROAD_PX + EXT
  // what the road mirrors: everything above the foot of the buildings, upside down, squashed and smeared downwards
  const src = await sharp(buf, opt).extract({ left: 0, top: 0, width: W, height: H - GROUND_PX }).flip().png().toBuffer()
  const small = await sharp(src, opt).resize(Math.round(W / 3), Math.round(RH / 7), { fit: 'fill', kernel: 'cubic' }).png().toBuffer()
  const r = await sharp(small, opt).resize(W, RH, { fit: 'fill', kernel: 'cubic' }).blur(1.4).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const d = r.data
  for (let y = 0; y < RH; y++) {
    const k = 1 - y / RH
    const ripple = 0.84 + 0.16 * Math.sin(y * 0.55 + Math.sin(y * 0.13) * 2.2)
    const fade = Math.pow(k, 1.2) * 0.96 * ripple
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      d[i] = Math.min(255, d[i] * gain)
      d[i + 1] = Math.min(255, d[i + 1] * gain)
      d[i + 2] = Math.min(255, d[i + 2] * gain)
      d[i + 3] = d[i + 3] * fade
    }
  }
  const refl = await sharp(d, { raw: { width: W, height: RH, channels: 4 }, limitInputPixels: false }).png().toBuffer()
  // the road itself, continued from the last rows of the render and sinking into the night
  const e = await sharp(buf, opt).extract({ left: 0, top: H - 12, width: W, height: 12 }).removeAlpha().resize(W, EXT, { fit: 'fill' }).blur(10).raw().toBuffer({ resolveWithObject: true })
  const ed = e.data
  for (let y = 0; y < EXT; y++) {
    const t = Math.pow(y / EXT, 0.9) * 0.94
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3
      ed[i] = ed[i] * (1 - t) + NIGHT[0] * t
      ed[i + 1] = ed[i + 1] * (1 - t) + NIGHT[1] * t
      ed[i + 2] = ed[i + 2] * (1 - t) + NIGHT[2] * t
    }
  }
  const road = await sharp(ed, { raw: { width: W, height: EXT, channels: 3 }, limitInputPixels: false }).png().toBuffer()
  return sharp(buf, opt)
    .extend({ bottom: EXT, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .composite([
      { input: road, left: 0, top: H },
      { input: refl, left: 0, top: H - ROAD_PX, blend: 'screen' },
    ])
    .png()
    .toBuffer()
}

const cut = (buf, left, width, top = 0, height = H2) =>
  sharp(buf, { limitInputPixels: false }).extract({ left: Math.max(0, left), top, width: Math.min(width, W - Math.max(0, left)), height })

const off = await wet(await stitch('off'), 0.85)
const on = await wet(await glow(await stitch('on')), 1.35)
for (const d of ['off', 'on', 'spill', 'fg']) fs.mkdirSync(path.join(OUT, d), { recursive: true })
fs.mkdirSync(path.join(APP, 'assets-src/img/og'), { recursive: true })

const tiles = []
for (const t of layout.tiles) {
  const left = m2px(t.x0)
  const width = m2px(t.x1 - t.x0)
  await cut(off, left, width).png().toFile(path.join(OUT, 'off', `${t.slug}.png`))
  await cut(on, left, width).png().toFile(path.join(OUT, 'on', `${t.slug}.png`))
  // lit pavement and road, reaching past the shop on both sides and fading out
  const sm = m2px(SPILL_M)
  const sw = width + 2 * sm
  const band = await cut(on, left - sm, sw, H2 - G2, G2).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { data, info } = band
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const edge = Math.min(x, info.width - 1 - x)
      if (edge < sm) {
        const k = edge / sm
        const a = k * k * (3 - 2 * k)
        const i = (y * info.width + x) * 4 + 3
        data[i] = Math.round(data[i] * a)
      }
    }
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(path.join(OUT, 'spill', `${t.slug}.png`))
  tiles.push({ slug: t.slug, w: width, m: +(t.x1 - t.x0).toFixed(2) })
}
// scenery at both ends (never lit)
const capW = m2px(layout.cap)
await cut(off, 0, capW).png().toFile(path.join(OUT, 'off', 'cap-left.png'))
await cut(off, W - capW, capW).png().toFile(path.join(OUT, 'off', 'cap-right.png'))

// foreground sprites: trim the empty sides, keep full height so they sit on the same ground line
const sprites = []
for (const s of layout.sprites) {
  const file = path.join(RAW, 'fg', `${s.name}.png`)
  if (!fs.existsSync(file)) continue
  await sharp(file).png().toFile(path.join(OUT, 'fg', `${s.name}.png`))
  const meta = await sharp(file).metadata()
  sprites.push({ name: s.name, w: meta.width, h: meta.height })
}

// share-image backdrop: the first shops, lit, on the dusk sky
const ogW = 2400
const ogH = 1260
const stripH = 1040
const k = stripH / H2
const crop = await cut(on, m2px(5.2), Math.round(ogW / k)).resize({ height: stripH }).png().toBuffer()
const sky = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${ogW}" height="${ogH}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d1f"/><stop offset="0.14" stop-color="#22305c"/><stop offset="0.22" stop-color="#4a3d66"/><stop offset="0.3" stop-color="#ee8d4a"/><stop offset="0.38" stop-color="#ffbf66"/><stop offset="0.6" stop-color="#0a1220"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
)
await sharp(sky).composite([{ input: crop, left: 0, top: ogH - stripH }]).png().toFile(path.join(APP, 'assets-src/img/og/street.png'))

fs.writeFileSync(
  path.join(APP, 'content/street.json'),
  JSON.stringify({ px: PX, height: H2, base: H, ground: G2, spill: m2px(SPILL_M), cap: capW, tiles, sprites }, null, 1) + '\n',
)
console.log(`strip ${W}x${H2}; ${tiles.length} shops; ${sprites.length} sprites; ground band ${GROUND_PX}px`)
