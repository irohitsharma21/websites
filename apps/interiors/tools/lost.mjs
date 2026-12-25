#!/usr/bin/env node
// The 404 room: the same room and the same light layers as the home page, with "404" painted on the wall
// where the studio's name usually is. Baked twice, at 1 pm and at 8 pm, so the page can switch the lamp on.
//   node apps/interiors/tools/lost.mjs
// out: public/img/room/lost-{day,night}-<w>.{avif,webp} and their two entries in content/images.json
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const APP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const IN = path.join(APP, 'assets-src/renders')
const OUT = path.join(APP, 'public/img/room')
const W = 1600, H = 1200
const REF = { wall: 0.7, floor: 0.55, sofa: 0.92 }
const LOOK = { wall: '#34503F', ink: '#E3A27E', sofa: '#CFC5B0', floor: [0.56, 0.47, 0.42] } // bottle wall, clay paint, oat linen, walnut
const raw = (f) => sharp(path.join(IN, f)).removeAlpha().raw().toBuffer()
const lin = new Float32Array(256).map((_, i) => Math.pow(i / 255, 2.2))
const hexLin = (hex) => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2))

const four = (x) => `<g transform="translate(${x} 0)" clip-path="url(#d)"><path d="M41,-6 V106 M41,-14 L5,74 M0,73 H58"/></g>`
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#000"/>
<clipPath id="c"><rect width="180" height="100"/></clipPath><clipPath id="d"><rect width="58" height="100"/></clipPath>
<g transform="translate(408 150) scale(4.35 4.16)" clip-path="url(#c)" fill="none" stroke="#fff" stroke-width="14" stroke-miterlimit="10">
${four(0)}<rect x="72" y="7" width="38" height="86" rx="19"/>${four(122)}</g></svg>`
const digits = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer()
const mask = await raw('sofa_mask.png')
const wood = await raw('floor_wood_floor.png')

const file = path.join(APP, 'content/images.json')
const images = JSON.parse(fs.readFileSync(file, 'utf8'))
for (const [name, time] of [['lost-day', 'noon'], ['lost-night', 'evening']]) {
  const L = {}
  for (const l of ['other', 'wall', 'floor', 'sofa']) L[l] = await raw(`${time}_${l}.png`)
  const Aw = hexLin(LOOK.wall).map((v) => v / REF.wall), Ai = hexLin(LOOK.ink).map((v) => v / REF.wall), As = hexLin(LOOK.sofa).map((v) => v / REF.sofa)
  const bounce = Aw.map((v) => 1 + (v - 1) * 0.14)
  const out = Buffer.alloc(W * H * 3)
  for (let i = 0; i < out.length; i += 3) {
    const m = mask[i] / 255, k = digits[i] / 255
    for (let c = 0; c < 3; c++) {
      const Af = lin[Math.round(wood[i + c] * LOOK.floor[c])] / REF.floor
      const v = (lin[L.other[i + c]] + lin[L.floor[i + c]] * Af + lin[L.sofa[i + c]] * (1 + (As[c] - 1) * m)) * bounce[c] + lin[L.wall[i + c]] * (Aw[c] + (Ai[c] - Aw[c]) * k)
      out[i + c] = Math.round(Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2) * 255)
    }
  }
  const pic = () => sharp(out, { raw: { width: W, height: H, channels: 3 } })
  const widths = [768, 1080, 1600]
  for (const w of widths) {
    await pic().resize(w).avif({ quality: 56, effort: 4 }).toFile(path.join(OUT, `${name}-${w}.avif`))
    await pic().resize(w).webp({ quality: 80, effort: 5 }).toFile(path.join(OUT, `${name}-${w}.webp`))
  }
  const blur = await pic().resize(20).webp({ quality: 40 }).toBuffer()
  images[`room/${name}`] = { src: `/img/room/${name}`, w: W, h: H, widths, blur: `data:image/webp;base64,${blur.toString('base64')}`, color: time === 'noon' ? '#4b5145' : '#2b2a22' }
}
fs.writeFileSync(file, JSON.stringify(images, null, 2) + '\n')
