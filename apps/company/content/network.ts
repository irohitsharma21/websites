// The Uttarpath network. Coordinates are the real latitude and longitude of each city centre.
// Road distances are rounded highway distances between the two cities. Depots are given at city level only.

export type Service = 'freight' | 'warehouse' | 'cold' | 'lastmile'

export const serviceNames: Record<Service, string> = {
  freight: 'Road freight',
  warehouse: 'Warehousing',
  cold: 'Cold chain',
  lastmile: 'Last mile',
}

export interface City {
  id: string
  name: string
  state: string
  lat: number
  lon: number
  hub?: boolean
  services: Service[]
  /** Label offset from the point and its anchor, in map units. */
  label: [number, number, 'start' | 'middle' | 'end']
}

// Listed in the order the road runs: north-west to south-east.
export const cities: City[] = [
  { id: 'amritsar', name: 'Amritsar', state: 'Punjab', lat: 31.634, lon: 74.872, services: ['freight', 'lastmile'], label: [10, -6, 'start'] },
  { id: 'jalandhar', name: 'Jalandhar', state: 'Punjab', lat: 31.326, lon: 75.576, services: ['freight'], label: [10, -3, 'start'] },
  { id: 'ludhiana', name: 'Ludhiana', state: 'Punjab', lat: 30.901, lon: 75.857, hub: true, services: ['freight', 'warehouse', 'cold', 'lastmile'], label: [12, -11, 'start'] },
  { id: 'chandigarh', name: 'Chandigarh', state: 'Chandigarh', lat: 30.733, lon: 76.779, services: ['freight', 'cold', 'lastmile'], label: [10, -6, 'start'] },
  { id: 'ambala', name: 'Ambala', state: 'Haryana', lat: 30.378, lon: 76.777, services: ['freight', 'warehouse'], label: [11, 6, 'start'] },
  { id: 'dehradun', name: 'Dehradun', state: 'Uttarakhand', lat: 30.316, lon: 78.032, services: ['freight', 'cold', 'lastmile'], label: [10, -4, 'start'] },
  { id: 'haridwar', name: 'Haridwar', state: 'Uttarakhand', lat: 29.946, lon: 78.164, services: ['freight'], label: [10, 6, 'start'] },
  { id: 'karnal', name: 'Karnal', state: 'Haryana', lat: 29.686, lon: 76.99, services: ['freight'], label: [10, 4, 'start'] },
  { id: 'panipat', name: 'Panipat', state: 'Haryana', lat: 29.391, lon: 76.97, services: ['freight', 'warehouse'], label: [10, 6, 'start'] },
  { id: 'meerut', name: 'Meerut', state: 'Uttar Pradesh', lat: 28.984, lon: 77.706, services: ['freight', 'lastmile'], label: [10, -3, 'start'] },
  { id: 'ghaziabad', name: 'Ghaziabad', state: 'Uttar Pradesh', lat: 28.669, lon: 77.454, services: ['freight', 'warehouse', 'lastmile'], label: [11, 15, 'start'] },
  { id: 'delhi', name: 'Delhi', state: 'Delhi', lat: 28.614, lon: 77.209, services: ['freight', 'lastmile'], label: [-9, -7, 'end'] },
  { id: 'gurugram', name: 'Gurugram', state: 'Haryana', lat: 28.459, lon: 77.027, services: ['freight', 'warehouse', 'lastmile'], label: [-11, 1, 'end'] },
  { id: 'faridabad', name: 'Faridabad', state: 'Haryana', lat: 28.409, lon: 77.318, hub: true, services: ['freight', 'warehouse', 'cold', 'lastmile'], label: [13, 17, 'start'] },
  { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', lat: 26.912, lon: 75.787, hub: true, services: ['freight', 'warehouse', 'cold', 'lastmile'], label: [0, 26, 'middle'] },
  { id: 'mathura', name: 'Mathura', state: 'Uttar Pradesh', lat: 27.492, lon: 77.674, services: ['freight'], label: [11, 2, 'start'] },
  { id: 'agra', name: 'Agra', state: 'Uttar Pradesh', lat: 27.177, lon: 78.008, services: ['freight', 'cold', 'lastmile'], label: [9, -10, 'start'] },
  { id: 'moradabad', name: 'Moradabad', state: 'Uttar Pradesh', lat: 28.839, lon: 78.777, services: ['freight'], label: [9, -8, 'start'] },
  { id: 'bareilly', name: 'Bareilly', state: 'Uttar Pradesh', lat: 28.367, lon: 79.43, services: ['freight', 'lastmile'], label: [10, -5, 'start'] },
  { id: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.847, lon: 80.946, services: ['freight', 'warehouse', 'cold', 'lastmile'], label: [0, -13, 'middle'] },
  { id: 'kanpur', name: 'Kanpur', state: 'Uttar Pradesh', lat: 26.449, lon: 80.332, hub: true, services: ['freight', 'warehouse', 'lastmile'], label: [-6, 25, 'end'] },
  { id: 'prayagraj', name: 'Prayagraj', state: 'Uttar Pradesh', lat: 25.436, lon: 81.846, services: ['freight', 'lastmile'], label: [-10, 14, 'end'] },
  { id: 'varanasi', name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.318, lon: 82.974, hub: true, services: ['freight', 'warehouse', 'cold', 'lastmile'], label: [0, -15, 'middle'] },
  { id: 'gorakhpur', name: 'Gorakhpur', state: 'Uttar Pradesh', lat: 26.76, lon: 83.373, services: ['freight'], label: [-10, -8, 'end'] },
]

export interface Lane {
  a: string
  b: string
  km: number
  road?: string
  trunk?: boolean
}

export const lanes: Lane[] = [
  { a: 'amritsar', b: 'jalandhar', km: 80, trunk: true },
  { a: 'jalandhar', b: 'ludhiana', km: 60, road: 'NH-44', trunk: true },
  { a: 'ludhiana', b: 'ambala', km: 110, road: 'NH-44', trunk: true },
  { a: 'ludhiana', b: 'chandigarh', km: 100 },
  { a: 'chandigarh', b: 'ambala', km: 45 },
  { a: 'ambala', b: 'karnal', km: 80, road: 'NH-44', trunk: true },
  { a: 'karnal', b: 'panipat', km: 35, road: 'NH-44', trunk: true },
  { a: 'panipat', b: 'delhi', km: 90, road: 'NH-44', trunk: true },
  { a: 'delhi', b: 'faridabad', km: 30, road: 'NH-19', trunk: true },
  { a: 'delhi', b: 'gurugram', km: 30, road: 'NH-48' },
  { a: 'delhi', b: 'ghaziabad', km: 25 },
  { a: 'gurugram', b: 'jaipur', km: 230, road: 'NH-48' },
  { a: 'ghaziabad', b: 'meerut', km: 50 },
  { a: 'meerut', b: 'haridwar', km: 140 },
  { a: 'haridwar', b: 'dehradun', km: 55 },
  { a: 'ghaziabad', b: 'moradabad', km: 150 },
  { a: 'moradabad', b: 'bareilly', km: 95 },
  { a: 'bareilly', b: 'lucknow', km: 250 },
  { a: 'faridabad', b: 'mathura', km: 115, road: 'NH-19', trunk: true },
  { a: 'mathura', b: 'agra', km: 58, road: 'NH-19', trunk: true },
  { a: 'jaipur', b: 'agra', km: 240 },
  { a: 'agra', b: 'kanpur', km: 285, road: 'NH-19', trunk: true },
  { a: 'agra', b: 'lucknow', km: 302, road: 'Agra–Lucknow Expressway' },
  { a: 'kanpur', b: 'lucknow', km: 90 },
  { a: 'kanpur', b: 'prayagraj', km: 205, road: 'NH-19', trunk: true },
  { a: 'prayagraj', b: 'varanasi', km: 125, road: 'NH-19', trunk: true },
  { a: 'lucknow', b: 'gorakhpur', km: 270 },
]

// ---- Projection: equirectangular, corrected for latitude 28.5°N. One map unit is 1/100 of a degree of latitude.
export const MAP = { w: 835, h: 720, lon0: 74.4, lat0: 32.1, kx: 87.88, ky: 100 }

export function project(lat: number, lon: number): [number, number] {
  return [Math.round((lon - MAP.lon0) * MAP.kx * 10) / 10, Math.round((MAP.lat0 - lat) * MAP.ky * 10) / 10]
}

export const cityById: Record<string, City> = Object.fromEntries(cities.map((c) => [c.id, c]))

export const points: Record<string, [number, number]> = Object.fromEntries(cities.map((c) => [c.id, project(c.lat, c.lon)]))

export const laneKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`)

// ---- Routing: shortest road distance over the lanes. 24 points, so a plain Dijkstra is plenty.
const LINE_HAUL_KMPH = 45
const HUB_HOURS = 3

export interface Route {
  path: string[]
  km: number
  /** Hours on the road only. */
  driving: number
  /** Hubs the consignment is cross-docked at on the way (not the ends). */
  crossDocks: string[]
  /** Typical door-to-door promise for part-load freight. */
  transit: 'Next day' | '2 days' | '3 days'
  roads: string[]
}

export function route(from: string, to: string): Route | null {
  if (from === to || !cityById[from] || !cityById[to]) return null
  const dist: Record<string, number> = {}
  const prev: Record<string, string | undefined> = {}
  const left = new Set(cities.map((c) => c.id))
  for (const id of left) dist[id] = Infinity
  dist[from] = 0
  while (left.size) {
    let u: string | undefined
    for (const id of left) if (u === undefined || dist[id] < dist[u]) u = id
    if (u === undefined || dist[u] === Infinity || u === to) break
    left.delete(u)
    for (const l of lanes) {
      const v = l.a === u ? l.b : l.b === u ? l.a : null
      if (!v || !left.has(v)) continue
      const d = dist[u] + l.km
      if (d < dist[v]) {
        dist[v] = d
        prev[v] = u
      }
    }
  }
  if (dist[to] === Infinity) return null
  const path: string[] = []
  for (let at: string | undefined = to; at; at = prev[at]) path.unshift(at)
  const km = dist[to]
  const driving = Math.round((km / LINE_HAUL_KMPH) * 2) / 2
  const crossDocks = path.slice(1, -1).filter((id) => cityById[id].hub)
  const total = km / LINE_HAUL_KMPH + crossDocks.length * HUB_HOURS
  const transit = total <= 11 ? 'Next day' : total <= 30 ? '2 days' : '3 days'
  const roads: string[] = []
  for (let i = 1; i < path.length; i++) {
    const l = lanes.find((x) => laneKey(x.a, x.b) === laneKey(path[i - 1], path[i]))
    if (l?.road && !roads.includes(l.road)) roads.push(l.road)
  }
  return { path, km, driving, crossDocks, transit, roads }
}

export function formatHours(h: number): string {
  const whole = Math.floor(h)
  const half = h - whole >= 0.5
  if (whole === 0) return 'about ½ h'
  return `about ${whole}${half ? '½' : ''} h`
}

export const counts = {
  cities: cities.length,
  hubs: cities.filter((c) => c.hub).length,
  cold: cities.filter((c) => c.services.includes('cold')).length,
  warehouses: cities.filter((c) => c.services.includes('warehouse')).length,
  lastmile: cities.filter((c) => c.services.includes('lastmile')).length,
  lanes: lanes.length,
}

export const states = ['Punjab', 'Chandigarh', 'Haryana', 'Delhi', 'Uttarakhand', 'Uttar Pradesh', 'Rajasthan']
