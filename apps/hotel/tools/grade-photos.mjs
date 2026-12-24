// Grades the free-licence photographs to the site's hours, so they read as one set by one photographer.
//   node apps/hotel/tools/grade-photos.mjs            (then: node scripts/img.mjs hotel)
// in : assets-src/photos/*.jpg      out: assets-src/img/{room,side,table,land}/*.jpg|png
// Each main room picture is made twice from the same frame: `<id>-before` (the light before its hour) and `<id>` (its hour).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const APP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const IN = path.join(APP, 'assets-src/photos')
const OUT = path.join(APP, 'assets-src/img')
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)

/** sat, gain [r,g,b], gamma, contrast, low = colour the shadows lean to, high = colour the highlights lean to (with amounts) */
const HOURS = {
  neutral: { sat: 0.86, gain: [1.02, 1, 0.97], gamma: 1.0, con: 0.12, low: '#1c1a33', lowA: 0.22, high: '#fff0dc', highA: 0.12 },
  dusk: { sat: 0.92, gain: [0.98, 0.88, 0.86], gamma: 1.22, con: 0.28, low: '#1d1b46', lowA: 0.42, high: '#ffc98a', highA: 0.3 },
  cool: { sat: 0.5, gain: [0.66, 0.76, 0.98], gamma: 1.4, con: 0.12, low: '#121a3c', lowA: 0.45, high: '#b9cdf0', highA: 0.4 },
  morning: { sat: 0.86, gain: [1.0, 0.99, 0.99], gamma: 0.96, con: 0.16, low: '#17203e', lowA: 0.26, high: '#eaf3ff', highA: 0.22 },
  predawn: { sat: 0.42, gain: [0.5, 0.6, 0.92], gamma: 1.5, con: 0.12, low: '#0f1638', lowA: 0.5, high: '#8fa6dc', highA: 0.55 },
  dawn: { sat: 0.92, gain: [1.03, 0.92, 0.9], gamma: 1.08, con: 0.2, low: '#2a1f4a', lowA: 0.36, high: '#ffb9a0', highA: 0.52 },
  late: { sat: 0.72, gain: [0.8, 0.82, 0.98], gamma: 0.92, con: 0.08, low: '#1b2350', lowA: 0.42, high: '#ffd9b0', highA: 0.2 },
  evening: { sat: 0.95, gain: [1.0, 0.9, 0.8], gamma: 1.12, con: 0.26, low: '#0e1632', lowA: 0.4, high: '#ffcf8e', highA: 0.26 },
}

async function grade(src, dst, hour, { width = 2200, crop, grain = 0.018, ext = 'jpg', tweak = {} } = {}) {
  const h = { ...HOURS[hour], ...tweak }
  let im = sharp(path.join(IN, src + '.jpg')).rotate()
  if (crop) {
    const m = await im.metadata()
    const [l, t, r, b] = crop
    const x = Math.round(l * m.width), y = Math.round(t * m.height)
    im = im.extract({ left: x, top: y, width: Math.round(r * m.width) - x, height: Math.round(b * m.height) - y })
  }
  const { data, info } = await sharp(await im.toBuffer()).resize({ width, withoutEnlargement: true }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const low = hex(h.low), high = hex(h.high)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5
  for (let i = 0; i < data.length; i += 3) {
    let c = [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255]
    let l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    const g = rnd() * grain * 2
    for (let k = 0; k < 3; k++) {
      let v = l + (c[k] - l) * h.sat
      v = Math.pow(clamp(v * h.gain[k]), h.gamma)
      v = v + h.con * (ss(0, 1, v) - v) // gentle S
      c[k] = v
    }
    l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    const wl = (1 - ss(0, 0.45, l)) * h.lowA
    const wh = ss(0.55, 1, l) * h.highA
    for (let k = 0; k < 3; k++) {
      // shadows lift toward the hour's colour; highlights are tinted by it
      let v = c[k] + (low[k] * (0.35 + l) - c[k]) * wl
      v = v * (1 + (high[k] - 1) * wh)
      data[i + k] = Math.round(clamp(v + g) * 255)
    }
  }
  const file = path.join(OUT, dst + '.' + ext)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  await sharp(data, { raw: info }).jpeg({ quality: 93, chromaSubsampling: '4:4:4' }).toFile(file)
  console.log(dst, info.width, info.height)
}

const only = process.argv[2]
const jobs = [
  ['oak-room', 'room/oak-before', 'neutral', { tweak: { gamma: 0.9 } }],
  ['oak-room', 'room/oak', 'dusk'],
  ['deodar-room', 'room/deodar-before', 'cool'],
  ['deodar-room', 'room/deodar', 'morning', { tweak: { gamma: 0.86 } }],
  ['himdarshan-room', 'room/himdarshan-before', 'predawn', { tweak: { gamma: 1.2 } }],
  ['himdarshan-room', 'room/himdarshan', 'dawn', { tweak: { gamma: 1.0 } }],
  ['bagicha-room', 'room/bagicha-before', 'late'],
  ['bagicha-room', 'room/bagicha', 'evening', { tweak: { gamma: 0.92, con: 0.18 } }],
  ['oak-door', 'side/oak', 'dusk', { width: 1500, tweak: { gamma: 1.0 } }],
  ['deodar-balcony', 'side/deodar', 'morning', { crop: [0, 0.02, 0.53, 0.9], width: 1378 }],
  ['himdarshan-bath', 'side/himdarshan', 'dawn', { width: 1500, tweak: { highA: 0.3, sat: 0.8 } }],
  ['himdarshan-bukhari', 'side/bukhari', 'evening', { crop: [0.12, 0.285, 1, 1], width: 1800 }],
  ['bagicha-court', 'side/bagicha', 'evening', { width: 1500, tweak: { gamma: 0.74, con: 0.14 } }],
  ['table-hand', 'table/hand', 'evening', { tweak: { gamma: 1.0 } }],
  ['land-ridge', 'land/ridge', 'dusk', { width: 2560, tweak: { gamma: 1.05, highA: 0.42 } }],
  ['land-village', 'land/village', 'dusk', { width: 2560, tweak: { gamma: 1.0 } }],
  ['land-forest', 'land/forest', 'dusk', { width: 1500, crop: [0, 0.13, 1, 1], tweak: { sat: 0.5, gain: [1.08, 0.96, 0.86], gamma: 1.02, highA: 0.45 } }],
]
for (const [a, b, h, o] of jobs) if (!only || b.includes(only)) await grade(a, b, h, o)
