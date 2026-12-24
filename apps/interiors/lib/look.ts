import { defaultLook, floors, roomFacts, sofas, times, walls, type Look } from '@/content/room'

export const find = {
  wall: (id: string) => walls.find((w) => w.id === id) ?? walls[0],
  floor: (id: string) => floors.find((f) => f.id === id) ?? floors[0],
  sofa: (id: string) => sofas.find((s) => s.id === id) ?? sofas[0],
  time: (id: string) => times.find((t) => t.id === id) ?? times[0],
}

export function encodeLook(l: Look): string {
  return [l.wall, l.floor, l.sofa, l.time].join('.')
}

export function decodeLook(s: string | null | undefined): Look | null {
  if (!s) return null
  const [w, f, so, t] = s.split('.')
  if (!walls.some((x) => x.id === w) || !floors.some((x) => x.id === f) || !sofas.some((x) => x.id === so) || !times.some((x) => x.id === t)) return null
  return { wall: w, floor: f, sofa: so, time: t }
}

export function sameLook(a: Look, b: Look): boolean {
  return a.wall === b.wall && a.floor === b.floor && a.sofa === b.sofa && a.time === b.time
}

export function lookTitle(l: Look): string {
  return `${find.wall(l.wall).short}, ${find.floor(l.floor).short} and ${find.sofa(l.sofa).short}, ${find.time(l.time).name}`
}

/** Rough cost of the three finishes for the room in the picture: [low, high] in rupees, rounded to ₹1,000. */
export function lookCost(l: Look): [number, number] {
  const w = find.wall(l.wall).rate
  const f = find.floor(l.floor).rate
  const s = find.sofa(l.sofa).cost
  const lo = w[0] * roomFacts.wallSqft + f[0] * roomFacts.floorSqft + s[0]
  const hi = w[1] * roomFacts.wallSqft + f[1] * roomFacts.floorSqft + s[1]
  const r = (n: number) => Math.round(n / 1000) * 1000
  return [r(lo), r(hi)]
}

export interface SavedLook { id: string; name: string; look: Look; thumb: string; at: number }

export const STORE_KEY = 'kamra.looks.v1'
export const LAST_KEY = 'kamra.last.v1'
export { defaultLook }
