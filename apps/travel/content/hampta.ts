// The Hampta crossing as the flight sees it. Positions and the terrain come from content/route.json
// (computed on the elevation model by scripts/terrain.mjs); camp altitudes shown are the published ones.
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

export interface Stop { name: string; alt: number; day: string; text: string; photo?: string; photoAlt?: string }
export const STOPS: Stop[] = [
  { name: 'Jobra', alt: 2860, day: 'The road ends here', text: 'An hour from Manali. Rucksacks on. The Hamta nala is loud on your right and stays there for two days.' },
  { name: 'Chika', alt: 3100, day: 'Day 1 · 3 km · 2 hours', text: 'A short first day on purpose. Birch, then a wide meadow with the stream braided through it.', photo: 'photos/valley', photoAlt: 'Trekkers seen from behind, walking up a green Himachal valley beside a white stream' },
  { name: 'Balu ka Ghera', alt: 3780, day: 'Day 2 · 8 km · 5 hours', text: 'One cold crossing at Jwara, boots off. Camp is the sandy flat right under the pass.', photo: 'photos/night', photoAlt: 'A lit tent under the Milky Way at a high camp' },
  { name: 'Hampta Pass', alt: 4270, day: 'Day 3 · on top by 9 am', text: 'Green behind you, brown and bare in front. This is us paar: the other side.', photo: 'photos/pass', photoAlt: 'Small figures crossing a snowfield below a rock tower and a glacier' },
  { name: 'Shea Goru', alt: 3900, day: 'Day 3 · 7 km · 9 hours', text: 'A steep, knee-testing descent to the coldest camp of the trek.', photo: 'photos/cold', photoAlt: 'A yellow tent half buried in fresh snow in a high valley' },
  { name: 'Chhatru', alt: 3360, day: 'Day 4 · 6 km · 4 hours', text: 'A barefoot river crossing, then a dry, stony walk down to the Chandra.', photo: 'photos/river', photoAlt: 'A wide river between bare brown mountains under a blue sky, the cold desert of Himachal' },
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
/** Altitude to show while flying: follows the terrain, lands exactly on each camp's published figure. */
export function altAt(u: number): number {
  let leg = 0
  while (leg < CAMP_I.length - 2 && u > CAMP_I[leg + 1]) leg++
  const a = R.camps[leg].alt, b = R.camps[leg + 1].alt, dem = routeAt(u, 1) * 1000
  const r = Math.abs(b - a) < 1 ? 0 : Math.min(1.15, Math.max(-0.15, (dem - a) / (b - a)))
  return STOPS[leg].alt + (STOPS[leg + 1].alt - STOPS[leg].alt) * r
}
/** Leg progress 0–1 over all legs → where we are on the route. Rests at every camp, eases between them. */
export function plan(p: number) {
  const L = STOPS.length - 1
  const x = Math.min(L - 1e-6, Math.max(0, p * L))
  const leg = Math.floor(x), f = x - leg, D = 0.2
  const k = Math.min(1, Math.max(0, (f - D) / (1 - 2 * D)))
  const t = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
  return { u: CAMP_I[leg] + (CAMP_I[leg + 1] - CAMP_I[leg]) * t, stop: f < 0.5 ? leg : leg + 1, close: 1 - Math.sin(Math.PI * t), x }
}
