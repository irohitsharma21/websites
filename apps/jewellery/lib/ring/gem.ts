// A round brilliant generated from its facet planes. The same plane list drives the mesh and the shader,
// so the picture you see through the stone is traced inside exactly the solid that is drawn.
export type V3 = [number, number, number]
export interface GemData {
  positions: Float32Array
  normals: Float32Array
  /** vec4 per facet: outward unit normal and offset (dot(n, p) = d on the facet). */
  planes: Float32Array
  count: number
  /** Height of the table above the girdle plane, and depth of the culet below it (unit girdle width). */
  top: number
  bottom: number
}

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
const rad = (deg: number) => (deg * Math.PI) / 180

interface Plane {
  n: V3
  d: number
}
interface Face {
  pts: V3[]
  plane: number
}

function brilliantPlanes(): { planes: Plane[]; top: number; bottom: number } {
  const g = 0.011 // half girdle thickness
  const R = 0.5
  const tableR = 0.28
  const crown = rad(34.5)
  const star = rad(22.8)
  const upper = rad(41.7)
  const pav = rad(40.9)
  const lower = rad(42.1)
  const hc = Math.tan(crown) * (R - tableR)
  const yt = g + hc
  const dg = R * Math.cos(rad(11.25))
  const planes: Plane[] = []
  const tilted = (az: number, tilt: number, up: 1 | -1, through: V3) => {
    const n: V3 = [Math.sin(tilt) * Math.cos(az), up * Math.cos(tilt), Math.sin(tilt) * Math.sin(az)]
    planes.push({ n, d: dot(n, through) })
  }
  planes.push({ n: [0, 1, 0], d: yt })
  for (let k = 0; k < 8; k++) {
    const a = rad(k * 45)
    tilted(a, crown, 1, [R * Math.cos(a), g, R * Math.sin(a)])
    tilted(a, pav, -1, [R * Math.cos(a), -g, R * Math.sin(a)])
    const s = a + rad(22.5)
    const te = tableR * Math.cos(rad(22.5))
    tilted(s, star, 1, [te * Math.cos(s), yt, te * Math.sin(s)])
  }
  for (let j = 0; j < 16; j++) {
    const a = rad((j + 0.5) * 22.5)
    const p: V3 = [dg * Math.cos(a), g, dg * Math.sin(a)]
    tilted(a, upper, 1, p)
    tilted(a, lower, -1, [p[0], -g, p[2]])
    planes.push({ n: [Math.cos(a), 0, Math.sin(a)], d: dg })
  }
  return { planes, top: yt, bottom: g + R * Math.tan(pav) }
}

function clip(planes: Plane[]): Face[] {
  const s = 4
  const c = (x: number, y: number, z: number): V3 => [x * s, y * s, z * s]
  let faces: Face[] = [
    [c(1, -1, -1), c(1, 1, -1), c(1, 1, 1), c(1, -1, 1)],
    [c(-1, -1, 1), c(-1, 1, 1), c(-1, 1, -1), c(-1, -1, -1)],
    [c(-1, 1, -1), c(-1, 1, 1), c(1, 1, 1), c(1, 1, -1)],
    [c(-1, -1, 1), c(-1, -1, -1), c(1, -1, -1), c(1, -1, 1)],
    [c(-1, -1, 1), c(1, -1, 1), c(1, 1, 1), c(-1, 1, 1)],
    [c(1, -1, -1), c(-1, -1, -1), c(-1, 1, -1), c(1, 1, -1)],
  ].map((pts) => ({ pts, plane: -1 }))
  const eps = 1e-9
  planes.forEach((pl, index) => {
    const next: Face[] = []
    const cap: V3[] = []
    for (const f of faces) {
      const out: V3[] = []
      const m = f.pts.length
      for (let i = 0; i < m; i++) {
        const a = f.pts[i]
        const b = f.pts[(i + 1) % m]
        const da = dot(pl.n, a) - pl.d
        const db = dot(pl.n, b) - pl.d
        if (da <= eps) out.push(a)
        if (Math.abs(da) <= eps) cap.push(a)
        if ((da < -eps && db > eps) || (da > eps && db < -eps)) {
          const t = da / (da - db)
          const p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
          out.push(p)
          cap.push(p)
        }
      }
      if (out.length >= 3) next.push({ pts: out, plane: f.plane })
    }
    const uniq: V3[] = []
    for (const p of cap) if (!uniq.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-7)) uniq.push(p)
    if (uniq.length >= 3) {
      const ctr: V3 = [0, 0, 0]
      for (const p of uniq) {
        ctr[0] += p[0] / uniq.length
        ctr[1] += p[1] / uniq.length
        ctr[2] += p[2] / uniq.length
      }
      const ref: V3 = Math.abs(pl.n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
      const u = norm(cross(ref, pl.n))
      const v = cross(pl.n, u)
      uniq.sort((p, q) => {
        const dp = sub(p, ctr)
        const dq = sub(q, ctr)
        return Math.atan2(dot(dp, v), dot(dp, u)) - Math.atan2(dot(dq, v), dot(dq, u))
      })
      next.push({ pts: uniq, plane: index })
    }
    faces = next
  })
  return faces
}

function area(pts: V3[]): number {
  let a: V3 = [0, 0, 0]
  for (let i = 1; i < pts.length - 1; i++) {
    const c = cross(sub(pts[i], pts[0]), sub(pts[i + 1], pts[0]))
    a = [a[0] + c[0], a[1] + c[1], a[2] + c[2]]
  }
  return Math.hypot(a[0], a[1], a[2]) / 2
}

/** `stretch` lengthens the stone along z (1 = round, about 1.35 = oval). The short width stays 1. */
export function buildBrilliant(stretch = 1): GemData {
  const { planes, top, bottom } = brilliantPlanes()
  const faces = clip(planes).filter((f) => f.plane >= 0 && area(f.pts) > 1e-7)
  const pos: number[] = []
  const nor: number[] = []
  const out: number[] = []
  for (const f of faces) {
    const pl = planes[f.plane]
    const n = norm([pl.n[0], pl.n[1], pl.n[2] / stretch])
    const pts = f.pts.map((p): V3 => [p[0], p[1], p[2] * stretch])
    out.push(n[0], n[1], n[2], dot(n, pts[0]))
    const flip = dot(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])), n) < 0
    for (let i = 1; i < pts.length - 1; i++) {
      const tri = flip ? [pts[0], pts[i + 1], pts[i]] : [pts[0], pts[i], pts[i + 1]]
      for (const p of tri) {
        pos.push(p[0], p[1], p[2])
        nor.push(n[0], n[1], n[2])
      }
    }
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(nor),
    planes: new Float32Array(out),
    count: out.length / 4,
    top,
    bottom,
  }
}
