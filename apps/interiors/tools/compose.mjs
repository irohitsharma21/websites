#!/usr/bin/env node
// Turn the Blender layers into what the page loads, and bake a few finished stills with the same maths
// the page's shader uses (so the poster and the live canvas match to the pixel).
//   node apps/interiors/tools/compose.mjs
// in : assets-src/renders/{morning,noon,evening}_{other,wall,floor,sofa}.png, floor_*.png, sofa_mask.png
// out: public/room/<time>-{1600,1000}.webp   2 × 2 atlas: other | wall / floor | sofa
//      public/room/floor-<id>-{1600,1000}.webp, public/room/mask-{1600,1000}.webp
//      assets-src/img/room/<name>.jpg         baked stills (then: node scripts/img.mjs interiors)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { lettersSvg } from './letters.mjs'

const APP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const IN = path.join(APP, 'assets-src/renders')
const OUT = path.join(APP, 'public/room')
const STILLS = path.join(APP, 'assets-src/img/room')
fs.mkdirSync(OUT, { recursive: true })
fs.mkdirSync(STILLS, { recursive: true })
const W = 1600, H = 1200
const REF = { wall: 0.7, floor: 0.55, sofa: 0.92 }
const FLOOR_LINE = 0.598
const TIMES = ['morning', 'noon', 'evening']
const FLOORS = { oak: { src: 'herringbone_parquet', mul: [1.0, 0.97, 0.92] }, stone: { src: 'marble_01', mul: [1.04, 1.02, 0.98] }, walnut: { src: 'wood_floor', mul: [0.56, 0.47, 0.42] } }
const WALLS = { sage: '#D0D5C6', chuna: '#EDE8DC', clay: '#D2A98A', bottle: '#34503F' }
const INKS = { sage: '#2E4A3A', chuna: '#BF8C6B', clay: '#F1ECE0', bottle: '#CBD2BF' }
const SIZES = [1600, 1280, 1000]
const SOFAS = { oat: '#CFC5B0', rust: '#9C4B2B', moss: '#66714A', neel: '#33426B' }

const raw = (f) => sharp(path.join(IN, f)).removeAlpha().raw().toBuffer()
const lin = new Float32Array(256).map((_, i) => Math.pow(i / 255, 2.2))
const hexLin = (hex) => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2))

// ---------- floors: tint, flatten everything above the floor line (never sampled), save
const floorBuf = {}
for (const [id, f] of Object.entries(FLOORS)) {
  const b = Buffer.from(await raw(`floor_${f.src}.png`))
  const cut = Math.floor((FLOOR_LINE - 0.02) * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3
    for (let c = 0; c < 3; c++) b[i + c] = y < cut ? 128 : Math.max(0, Math.min(255, Math.round(b[i + c] * f.mul[c])))
  }
  floorBuf[id] = b
  for (const w of SIZES) await sharp(b, { raw: { width: W, height: H, channels: 3 } }).resize(w).webp({ quality: 80, effort: 5 }).toFile(path.join(OUT, `floor-${id}-${w}.webp`))
}
// ---------- masks: R = sofa fabric, G = the name painted on the back wall (lossless, so the channels stay apart)
const sofaMask = await raw('sofa_mask.png')
const letters = await sharp(Buffer.from(lettersSvg(W, H))).removeAlpha().raw().toBuffer()
const maskBuf = Buffer.alloc(W * H * 3)
for (let p = 0; p < W * H; p++) { maskBuf[p * 3] = sofaMask[p * 3]; maskBuf[p * 3 + 1] = letters[p * 3]; maskBuf[p * 3 + 2] = 0 }
for (const w of SIZES) await sharp(maskBuf, { raw: { width: W, height: H, channels: 3 } }).resize(w).webp({ lossless: true, effort: 5 }).toFile(path.join(OUT, `mask-${w}.webp`))

// ---------- atlases
const layers = {}
for (const t of TIMES) {
  layers[t] = {}
  for (const l of ['other', 'wall', 'floor', 'sofa']) layers[t][l] = await raw(`${t}_${l}.png`)
  for (const w of SIZES) {
    const h = (w * 3) / 4
    const tile = async (l) => ({ input: await sharp(layers[t][l], { raw: { width: W, height: H, channels: 3 } }).resize(w, h).png().toBuffer() })
    const parts = await Promise.all(['other', 'wall', 'floor', 'sofa'].map(tile))
    await sharp({ create: { width: w * 2, height: h * 2, channels: 3, background: '#000' } })
      .composite([{ ...parts[0], left: 0, top: 0 }, { ...parts[1], left: w, top: 0 }, { ...parts[2], left: 0, top: h }, { ...parts[3], left: w, top: h }])
      .webp({ quality: w === 1000 ? 86 : 90, effort: 5 })
      .toFile(path.join(OUT, `${t}-${w}.webp`))
  }
}

// ---------- baked stills
function bake(look, withLetters = false) {
  const L = layers[look.time], fl = floorBuf[look.floor]
  const Aw = hexLin(WALLS[look.wall]).map((v) => v / REF.wall)
  const Ai = hexLin(INKS[look.wall]).map((v) => v / REF.wall)
  const As = hexLin(SOFAS[look.sofa]).map((v) => v / REF.sofa)
  const bounce = Aw.map((v) => 1 + (v - 1) * 0.14)
  const out = Buffer.alloc(W * H * 3)
  for (let p = 0; p < W * H; p++) {
    const i = p * 3
    const m = maskBuf[i] / 255
    const k = withLetters ? maskBuf[i + 1] / 255 : 0
    for (let c = 0; c < 3; c++) {
      const Af = lin[fl[i + c]] / REF.floor
      const s = 1 + (As[c] - 1) * m
      const wall = Aw[c] + (Ai[c] - Aw[c]) * k
      const v = (lin[L.other[i + c]] + lin[L.floor[i + c]] * Af + lin[L.sofa[i + c]] * s) * bounce[c] + lin[L.wall[i + c]] * wall
      out[i + c] = Math.round(Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2) * 255)
    }
  }
  return out
}
const stills = {
  default: [{ wall: 'sage', floor: 'oak', sofa: 'rust', time: 'morning' }, true],
  before: [{ wall: 'chuna', floor: 'stone', sofa: 'oat', time: 'noon' }, false],
  after: [{ wall: 'bottle', floor: 'walnut', sofa: 'rust', time: 'evening' }, true],
}
for (const [name, [look, k]] of Object.entries(stills)) {
  await sharp(bake(look, k), { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 93, chromaSubsampling: '4:4:4' }).toFile(path.join(STILLS, `${name}.jpg`))
}
// ---------- the three finished rooms (blender/rooms.py), straight from the render
const ROOMS = path.join(APP, 'assets-src/img/rooms')
fs.mkdirSync(ROOMS, { recursive: true })
for (const [name, src] of Object.entries({ dining: 'room_dining', bedroom: 'room_bedroom', drawing: 'room_drawing', seat: 'room_drawing_detail' })) {
  await sharp(path.join(IN, `${src}.png`)).removeAlpha().jpeg({ quality: 93, chromaSubsampling: '4:4:4' }).toFile(path.join(ROOMS, `${name}.jpg`))
}
// ---------- material samples for the board (straight crops of the CC0 textures)
const MAT = path.join(APP, 'assets-src/img/mat')
fs.mkdirSync(MAT, { recursive: true })
for (const [id, f] of Object.entries(FLOORS)) {
  const mul = f.mul
  await sharp(path.join(APP, 'assets-src/tex', f.src, f.src + '.jpg')).extract({ left: 300, top: 300, width: 1100, height: 1100 }).resize(720, 720).linear(mul, [0, 0, 0]).jpeg({ quality: 90 }).toFile(path.join(MAT, `${id}.jpg`))
}
for (const f of fs.readdirSync(OUT)) console.log(f, Math.round(fs.statSync(path.join(OUT, f)).size / 1024) + ' KB')
