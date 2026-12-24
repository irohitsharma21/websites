import fs from 'node:fs'
import path from 'node:path'
const root = path.resolve(import.meta.dirname, '..')
const m = JSON.parse(fs.readFileSync(path.join(root, 'assets-src/dem.json')))
const dem = new Float32Array(fs.readFileSync(path.join(root, 'assets-src/dem.f32')).buffer.slice(0))
const n = 2 ** m.Z
export const px = (lon, lat) => { const r = lat * Math.PI / 180; return [((lon + 180) / 360 * n - m.X0) * 256, ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n - m.Y0) * 256] }
export const ll = (x, y) => { const lon = (x / 256 + m.X0) / n * 360 - 180; const t = Math.PI * (1 - 2 * (y / 256 + m.Y0) / n); return [lon, Math.atan(Math.sinh(t)) * 180 / Math.PI] }
const at = (x, y) => dem[Math.round(y) * m.W + Math.round(x)]
const c = { manali: [77.1892, 32.2432], jobraA: [77.2420, 32.2372], jobraB: [77.2484, 32.2396], chikaA: [77.2896, 32.2577], baluA: [77.3312, 32.2718], passA: [77.3511, 32.2733], passB: [77.3642, 32.2753], sheaA: [77.3690, 32.2870], chhatruA: [77.3720, 32.3180], chhatruB: [77.3833, 32.3167], rohtang: [77.2466, 32.3716] }
for (const [k, [lon, lat]] of Object.entries(c)) { const [x, y] = px(lon, lat); console.log(k, x.toFixed(0), y.toFixed(0), x >= 0 && x < m.W && y >= 0 && y < m.H ? at(x, y).toFixed(0) : 'out') }
console.log('corners', ll(0, 0), ll(m.W, m.H))
// coarse ascii map of elevation (every 16 px) in hundreds of metres
for (let y = 0; y < m.H; y += 24) { let s = ''; for (let x = 0; x < m.W; x += 16) s += String(Math.round(at(x, y) / 100)).padStart(3); console.log(s) }
