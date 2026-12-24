// The Hampta crossing as the flight sees it. Positions and the live altitude come from content/route.json
// (computed on the elevation model by scripts/terrain.mjs); camp altitudes shown in text are the published ones.
import route from './route.json'

export interface RouteData {
  bounds: { lonW: number; latN: number; lonE: number; latS: number }
  sizeKm: [number, number]
  grid: [number, number]
  hMin: number
  hMax: number
  camps: { name: string; i: number; alt: number; km: number; lon: number; lat: number }[]
  totalKm: number
  route: [number, number, number, number][]
  reliefUV: [number, number][]
}
export const R = route as unknown as RouteData

export interface Stop { name: string; alt: number; meta: string; text: string }
export const STOPS: Stop[] = [
  { name: 'Jobra', alt: 2860, meta: 'Road head · an hour from Manali', text: '' },
  { name: 'Chika', alt: 3100, meta: 'Day 1 · 3 km · about 2 hours', text: 'A short first day on purpose. Maple and birch, then a wide meadow with the stream braided through it. Your first night above 3,000 m: tea at four, dinner by seven.' },
  { name: 'Balu ka Ghera', alt: 3780, meta: 'Day 2 · 8 km · about 5 hours', text: 'Along the Hamta nala all day, with one cold crossing at Jwara, boots off. Camp is the sandy flat right under the pass. The name means a heap of sand.' },
  { name: 'Hampta Pass', alt: 4270, meta: 'Day 3 · the top, 490 m above camp', text: 'We leave by six to be up before the wind. Snow on the climb till mid-July. Behind you everything is green. In front, Lahaul is brown and bare. This is us paar: the other side.' },
  { name: 'Shea Goru', alt: 3900, meta: 'Day 3 · 7 km · about 9 hours in all', text: 'A steep, knee-testing descent to the coldest camp of the trek. The river you will wade tomorrow morning is the one you hear all night.' },
  { name: 'Chhatru', alt: 3360, meta: 'Day 4 · 6 km · about 4 hours', text: 'A barefoot crossing first thing, then a dry, stony walk down to the Chandra river. Jeeps wait at the bridge. If the road is open, Chandratal by evening.' },
]

export const E0 = 2740
export const E1 = 4330
export const N = R.route.length
export const CAMP_I = R.camps.map((c) => c.i)
export const CAMP_X = R.camps.map((c) => c.km / R.totalKm)
export const CAMP_Y = R.camps.map((c) => (c.alt - E0) / (E1 - E0))
const pts = R.route.map((p) => [(p[3] / R.totalKm) * 1000, 100 - ((p[1] * 1000 - E0) / (E1 - E0)) * 100] as const)
export const PROFILE_LINE = 'M' + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L')
export const PROFILE_AREA = `${PROFILE_LINE}L1000,100L0,100Z`
export const RELIEF = { w: 1700, h: 1062 }
export const RELIEF_LINE = R.reliefUV.map((p) => `${(p[0] * RELIEF.w).toFixed(0)},${(p[1] * RELIEF.h).toFixed(0)}`).join(' ')

const clampU = (u: number) => Math.min(N - 1.0001, Math.max(0, u))
/** Interpolate a column of the route (0 x, 1 height km, 2 z, 3 km walked) at a fractional index. */
export function routeAt(u: number, col: 0 | 1 | 2 | 3): number {
  const c = clampU(u), i = Math.floor(c)
  return R.route[i][col] + (R.route[i + 1][col] - R.route[i][col]) * (c - i)
}
export function uvAt(u: number): [number, number] {
  const c = clampU(u), i = Math.floor(c), f = c - i
  return [R.reliefUV[i][0] + (R.reliefUV[i + 1][0] - R.reliefUV[i][0]) * f, R.reliefUV[i][1] + (R.reliefUV[i + 1][1] - R.reliefUV[i][1]) * f]
}
/** Scroll progress 0–1 → where we are on the route. Rests at every camp, eases between them. */
export function plan(p: number) {
  const L = STOPS.length - 1
  const x = Math.min(L - 1e-6, Math.max(0, p * L))
  const leg = Math.floor(x), f = x - leg, D = 0.2
  const k = Math.min(1, Math.max(0, (f - D) / (1 - 2 * D)))
  const t = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
  return { u: CAMP_I[leg] + (CAMP_I[leg + 1] - CAMP_I[leg]) * t, stop: f < 0.5 ? leg : leg + 1, close: 1 - Math.sin(Math.PI * t) }
}
