// Bake the Hampta Pass terrain from the stitched DEM: route (least-time walking path on the DEM), camps,
// colour texture (altitude/slope materials, sun, cast shadow, sky occlusion), height grid, relief crop.
// Run after fetch-dem.mjs:  node apps/travel/scripts/terrain.mjs
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
const root = path.resolve(import.meta.dirname, '..')
const m = JSON.parse(fs.readFileSync(path.join(root, 'assets-src/dem.json')))
const dem = new Float32Array(fs.readFileSync(path.join(root, 'assets-src/dem.f32')).buffer.slice(0))
const DW = m.W, DH = m.H, n = 2 ** m.Z
const ll = (x, y) => { const lon = (x / 256 + m.X0) / n * 360 - 180; const t = Math.PI * (1 - 2 * (y / 256 + m.Y0) / n); return [lon, Math.atan(Math.sinh(t)) * 180 / Math.PI] }
const D = (x, y) => dem[Math.min(DH - 1, Math.max(0, y | 0)) * DW + Math.min(DW - 1, Math.max(0, x | 0))]
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - 3 * c + d - a) * t * t * t)
function Hc(x, y) { // Catmull-Rom bicubic
  const x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0; const r = []
  for (let j = -1; j <= 2; j++) r.push(cr(D(x0 - 1, y0 + j), D(x0, y0 + j), D(x0 + 1, y0 + j), D(x0 + 2, y0 + j), tx))
  return cr(r[0], r[1], r[2], r[3], ty)
}
const CX = 120, CY = 200, CW = 640, CH = 512
const lat0 = ll(CX + CW / 2, CY + CH / 2)[1]
const MPP = 156543.03392 * Math.cos(lat0 * Math.PI / 180) / n
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const mix = (a, b, t) => a + (b - a) * t

// ---------- route: least walking time (Tobler) on the DEM ----------
const BX0 = 150, BX1 = 700, BY0 = 250, BY1 = 560, BW = BX1 - BX0, BH = BY1 - BY0
function lowest(cx, cy, r) { let b = [cx, cy], bv = 1e9; for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (D(x, y) < bv) { bv = D(x, y); b = [x, y] } return b }
const start = lowest(214, 474, 6), end = lowest(606, 310, 14)
function dijkstra(a, b) {
  const N = BW * BH, dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1)
  const id = (x, y) => (y - BY0) * BW + (x - BX0)
  const heap = []; const push = (d, i) => { heap.push([d, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break;[heap[p], heap[k]] = [heap[k], heap[p]]; k = p } }
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[k][0] <= heap[c][0]) break;[heap[k], heap[c]] = [heap[c], heap[k]]; k = c } } return t }
  const nb = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && !(dx % 2 === 0 && dy % 2 === 0)) nb.push([dx, dy])
  dist[id(a[0], a[1])] = 0; push(0, id(a[0], a[1])); const goal = id(b[0], b[1])
  while (heap.length) {
    const [d, i] = pop(); if (d > dist[i]) continue; if (i === goal) break
    const x = i % BW + BX0, y = (i / BW | 0) + BY0, h = D(x, y)
    for (const [dx, dy] of nb) {
      const X = x + dx, Y = y + dy; if (X < BX0 || X >= BX1 || Y < BY0 || Y >= BY1) continue
      const run = Math.hypot(dx, dy) * MPP, s = (D(X, Y) - h) / run
      const t = run / (6 * Math.exp(-3.5 * Math.abs(s + 0.05))) * (1 + 6 * Math.max(0, Math.abs(s) - 0.45))
      const j = id(X, Y); if (d + t < dist[j]) { dist[j] = d + t; prev[j] = i; push(d + t, j) }
    }
  }
  const out = []; for (let i = goal; i !== -1; i = prev[i]) out.push([i % BW + BX0, (i / BW | 0) + BY0]); return out.reverse()
}
let raw = dijkstra(start, end)
const smooth = (pts, w, it = 1) => { for (let k = 0; k < it; k++) pts = pts.map((_, i) => { let sx = 0, sy = 0, c = 0; for (let j = Math.max(0, i - w); j <= Math.min(pts.length - 1, i + w); j++) { sx += pts[j][0]; sy += pts[j][1]; c++ } return i === 0 || i === pts.length - 1 ? pts[i] : [sx / c, sy / c] }); return pts }
function resample(pts, N) {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const out = []; let k = 0
  for (let i = 0; i < N; i++) { const t = cum[cum.length - 1] * i / (N - 1); while (k < cum.length - 2 && cum[k + 1] < t) k++; const f = (t - cum[k]) / Math.max(1e-9, cum[k + 1] - cum[k]); out.push([mix(pts[k][0], pts[k + 1][0], f), mix(pts[k][1], pts[k + 1][1], f)]) }
  return out
}
// trim the approach below Jobra (2,860 m)
const i0 = raw.findIndex(p => D(p[0], p[1]) >= 2860); raw = raw.slice(Math.max(0, i0))
const NR = 260
const line = resample(smooth(resample(raw, 400), 3, 2), NR)
const elev = line.map(p => Hc(p[0], p[1]))
const cum = [0]; for (let i = 1; i < NR; i++) cum.push(cum[i - 1] + Math.hypot(Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]) * MPP, elev[i] - elev[i - 1]))
let ip = 0; for (let i = 0; i < NR; i++) if (elev[i] > elev[ip]) ip = i
const first = (from, test) => { for (let i = from; i < NR; i++) if (test(elev[i])) return i; return NR - 1 }
const ic = first(0, e => e >= 3100), ib = first(ic, e => e >= 3780), is = first(ip, e => e <= 3905)
const campIdx = [0, ic, ib, ip, is, NR - 1]
const names = ['Jobra', 'Chika', 'Balu ka Ghera', 'Hampta Pass', 'Shea Goru', 'Chhatru']
const toWorld = (x, y, h) => [+(((x - CX - CW / 2) * MPP) / 1000).toFixed(4), +(h / 1000).toFixed(4), +(((y - CY - CH / 2) * MPP) / 1000).toFixed(4)]
const camps = campIdx.map((i, k) => { const [lon, lat] = ll(line[i][0], line[i][1]); return { name: names[k], i, alt: Math.round(elev[i]), km: +(cum[i] / 1000).toFixed(2), lon: +lon.toFixed(4), lat: +lat.toFixed(4) } })
console.log('route px', raw.length, 'length km', (cum[NR - 1] / 1000).toFixed(1)); console.table(camps)
if (process.argv.includes('--route-only')) process.exit(0)

// ---------- upsampled heights + detail ----------
const TW = 4096, TH = Math.round(CH * TW / CW), S = TW / CW, K = TW / 2048
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v) }
const fbm = (x, y, o = 4) => { let a = 0.5, f = 1, s = 0; for (let i = 0; i < o; i++) { s += a * vn(x * f, y * f); a *= 0.5; f *= 2.03 } return s / (1 - Math.pow(0.5, o)) }
const Hh = new Float32Array(TW * TH), Hd = new Float32Array(TW * TH)
for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
  const x = CX + (i + 0.5) / S - 0.5, y = CY + (j + 0.5) / S - 0.5, h = Hc(x, y)
  Hh[j * TW + i] = h
  const rid = 1 - Math.abs(2 * fbm(i / 14 / K, j / 14 / K, 4) - 1)
  Hd[j * TW + i] = h + (fbm(i / 40 / K, j / 40 / K, 4) - 0.5) * 26 + rid * 9 + (fbm(i / 5 / K, j / 5 / K, 2) - 0.5) * 3.4 + (fbm(i / 2.6, j / 2.6, 2) - 0.5) * 1.5
}
// ---------- shadow + sky occlusion at DEM resolution (full DEM so outside peaks cast) ----------
const SUN_AZ = 112 * Math.PI / 180, SUN_EL = 30 * Math.PI / 180
const sx = Math.sin(SUN_AZ), sy = -Math.cos(SUN_AZ), tanEl = Math.tan(SUN_EL) // (east, south) toward the sun
const L = [Math.cos(SUN_EL) * sx, Math.cos(SUN_EL) * sy, Math.sin(SUN_EL)]
const PAD = 2, LW = CW + PAD * 2, LH = CH + PAD * 2
const lit = new Float32Array(LW * LH), ao = new Float32Array(LW * LH)
const Db = (x, y) => { const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0; return mix(mix(D(x0, y0), D(x0 + 1, y0), fx), mix(D(x0, y0 + 1), D(x0 + 1, y0 + 1), fx), fy) }
for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) {
  const x = CX - PAD + i, y = CY - PAD + j, h0 = D(x, y); let occ = 0
  for (let t = 1.5; t < 170; t += 1 + t * 0.04) { const hr = h0 + t * MPP * tanEl, ht = Db(x + sx * t, y + sy * t); const o = (ht - hr) / (t * MPP * 0.05 + 6); if (o > occ) { occ = o; if (occ >= 1) break } }
  lit[j * LW + i] = 1 - Math.min(1, occ)
  let sky = 0
  for (let k = 0; k < 8; k++) { const ax = Math.cos(k * Math.PI / 4), ay = Math.sin(k * Math.PI / 4); let mt = 0; for (let t = 2; t < 40; t += 3) { const a = (D(x + ax * t, y + ay * t) - h0) / (t * MPP); if (a > mt) mt = a } sky += 1 - Math.sin(Math.atan(mt)) }
  ao[j * LW + i] = sky / 8
}
const blur = (a, w, h) => { const o = new Float32Array(a.length); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0, c = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const x = i + di, y = j + dj; if (x >= 0 && x < w && y >= 0 && y < h) { const k = (di ? 1 : 2) * (dj ? 1 : 2); s += a[y * w + x] * k; c += k } } o[j * w + i] = s / c } return o }
const litB = blur(lit, LW, LH), aoB = blur(ao, LW, LH)
const samp = (a, i, j) => { const x = Math.min(LW - 1.001, Math.max(0, (i + 0.5) / S - 0.5 + PAD)), y = Math.min(LH - 1.001, Math.max(0, (j + 0.5) / S - 0.5 + PAD)); const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0; return mix(mix(a[y0 * LW + x0], a[y0 * LW + x0 + 1], fx), mix(a[(y0 + 1) * LW + x0], a[(y0 + 1) * LW + x0 + 1], fx), fy) }

// ---------- colour ----------
const rgb = Buffer.alloc(TW * TH * 3)
const C = { forest: [0.075, 0.135, 0.07], meadow: [0.27, 0.36, 0.13], grass: [0.42, 0.42, 0.22], arid: [0.56, 0.45, 0.33], rock: [0.36, 0.335, 0.32], dark: [0.23, 0.22, 0.225], scree: [0.5, 0.47, 0.44], snow: [0.93, 0.95, 0.98], ice: [0.62, 0.78, 0.86] }
const SUNC = [1.5, 1.36, 1.14], SKY = [0.36, 0.47, 0.64]
const pxm = MPP / S
for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
  const k = j * TW + i, h = Hh[k]
  const i1 = Math.min(TW - 1, i + 1), i_ = Math.max(0, i - 1), j1 = Math.min(TH - 1, j + 1), j_ = Math.max(0, j - 1)
  const gx = (Hd[j * TW + i1] - Hd[j * TW + i_]) / ((i1 - i_) * pxm), gy = (Hd[j1 * TW + i] - Hd[j_ * TW + i]) / ((j1 - j_) * pxm)
  const sgx = (Hh[j * TW + Math.min(TW - 1, i + 6)] - Hh[j * TW + Math.max(0, i - 6)]) / (12 * pxm), sgy = (Hh[Math.min(TH - 1, j + 6) * TW + i] - Hh[Math.max(0, j - 6) * TW + i]) / (12 * pxm)
  const inv = 1 / Math.hypot(gx, gy, 1), nx = -gx * inv, ny = -gy * inv, nz = inv
  const slope = Math.atan(Math.hypot(sgx, sgy)) * 180 / Math.PI
  const n1 = fbm(i / 90 / K, j / 90 / K, 4), n2 = fbm(i / 22 / K + 40, j / 22 / K + 7, 4), n3 = hash(i, j)
  const dx = CX + i / S, dy = CY + j / S
  const arid = ss(-0.25, 0.45, (dx - 520) / 210 + (425 - dy) / 190 + (n1 - 0.5) * 0.5)
  const hv = h + (n1 - 0.5) * 260
  let a = C.meadow.map((v, c) => mix(v, C.grass[c], ss(3350, 3950, hv)))
  const forest = (1 - ss(3050, 3420, hv)) * (1 - ss(34, 46, slope)) * (0.55 + 0.45 * ss(0.35, 0.6, n2)) * (1 - arid)
  a = a.map((v, c) => mix(v, C.forest[c], forest))
  a = a.map((v, c) => mix(v, C.arid[c] * (0.86 + 0.28 * n2), arid * (0.85 + 0.15 * n1)))
  const bare = ss(3850, 4300, hv)
  a = a.map((v, c) => mix(v, mix(C.scree[c], C.rock[c], n2), bare))
  const rk = ss(31, 44, slope + (n2 - 0.5) * 10)
  a = a.map((v, c) => mix(v, mix(C.rock[c], C.dark[c], ss(0.4, 0.75, n1) * 0.8) * (0.8 + 0.4 * n3), rk))
  const north = -sgy / (Math.hypot(sgx, sgy) + 1e-4) // +1 when the face looks north
  const lineS = 4560 - north * 230 + (n1 - 0.5) * 420 + (n2 - 0.5) * 160 + arid * 180
  let snow = ss(lineS - 90, lineS + 130, h) * (1 - ss(50, 64, slope + (n2 - 0.5) * 8))
  snow = Math.max(snow, ss(lineS - 420, lineS - 120, h) * ss(0.62, 0.7, n2) * (1 - ss(28, 40, slope)) * 0.9)
  const icy = snow * ss(4800, 5300, h) * (1 - ss(8, 20, slope)) * 0.35
  a = a.map((v, c) => mix(mix(v, C.snow[c], snow), C.ice[c], icy))
  const lam = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), sh = samp(litB, i, j), o = Math.pow(samp(aoB, i, j), 1.6)
  const up = 0.5 + 0.5 * nz
  for (let c = 0; c < 3; c++) {
    let v = a[c] * (SUNC[c] * lam * sh + SKY[c] * (0.55 + 0.45 * up) * o + 0.05 * a[c])
    v = v / (1 + 0.32 * v) * 1.18
    v = Math.pow(Math.max(0, v), 1 / 2.2) + (n3 - 0.5) * 0.012
    rgb[k * 3 + c] = Math.max(0, Math.min(255, Math.round(v * 255)))
  }
}
fs.mkdirSync(path.join(root, 'public/terrain'), { recursive: true })
fs.mkdirSync(path.join(root, 'assets-src/img'), { recursive: true })
const img = () => sharp(rgb, { raw: { width: TW, height: TH, channels: 3 } })
const RC = { x: 150 * K, y: 70 * K, w: 1700 * K, h: 1062 * K }
await img().extract({ left: RC.x, top: RC.y, width: RC.w, height: RC.h }).resize(1700, 1062).png().toFile(path.join(root, 'assets-src/img/relief.png'))
await img().resize(1000).jpeg({ quality: 82 }).toFile(path.join(root, 'assets-src/preview.jpg'))

// dissolve the outer rim into the haze colour so the mesh has no visible edge in the 3D view
const HAZE = [221, 232, 238]
for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
  const e = Math.min(i, TW - 1 - i, j, TH - 1 - j) / (TW * 0.07), f = 1 - ss(0, 1, e + (fbm(i / 60 / K, j / 60 / K, 3) - 0.5) * 0.5)
  if (f > 0) for (let c = 0; c < 3; c++) rgb[(j * TW + i) * 3 + c] = Math.round(mix(rgb[(j * TW + i) * 3 + c], HAZE[c], f))
}
await img().avif({ quality: 46, effort: 4 }).toFile(path.join(root, 'public/terrain/color-4096.avif'))
await img().webp({ quality: 70 }).toFile(path.join(root, 'public/terrain/color-4096.webp'))
await img().resize(2048).avif({ quality: 52, effort: 5 }).toFile(path.join(root, 'public/terrain/color-2048.avif'))
await img().resize(2048).webp({ quality: 74 }).toFile(path.join(root, 'public/terrain/color-2048.webp'))
for (const f of ['color-1280.avif', 'color-1280.webp']) fs.rmSync(path.join(root, 'public/terrain', f), { force: true })
// ---------- height grid ----------
const GW = 321, GH = 257; let hMin = 1e9, hMax = -1e9
const grid = new Float32Array(GW * GH)
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const h = Hc(CX + i * CW / (GW - 1) - 0.5, CY + j * CH / (GH - 1) - 0.5); grid[j * GW + i] = h; if (h < hMin) hMin = h; if (h > hMax) hMax = h }
const u16 = new Uint16Array(GW * GH); for (let i = 0; i < grid.length; i++) u16[i] = Math.round((grid[i] - hMin) / (hMax - hMin) * 65535)
fs.writeFileSync(path.join(root, 'public/terrain/height.bin'), Buffer.from(u16.buffer))

const [lonW, latN] = ll(CX, CY), [lonE, latS] = ll(CX + CW, CY + CH)
const out = {
  source: 'Terrarium elevation tiles z12 (Mapzen / AWS Open Data)', bounds: { lonW: +lonW.toFixed(4), latN: +latN.toFixed(4), lonE: +lonE.toFixed(4), latS: +latS.toFixed(4) },
  sizeKm: [+(CW * MPP / 1000).toFixed(3), +(CH * MPP / 1000).toFixed(3)], grid: [GW, GH], hMin: +hMin.toFixed(1), hMax: +hMax.toFixed(1),
  camps, totalKm: +(cum[NR - 1] / 1000).toFixed(2),
  route: line.map((p, i) => [...toWorld(p[0], p[1], elev[i]), +(cum[i] / 1000).toFixed(3)]),
  reliefUV: line.map(p => [+(((p[0] - CX) * S - RC.x) / RC.w).toFixed(4), +(((p[1] - CY) * S - RC.y) / RC.h).toFixed(4)]),
}
fs.writeFileSync(path.join(root, 'content/route.json'), JSON.stringify(out))
for (const f of fs.readdirSync(path.join(root, 'public/terrain'))) console.log(f, (fs.statSync(path.join(root, 'public/terrain', f)).size / 1024).toFixed(0) + ' KB')
console.log('h', hMin, hMax, 'MPP', MPP.toFixed(2), 'tex', TW, TH)
