// The planner's whole brain. Pure functions, no DOM, so the first state can be rendered at build time.
// Streets form an invented grid; stops sit on crossings; distance is measured along the streets.

export const W = 560
export const H = 600
/** x of the six north–south streets and y of the seven east–west streets, in drawing units. */
export const XS = [50, 140, 235, 320, 415, 510]
export const YS = [50, 135, 215, 300, 385, 465, 550]
export const V_NAMES = ['Peepal Gali', 'School Road', 'Tanki Road', 'Dak Ghar Road', 'Kuan Gali', 'Bagh Road']
export const H_NAMES = ['Station Road', 'Mandi Road', 'Naya Bazaar', 'Halwai Gali', 'Sabzi Lane', 'Talab Road', 'Ring Road']

export const METRES_PER_UNIT = 4
export const SPEED_KMH = 18
export const STOP_MIN = 4
export const RUPEES_PER_KM = 2.1
export const MAX_STOPS = 14

export interface Cell {
  ix: number
  iy: number
}
export interface Stop extends Cell {
  id: number
  name: string
  note: string
}

export const DEPOT: Cell = { ix: 2, iy: 3 }

export const xy = (c: Cell) => ({ x: XS[c.ix], y: YS[c.iy] })
export const same = (a: Cell, b: Cell) => a.ix === b.ix && a.iy === b.iy
export const crossing = (c: Cell) => `${H_NAMES[c.iy]} × ${V_NAMES[c.ix]}`

/** Distance along the streets between two crossings, in drawing units. */
export function dist(a: Cell, b: Cell): number {
  return Math.abs(XS[a.ix] - XS[b.ix]) + Math.abs(YS[a.iy] - YS[b.iy])
}

/** Length of shop → stops in this order → shop. */
export function tourUnits(order: Cell[]): number {
  if (!order.length) return 0
  let t = dist(DEPOT, order[0])
  for (let i = 1; i < order.length; i++) t += dist(order[i - 1], order[i])
  return t + dist(order[order.length - 1], DEPOT)
}

/** Step 1: from the shop, always go to the nearest stop not yet visited. */
function nearestNeighbour<T extends Cell>(stops: T[]): T[] {
  const left = stops.slice()
  const out: T[] = []
  let cur: Cell = DEPOT
  while (left.length) {
    let bi = 0
    let bd = Infinity
    for (let i = 0; i < left.length; i++) {
      const dd = dist(cur, left[i])
      if (dd < bd) {
        bd = dd
        bi = i
      }
    }
    cur = left[bi]
    out.push(left.splice(bi, 1)[0])
  }
  return out
}

/** Step 2 (2-opt): reverse any stretch of the round if that makes it shorter; repeat until nothing helps. */
function twoOpt<T extends Cell>(order: T[]): T[] {
  const n = order.length
  if (n < 2) return order
  const best = order.slice()
  const at = (i: number): Cell => (i < 0 || i >= n ? DEPOT : best[i])
  let improved = true
  let guard = 0
  while (improved && guard++ < 60) {
    improved = false
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = at(i - 1)
        const b = best[i]
        const c = best[j]
        const e = at(j + 1)
        if (dist(a, c) + dist(b, e) - dist(a, b) - dist(c, e) < -1e-9) {
          for (let l = i, r = j; l < r; l++, r--) {
            const t = best[l]
            best[l] = best[r]
            best[r] = t
          }
          improved = true
        }
      }
    }
  }
  return best
}

export function solveOne<T extends Cell>(stops: T[]): T[] {
  return twoOpt(nearestNeighbour(stops))
}

function chunk<T>(list: T[], k: number): T[][] {
  const n = list.length
  const out: T[][] = []
  let start = 0
  for (let g = 0; g < k; g++) {
    const size = Math.floor(n / k) + (g < n % k ? 1 : 0)
    out.push(list.slice(start, start + size))
    start += size
  }
  return out
}

/**
 * Pheri's order. One rider: nearest neighbour + 2-opt. Several riders: sweep the stops by direction from the
 * shop, cut the sweep into equal shares (trying every starting direction), solve each share, keep the best cut.
 */
export function splitSolve<T extends Cell & { id: number }>(stops: T[], riders: number): T[][] {
  const n = stops.length
  const k = Math.max(1, Math.min(riders, n || 1))
  if (k === 1) return [solveOne(stops)]
  const o = xy(DEPOT)
  const angle = (c: Cell) => Math.atan2(YS[c.iy] - o.y, XS[c.ix] - o.x)
  const sweep = stops.slice().sort((a, b) => angle(a) - angle(b) || a.id - b.id)
  let best: T[][] = []
  let bestScore = Infinity
  for (let r = 0; r < n; r++) {
    const rot = sweep.slice(r).concat(sweep.slice(0, r))
    const groups = chunk(rot, k).map(solveOne)
    const lens = groups.map(tourUnits)
    const score = lens.reduce((a, b) => a + b, 0) + Math.max(...lens) * 0.5
    if (score < bestScore - 1e-9) {
      bestScore = score
      best = groups
    }
  }
  // keep colours steady: rider 1 is always whoever has the earliest-written stop
  return best.sort((a, b) => Math.min(...a.map((s) => s.id)) - Math.min(...b.map((s) => s.id)))
}

/** The list as the shop wrote it, handed out in order. */
export function splitWritten<T>(stops: T[], riders: number): T[][] {
  const k = Math.max(1, Math.min(riders, stops.length || 1))
  return chunk(stops, k)
}

export interface RiderMetrics {
  km: number
  minutes: number
  stops: number
}
export interface Metrics {
  km: number
  minutes: number
  rupees: number
  per: RiderMetrics[]
}

export function measure(groups: Cell[][]): Metrics {
  const per = groups.map((g) => {
    const km = (tourUnits(g) * METRES_PER_UNIT) / 1000
    return { km, minutes: (km / SPEED_KMH) * 60 + g.length * STOP_MIN, stops: g.length }
  })
  const km = per.reduce((a, p) => a + p.km, 0)
  return { km, minutes: per.reduce((a, p) => Math.max(a, p.minutes), 0), rupees: km * RUPEES_PER_KM, per }
}

export const fmtKm = (km: number) => `${km.toFixed(1)} km`
export function fmtMin(m: number): string {
  const t = Math.round(m)
  if (t < 60) return `${t} min`
  const h = Math.floor(t / 60)
  const r = t % 60
  return r ? `${h} h ${r} min` : `${h} h`
}
export const fmtRs = (r: number) => `₹${Math.round(r)}`

export interface Drawn {
  d: string
  arrows: { x: number; y: number; rot: number }[]
}

/** The round as a street-following line: each leg is an L along the grid, turning where no other stop sits. */
export function routePath(group: Cell[], all: Cell[]): Drawn {
  if (!group.length) return { d: '', arrows: [] }
  const pts = [DEPOT, ...group, DEPOT]
  const others = [DEPOT, ...all]
  const R = 11
  let d = `M${XS[DEPOT.ix]} ${YS[DEPOT.iy]}`
  const arrows: Drawn['arrows'] = []
  const hitsOn = (x1: number, y1: number, x2: number, y2: number, a: Cell, b: Cell) => {
    let h = 0
    for (const o of others) {
      if (same(o, a) || same(o, b)) continue
      const p = xy(o)
      if (p.x >= Math.min(x1, x2) && p.x <= Math.max(x1, x2) && p.y >= Math.min(y1, y2) && p.y <= Math.max(y1, y2)) h++
    }
    return h
  }
  const arrow = (x1: number, y1: number, x2: number, y2: number) => {
    const len = Math.abs(x2 - x1) + Math.abs(y2 - y1)
    if (len < 60) return
    const rot = x2 > x1 ? 0 : x2 < x1 ? 180 : y2 > y1 ? 90 : 270
    arrows.push({ x: (x1 + x2) / 2, y: (y1 + y2) / 2, rot })
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]
    const b = pts[i + 1]
    const A = xy(a)
    const B = xy(b)
    if (A.x === B.x || A.y === B.y) {
      d += `L${B.x} ${B.y}`
      arrow(A.x, A.y, B.x, B.y)
      continue
    }
    const hFirst = hitsOn(A.x, A.y, B.x, A.y, a, b) + hitsOn(B.x, A.y, B.x, B.y, a, b)
    const vFirst = hitsOn(A.x, A.y, A.x, B.y, a, b) + hitsOn(A.x, B.y, B.x, B.y, a, b)
    const dx = B.x - A.x
    const dy = B.y - A.y
    const horizontal = hFirst !== vFirst ? hFirst < vFirst : Math.abs(dx) >= Math.abs(dy)
    const sx = Math.sign(dx)
    const sy = Math.sign(dy)
    if (horizontal) {
      d += `L${B.x - sx * R} ${A.y}Q${B.x} ${A.y} ${B.x} ${A.y + sy * R}L${B.x} ${B.y}`
      if (Math.abs(dx) >= Math.abs(dy)) arrow(A.x, A.y, B.x, A.y)
      else arrow(B.x, A.y, B.x, B.y)
    } else {
      d += `L${A.x} ${B.y - sy * R}Q${A.x} ${B.y} ${A.x + sx * R} ${B.y}L${B.x} ${B.y}`
      if (Math.abs(dy) >= Math.abs(dx)) arrow(A.x, A.y, A.x, B.y)
      else arrow(A.x, B.y, B.x, B.y)
    }
  }
  return { d, arrows }
}

/** Plain text of one rider's list, as it would be sent on WhatsApp (asterisks make bold there). */
export function riderMessage(group: Stop[], m: RiderMetrics | undefined, rider: number, riders: number): string {
  const who = riders > 1 ? ` · Rider ${rider} of ${riders}` : ''
  const head = `*Pheri · today's round${who}*`
  if (!group.length || !m) return `${head}\nNo stops yet.`
  const lines = group.map((s, i) => `${i + 1}. ${s.name}, ${crossing(s)} — ${s.note}`)
  return `${head}\n${m.stops} ${m.stops === 1 ? 'stop' : 'stops'} · ${fmtKm(m.km)} · about ${fmtMin(m.minutes)}\n\n${lines.join('\n')}\n\nThen back to the shop.`
}

/** The same round as corner points along the streets (drawing units), for the 3D town. */
export function routePoints(group: Cell[], all: Cell[]): { x: number; y: number }[] {
  if (!group.length) return []
  const pts = [DEPOT, ...group, DEPOT]
  const others = [DEPOT, ...all]
  const out: { x: number; y: number }[] = [xy(DEPOT)]
  const hits = (x1: number, y1: number, x2: number, y2: number, a: Cell, b: Cell) => {
    let h = 0
    for (const o of others) {
      if (same(o, a) || same(o, b)) continue
      const p = xy(o)
      if (p.x >= Math.min(x1, x2) && p.x <= Math.max(x1, x2) && p.y >= Math.min(y1, y2) && p.y <= Math.max(y1, y2)) h++
    }
    return h
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]
    const b = pts[i + 1]
    const A = xy(a)
    const B = xy(b)
    if (A.x !== B.x && A.y !== B.y) {
      const hFirst = hits(A.x, A.y, B.x, A.y, a, b) + hits(B.x, A.y, B.x, B.y, a, b)
      const vFirst = hits(A.x, A.y, A.x, B.y, a, b) + hits(A.x, B.y, B.x, B.y, a, b)
      const horizontal = hFirst !== vFirst ? hFirst < vFirst : Math.abs(B.x - A.x) >= Math.abs(B.y - A.y)
      out.push(horizontal ? { x: B.x, y: A.y } : { x: A.x, y: B.y })
    }
    out.push(B)
  }
  return out
}
