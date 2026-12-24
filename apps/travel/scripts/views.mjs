// Draw real mountains from open elevation data (Mapzen / AWS "terrain tiles", Terrarium, zoom 12) as pictures with a
// transparent sky: the pass at first light behind the dates, and one view for each of the other treks.
// Only the ground cover (snow line, grass, rock) and the light are chosen; every slope and skyline is the real one.
//   node apps/travel/scripts/views.mjs [name …] [--scale 0.3]     → assets-src/img/views/<name>.png + content/views.json
//   … --test az,az,az   renders small tries of one view from several directions into assets-src/tries/
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
const root = path.resolve(import.meta.dirname, '..')
const argv = process.argv.slice(2)
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv.splice(i, 2)[1] }
const SCALE = Number(opt('scale', 1)), TRY = opt('test', null), OVER = JSON.parse(opt('set', '{}'))
const Z = 12, n = 2 ** Z
const mix = (a, b, t) => a + (b - a) * t
const cl = (v, a, b) => Math.min(b, Math.max(a, v))
const ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const RAD = Math.PI / 180
const px = (lon) => ((lon + 180) / 360) * n * 256
const py = (lat) => ((1 - Math.asinh(Math.tan(lat * RAD)) / Math.PI) / 2) * n * 256

const DAY = { sun: [1.62, 1.3, 0.92], sky: [0.16, 0.25, 0.44], haze: [0.42, 0.64, 0.82] }
/* az: the way you look. dist: km from the point you look at. up: metres above that point. ty: where that point sits
   on the picture (0 top … 1 bottom). snow / forest: metres. dry: 0 green side … 1 cold desert. */
export const VIEWS = {
  // From the Kullu side above the pass, looking up the ridge to the two highest peaks near it, sun just up in the east.
  pass: { at: [32.2697, 77.3477], az: 150, dist: 2, up: 600, fov: 56, w: 2400, h: 1350, ty: 0.83, r: 15, sunAz: 78, sunEl: 9, snow: 4480, forest: 3300, dry: 0.45, depth: 40,
    light: { sun: [3.6, 1.6, 0.62], sky: [0.055, 0.125, 0.235], haze: [0.93, 0.27, 0.085] }, split: 2.6,
    marks: { 'Hampta Pass': [32.2697, 77.3477], Indrasan: [32.2134, 77.3969], 'Deo Tibba': [32.1949, 77.3826] } },
  // the lake, looking south-east
  'bhrigu-lake': { at: [32.2934, 77.2425], az: 128, dist: 1.7, up: 330, fov: 44, w: 1200, h: 1200, ty: 0.7, r: 15, sunAz: 232, sunEl: 30, snow: 4750, forest: 3500, dry: 0, depth: 46, light: DAY, lake: 130 },
  // south-west over Beas Kund
  'beas-kund': { at: [32.3597, 77.0853], az: 232, dist: 2.6, up: 900, fov: 44, w: 1200, h: 1200, ty: 0.9, r: 13, sunAz: 130, sunEl: 30, snow: 4400, forest: 3300, dry: 0, depth: 42, light: DAY, lake: 90 },
  // from the Pin side, evening
  'pin-bhaba-pass': { at: [31.787, 77.9961], az: 225, dist: 3.2, up: 420, fov: 44, w: 1200, h: 1200, ty: 0.7, r: 14, sunAz: 285, sunEl: 11, snow: 5050, forest: 3200, dry: 1, depth: 40, light: { sun: [3.1, 1.45, 0.62], sky: [0.07, 0.13, 0.24], haze: [0.95, 0.36, 0.14] } },
  // south-west over Kongmaru La
  'markha-valley': { at: [33.7903, 77.6174], az: 232, dist: 3.4, up: 420, fov: 32, w: 1200, h: 1200, ty: 0.82, r: 17, sunAz: 140, sunEl: 27, snow: 5600, forest: 0, dry: 1.4, depth: 46, light: { sun: [1.75, 1.3, 0.85], sky: [0.13, 0.2, 0.36], haze: [0.3, 0.55, 0.76] } },
  // the summit in winter, with the high ranges to the east
  kedarkantha: { at: [31.0225, 78.1719], az: 72, dist: 2.3, up: 330, fov: 40, w: 1200, h: 1200, ty: 0.6, r: 22, sunAz: 150, sunEl: 12, snow: 2700, forest: 3420, dry: 0, depth: 52, winter: true, light: { sun: [2.1, 1.25, 0.78], sky: [0.12, 0.2, 0.36], haze: [0.84, 0.52, 0.38] } },
  // the lake at Hemkund, above the valley
  'valley-of-flowers': { at: [30.6997, 79.6159], az: 78, dist: 2.2, up: 420, fov: 42, w: 1200, h: 1200, ty: 0.76, r: 16, sunAz: 175, sunEl: 34, snow: 4800, forest: 3650, dry: -0.4, depth: 34, light: { sun: [1.35, 1.25, 0.95], sky: [0.2, 0.28, 0.32], haze: [0.44, 0.6, 0.56] }, lake: 170 },
}

// ---------- elevation ----------
async function region([lat, lon], rKm) {
  const mpp = (156543.03392 * Math.cos(lat * RAD)) / n, R = (rKm * 1000) / mpp
  const cx = px(lon), cy = py(lat)
  const tx0 = Math.floor((cx - R) / 256), tx1 = Math.floor((cx + R) / 256), ty0 = Math.floor((cy - R) / 256), ty1 = Math.floor((cy + R) / 256)
  const W = (tx1 - tx0 + 1) * 256, H = (ty1 - ty0 + 1) * 256, dem = new Float32Array(W * H)
  const dir = path.join(root, 'assets-src/tiles')
  fs.mkdirSync(dir, { recursive: true })
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const f = path.join(dir, `${Z}-${tx}-${ty}.png`)
    if (!fs.existsSync(f)) {
      const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${tx}/${ty}.png`)
      if (!r.ok) throw new Error(`tile ${tx}/${ty}: ${r.status}`)
      fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()))
    }
    const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const i = (y * 256 + x) * info.channels
      dem[((ty - ty0) * 256 + y) * W + (tx - tx0) * 256 + x] = data[i] * 256 + data[i + 1] + data[i + 2] / 256 - 32768
    }
  }
  return { dem, W, H, mpp, ox: cx - tx0 * 256 - 0.5, oy: cy - ty0 * 256 - 0.5, toM: (la, lo) => [(px(lo) - cx) * mpp, (py(la) - cy) * mpp] }
}

// ---------- noise ----------
const hash = (x, y) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v) }

async function render(name, v, scale, layer = null) {
  const g = await region(v.at, v.r)
  const { dem, W: DW, H: DH, mpp } = g
  const D = (x, y) => dem[cl(y, 0, DH - 1) * DW + cl(x, 0, DW - 1)]
  const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - 3 * c + d - a) * t * t * t)
  const ground = (mx, my) => { // metres east, south of the target → height
    const x = mx / mpp + g.ox, y = my / mpp + g.oy, x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0
    return cr(
      cr(D(x0 - 1, y0 - 1), D(x0, y0 - 1), D(x0 + 1, y0 - 1), D(x0 + 2, y0 - 1), tx), cr(D(x0 - 1, y0), D(x0, y0), D(x0 + 1, y0), D(x0 + 2, y0), tx),
      cr(D(x0 - 1, y0 + 1), D(x0, y0 + 1), D(x0 + 1, y0 + 1), D(x0 + 2, y0 + 1), tx), cr(D(x0 - 1, y0 + 2), D(x0, y0 + 2), D(x0 + 1, y0 + 2), D(x0 + 2, y0 + 2), tx), ty)
  }
  // slope, sun and open sky on the elevation grid
  const sA = v.sunAz * RAD, sE = v.sunEl * RAD, sx = Math.sin(sA), sy = -Math.cos(sA), L = [Math.cos(sE) * sx, Math.cos(sE) * sy, Math.sin(sE)]
  const slopeG = new Float32Array(DW * DH), litG = new Float32Array(DW * DH), aoG = new Float32Array(DW * DH)
  const Db = (x, y) => { const x0 = Math.floor(x), y0 = Math.floor(y), a = x - x0, b = y - y0; return mix(mix(D(x0, y0), D(x0 + 1, y0), a), mix(D(x0, y0 + 1), D(x0 + 1, y0 + 1), a), b) }
  for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
    const k = y * DW + x, h0 = dem[k]
    slopeG[k] = Math.hypot(D(x + 1, y) - D(x - 1, y), D(x, y + 1) - D(x, y - 1)) / (2 * mpp)
    let occ = 0
    for (let t = 1.5; t < 260; t += 1 + t * 0.05) { const o = (Db(x + sx * t, y + sy * t) - h0 - t * mpp * Math.tan(sE)) / (t * mpp * 0.045 + 8); if (o > occ && (occ = o) >= 1) break }
    litG[k] = 1 - cl(occ, 0, 1)
    let sky = 0
    for (let q = 0; q < 8; q++) { const ax = Math.cos((q * Math.PI) / 4), ay = Math.sin((q * Math.PI) / 4); let m = 0; for (let t = 2; t < 36; t += 3) { const a = (D(Math.round(x + ax * t), Math.round(y + ay * t)) - h0) / (t * mpp); if (a > m) m = a } sky += 1 - Math.sin(Math.atan(m)) }
    aoG[k] = sky / 8
  }
  const smp = (a, mx, my) => { const x = cl(mx / mpp + g.ox, 0, DW - 1.01), y = cl(my / mpp + g.oy, 0, DH - 1.01), x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, k = y0 * DW + x0; return mix(mix(a[k], a[k + 1], fx), mix(a[k + DW], a[k + DW + 1], fx), fy) }

  // small relief the 30 m grid cannot hold: gullies and rock on steep ground, soft on meadows; never finer than a pixel
  const OCT = [150, 74, 37, 18, 9, 4.5, 2.2], ROT = OCT.map((_, i) => [Math.cos(i * 1.1 + 0.4), Math.sin(i * 1.1 + 0.4)])
  const fine = (x, y, foot, sl) => {
    const rough = 0.014 + 0.125 * ss(0.4, 1.2, sl)
    let s = 0
    for (let i = 0; i < OCT.length; i++) {
      const w = OCT[i]
      if (w < foot * 1.6) break
      const ca = ROT[i][0], sa = ROT[i][1], q = vn((x * ca - y * sa) / w + i * 17.3, (x * sa + y * ca) / w + i * 9.1)
      s += (i < 4 ? 1 - Math.abs(2 * q - 1) * 1.6 : q * 1.2 - 0.6) * w * rough * (i < 2 ? 0.55 : 1)
    }
    return s
  }
  const ht = (x, y, foot) => ground(x, y) + fine(x, y, foot, smp(slopeG, x, y))

  // camera: level, with the picture plane shifted (verticals stay vertical, peaks land exactly where they should)
  const SSF = 2, W = Math.round(v.w * scale) * SSF, H = Math.round(v.h * scale) * SSF
  const A = v.az * RAD, fx = Math.sin(A), fy = -Math.cos(A), rx = -fy, ry = fx
  const camX = -fx * v.dist * 1000, camY = -fy * v.dist * 1000
  const hT = ground(0, 0), camH = Math.max(hT + v.up, ground(camX, camY) + 60)
  const F = W / 2 / Math.tan((v.fov * RAD) / 2)
  const hy = v.ty * H + (F * (hT - camH)) / (v.dist * 1000)
  const project = ([la, lo]) => { // nearest summit of the elevation model to the given place, so the mark sits on its top
    let [x, y] = g.toM(la, lo), h = ground(x, y)
    for (let k = 0; k < 40; k++) { let b = null; for (let a = 0; a < 8; a++) { const X = x + 30 * Math.cos((a * Math.PI) / 4), Y = y + 30 * Math.sin((a * Math.PI) / 4), hh = ground(X, Y); if (hh > h) { h = hh; b = [X, Y] } } if (!b || Math.hypot(b[0] - g.toM(la, lo)[0], b[1] - g.toM(la, lo)[1]) > 400) break;[x, y] = b }
    const dx = x - camX, dy = y - camY, t = dx * fx + dy * fy, u = dx * rx + dy * ry
    let seen = true
    for (let s = 0.03; s < 0.985; s += 0.004) if (ground(camX + dx * s, camY + dy * s) > camH + (h - camH) * s + 12) { seen = false; break }
    return { x: +((W / 2 + (F * u) / t) / W).toFixed(4), y: +((hy - (F * (h - camH)) / t) / H).toFixed(4), km: +(t / 1000).toFixed(1), dem: Math.round(h), seen }
  }

  const buf = Buffer.alloc(W * H * 4), S = v.light
  const lakeH = v.lake ? hT : 0
  const near = layer === 'far' ? v.split * 1000 : 120, farEnd = layer === 'near' ? v.split * 1000 : v.r * 1000 * 0.98 + v.dist * 1000
  const C = { forest: [0.045, 0.1, 0.045], meadow: [0.215, 0.35, 0.09], grass: [0.4, 0.4, 0.17], arid: [0.56, 0.41, 0.27], rust: [0.46, 0.25, 0.19], rock: [0.34, 0.315, 0.3], dark: [0.19, 0.18, 0.19], scree: [0.47, 0.44, 0.41], snow: [0.94, 0.955, 0.985] }
  const shade = (x, y, t) => {
    const foot = t / F, e = Math.max(2.5, foot * 1.3)
    const h = ground(x, y), sl = smp(slopeG, x, y)
    const f0 = fine(x, y, foot, sl)
    const gx = (ground(x + e, y) + fine(x + e, y, foot, sl) - h - f0) / e, gy = (ground(x, y + e) + fine(x, y + e, foot, sl) - h - f0) / e
    const inv = 1 / Math.hypot(gx, gy, 1), nx = -gx * inv, ny = -gy * inv
    const n1 = vn(x / 420, y / 420) * 0.6 + vn(x / 130 + 9, y / 130) * 0.4, n2 = vn(x / 60 + 40, y / 60) * 0.55 + vn(x / 21, y / 21 + 7) * 0.45, n3 = hash(Math.round(x / Math.max(1, foot)), Math.round(y / Math.max(1, foot)))
    const deg = Math.atan(sl) * 57.3, hv = h + (n1 - 0.5) * 260
    const dry = cl(v.dry + (n1 - 0.5) * 0.5 * (v.dry > 0 ? 1 : 0), 0, 1)
    let a = C.meadow.map((c, i) => mix(c, C.grass[i], ss(v.forest + 150, v.forest + 750, hv) * (v.dry < 0 ? 0.35 : 1)))
    a = a.map((c) => c * (0.78 + 0.44 * n2))
    const wood = (1 - ss(v.forest - 160, v.forest + 160, hv)) * (1 - ss(36, 48, deg)) * (0.6 + 0.4 * ss(0.3, 0.55, n2)) * (1 - dry)
    const tree = wood * (0.72 + 0.5 * n3)
    a = a.map((c, i) => mix(c, C.forest[i] * (0.7 + 0.8 * n3), cl(tree, 0, 1)))
    a = a.map((c, i) => mix(c, mix(C.arid[i], C.rust[i], ss(0.45, 0.75, n1) * (v.dry > 0.9 ? 1 : 0.3)) * (0.82 + 0.34 * n2), dry))
    const bare = ss(v.snow - 700, v.snow - 150, hv) * (v.winter ? 0 : 1) * (1 - dry * 0.6)
    a = a.map((c, i) => mix(c, mix(C.scree[i], C.rock[i], n2), bare))
    const rk = ss(32, 45, deg + (n2 - 0.5) * 12)
    a = a.map((c, i) => mix(c, mix(C.rock[i], C.dark[i], ss(0.35, 0.75, n1) * 0.85) * (0.75 + 0.5 * n3), rk * (1 - dry * 0.45)))
    const northK = (Math.hypot(gx, gy) > 1e-3 ? -(-gy) / Math.hypot(gx, gy) : 0) // +1 on a face that looks north
    const lineS = v.snow - northK * 210 + (n1 - 0.5) * 420 + (n2 - 0.5) * 150
    let snow = ss(lineS - 80, lineS + 120, h) * (1 - ss(1.15, 1.75, Math.hypot(gx, gy) + (n2 - 0.5) * 0.3))
    if (v.winter) snow *= 1 - cl(wood, 0, 1) * (0.35 + 0.65 * ss(0.32, 0.5, n3))
    else snow = Math.max(snow, ss(lineS - 460, lineS - 120, h) * ss(0.62, 0.7, n2) * (1 - ss(0.5, 0.85, sl)) * 0.9)
    a = a.map((c, i) => mix(c, C.snow[i], snow))
    let nl = Math.max(0, nx * L[0] + ny * L[1] + inv * L[2]), sh = smp(litG, x, y), o = Math.pow(smp(aoG, x, y), 1.5), water = 0
    if (v.lake) { const r = Math.hypot(x, y); water = (1 - ss(v.lake * 0.8, v.lake, r + (n1 - 0.5) * 40)) * (1 - ss(9, 26, Math.abs(h - lakeH))); if (water > 0) { a = a.map((c, i) => mix(c, [0.03, 0.12, 0.17][i], water)); nl = mix(nl, 0.35, water); o = mix(o, 1.25, water) } }
    const d = t / 1000, low = ss(hT + 200, hT - 900, h)
    const fog = cl(1 - Math.exp(-Math.pow((d * (1 + 0.9 * low)) / v.depth, 1.35) * 2.1), 0, 0.94)
    const out = [0, 0, 0]
    for (let i = 0; i < 3; i++) {
      const c = a[i] * (S.sun[i] * nl * sh + S.sky[i] * (0.5 + 0.5 * inv) * o + 0.04 * a[i])
      out[i] = Math.pow((c / (1 + 0.36 * c)) * 1.26, 1.13)
    }
    const grey = 0.25 * out[0] + 0.65 * out[1] + 0.1 * out[2]
    for (let i = 0; i < 3; i++) {
      const c = Math.max(0, mix(grey, out[i], 1.14))
      out[i] = Math.min(255, Math.pow(Math.max(0, mix(c, S.haze[i], fog)), 1 / 2.2) * 255)
    }
    return out
  }
  for (let c = 0; c < W; c++) {
    const u = (c + 0.5 - W / 2) / F, dx = fx + rx * u, dy = fy + ry * u
    let top = H, pt = near, pyy = H
    let first = true
    for (let t = near; t < farEnd && top > 0; t += Math.max(5, t * 0.0013)) {
      const x = camX + dx * t, y = camY + dy * t, h = ht(x, y, t / F), Y = hy - (F * (h - camH)) / t
      if (first) { pyy = Math.max(H, Y); first = false }
      if (Y < top) {
        const from = Math.max(0, Math.ceil(Y))
        for (let r = Math.min(H, Math.ceil(top)) - 1; r >= from; r--) {
          const k = pyy > Y ? cl((pyy - r) / (pyy - Y), 0, 1) : 1, tt = mix(pt, t, k)
          const col = shade(camX + dx * tt, camY + dy * tt, tt), i = (r * W + c) * 4
          buf[i] = col[0]; buf[i + 1] = col[1]; buf[i + 2] = col[2]; buf[i + 3] = 255
        }
        top = Math.min(top, Math.max(0, Y))
      }
      pt = t; pyy = Y
    }
  }
  const image = sharp(buf, { raw: { width: W, height: H, channels: 4 } }).resize(W / SSF, H / SSF, { kernel: 'lanczos3' }).sharpen({ sigma: 0.6, m1: 0.4, m2: 1.2 })
  const marks = v.marks ? Object.fromEntries(Object.entries(v.marks).map(([k, p]) => [k, project(p)])) : undefined
  return { image, info: { camH: Math.round(camH), target: Math.round(hT), marks } }
}

const outDir = path.join(root, 'assets-src/img/views'), tries = path.join(root, 'assets-src/tries')
const metaFile = path.join(root, 'content/views.json')
const names = argv.length ? argv : Object.keys(VIEWS)
if (TRY) {
  fs.mkdirSync(tries, { recursive: true })
  for (const name of names) for (const az of TRY.split(',').map(Number)) {
    const v = { ...VIEWS[name], az, ...OVER }, r = await render(name, v, SCALE)
    const m = v.light.haze.map((x) => Math.round(Math.pow(Math.min(1, x), 1 / 2.2) * 255))
    await r.image.png().toBuffer().then((b) => sharp(b).flatten({ background: name === 'pass' ? '#ff5a1f' : { r: m[0], g: m[1], b: m[2] } }).jpeg({ quality: 88 }).toFile(path.join(tries, `${name}-${az}.jpg`)))
    console.log(name, az, JSON.stringify(r.info))
  }
} else {
  fs.mkdirSync(outDir, { recursive: true })
  const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile)) : {}
  for (const name of names) {
    const v = { ...VIEWS[name], ...OVER }, t0 = Date.now()
    for (const layer of v.split ? ['far', 'near'] : [null]) {
      const r = await render(name, v, SCALE, layer)
      await r.image.png().toFile(path.join(outDir, `${name}${layer ? '-' + layer : ''}.png`))
      meta[name] = { az: v.az, ...r.info }
      console.log(name, layer ?? '', JSON.stringify(r.info), ((Date.now() - t0) / 1000).toFixed(0) + 's')
    }
  }
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n')
}
