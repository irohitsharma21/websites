// The delivery scooter and what it carries, built from simple solids in the same toy style as the town.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export type TradeId = 'dairy' | 'water' | 'gas' | 'kirana' | 'pharmacy' | 'laundry'

const mats = new Map<string, THREE.MeshStandardMaterial>()
const mat = (c: number, rough = 0.42, metal = 0) => {
  const k = `${c}-${rough}-${metal}`
  let m = mats.get(k)
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal })
    mats.set(k, m)
  }
  return m
}
const INK = 0x141a22
const WHITE = 0xf4f6f9
const LIME = 0xb6f000
const RED = 0xe8431b
const STEEL = 0xd5dae2
type P = [number, number, number]

const put = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, p: P = [0, 0, 0], r: P = [0, 0, 0], s: P = [1, 1, 1]) => {
  const o = new THREE.Mesh(geo, m)
  o.position.set(...p)
  o.rotation.set(...r)
  o.scale.set(...s)
  o.castShadow = true
  o.receiveShadow = true
  g.add(o)
  return o
}
const box = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01))
const cyl = (r1: number, r2: number, h: number, n = 40) => new THREE.CylinderGeometry(r1, r2, h, n)
const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 44)
/** The same, with the profile drawn as one smooth curve. */
const turned = (pts: [number, number][]) => {
  const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(70)
  return new THREE.LatheGeometry(c.map((q) => new THREE.Vector2(Math.max(0, q.x), q.y)), 72)
}
/** A round-ended bar between two points. */
const bar = (g: THREE.Object3D, a: P, b: P, r: number, m: THREE.Material) => {
  const A = new THREE.Vector3(...a)
  const B = new THREE.Vector3(...b)
  const d = B.clone().sub(A)
  const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, d.length(), 8, 18), m)
  o.position.copy(A).addScaledVector(d, 0.5)
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
  o.castShadow = true
  o.receiveShadow = true
  g.add(o)
  return o
}
const panel = (draw: (s: THREE.Shape) => void, depth: number, bevel: number) => {
  const s = new THREE.Shape()
  draw(s)
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 28 })
  g.translate(0, 0, -depth / 2)
  return g
}

export interface Scooter {
  g: THREE.Group
  /** everything above the axles: it dips when a load lands */
  body: THREE.Group
  wheels: THREE.Object3D[]
  /** loads hang here */
  rack: THREE.Group
}

export function makeScooter(): Scooter {
  const g = new THREE.Group()
  const body = new THREE.Group()
  g.add(body)
  const wheels: THREE.Object3D[] = []
  for (const x of [-1.28, 1.42]) {
    const w = new THREE.Group()
    w.position.set(x, 0.52, 0)
    put(w, new THREE.TorusGeometry(0.38, 0.145, 18, 48), mat(INK, 0.75))
    put(w, cyl(0.27, 0.27, 0.16), mat(WHITE, 0.35), [0, 0, 0], [Math.PI / 2, 0, 0])
    for (let i = 0; i < 5; i++) put(w, cyl(0.045, 0.045, 0.18, 14), mat(INK, 0.6), [Math.cos((i / 5) * 6.283) * 0.17, Math.sin((i / 5) * 6.283) * 0.17, 0], [Math.PI / 2, 0, 0])
    g.add(w)
    wheels.push(w)
  }
  const white = mat(WHITE, 0.3)
  // tail, floor, leg shield, mudguard
  put(body, panel((s) => {
    s.moveTo(-0.28, 0.62)
    s.bezierCurveTo(-0.55, 0.52, -0.72, 0.6, -0.78, 0.78)
    s.bezierCurveTo(-0.9, 1.08, -1.66, 1.08, -1.78, 0.78)
    s.bezierCurveTo(-2.0, 0.84, -2.12, 1.12, -2.06, 1.32)
    s.bezierCurveTo(-1.5, 1.52, -0.8, 1.5, -0.42, 1.38)
    s.bezierCurveTo(-0.3, 1.1, -0.36, 0.86, -0.28, 0.62)
  }, 0.62, 0.1), white)
  put(body, box(1.55, 0.16, 0.74, 0.07), mat(INK, 0.6), [0.36, 0.6, 0])
  put(body, box(1.5, 0.1, 0.8, 0.05), white, [0.36, 0.52, 0])
  put(body, panel((s) => {
    s.moveTo(1.02, 0.56)
    s.bezierCurveTo(1.12, 1.0, 0.98, 1.6, 0.8, 2.08)
    s.lineTo(0.95, 2.12)
    s.bezierCurveTo(1.2, 1.62, 1.32, 1.1, 1.16, 0.56)
  }, 0.72, 0.07), white)
  put(body, box(0.05, 0.62, 0.34, 0.02), mat(LIME, 0.4), [1.265, 1.3, 0], [0, 0, 0.12])
  const guard = new THREE.TorusGeometry(0.5, 0.17, 14, 40, Math.PI * 0.86)
  put(body, guard, white, [1.42, 0.54, 0], [0, 0, 0.14], [1, 1, 1.15])
  bar(body, [1.36, 0.56, 0.25], [0.98, 1.9, 0.12], 0.05, mat(STEEL, 0.3, 0.7))
  bar(body, [1.36, 0.56, -0.25], [0.98, 1.9, -0.12], 0.05, mat(STEEL, 0.3, 0.7))
  // handlebar, headlight, mirrors
  bar(body, [0.82, 2.24, -0.56], [0.82, 2.24, 0.56], 0.05, mat(INK, 0.5))
  put(body, box(0.42, 0.34, 0.5, 0.14), white, [0.9, 2.2, 0])
  put(body, cyl(0.15, 0.15, 0.1), mat(0xfff3b0, 0.2), [1.12, 2.2, 0], [0, 0, Math.PI / 2])
  for (const z of [-1, 1]) {
    bar(body, [0.82, 2.26, z * 0.42], [0.74, 2.62, z * 0.6], 0.022, mat(INK, 0.5))
    put(body, cyl(0.14, 0.14, 0.05), mat(INK, 0.4), [0.74, 2.66, z * 0.62], [0, 0, Math.PI / 2 + 0.2])
    bar(body, [0.82, 2.24, z * 0.42], [0.82, 2.24, z * 0.62], 0.075, mat(INK, 0.8))
  }
  put(body, box(1.2, 0.2, 0.62, 0.1), mat(INK, 0.7), [-0.86, 1.56, 0], [0, 0, 0.03])
  put(body, box(0.09, 0.16, 0.4, 0.03), mat(RED, 0.3), [-2.12, 1.18, 0])
  // carrier
  const steel = mat(STEEL, 0.3, 0.75)
  for (const z of [-0.34, 0, 0.34]) bar(body, [-1.42, 1.52, z], [-2.56, 1.52, z], 0.03, steel)
  bar(body, [-2.56, 1.52, -0.36], [-2.56, 1.52, 0.36], 0.03, steel)
  // the rider: helmet, jacket, no face
  const jacket = mat(INK, 0.75)
  const jeans = mat(0x3a4656, 0.8)
  put(body, new THREE.CapsuleGeometry(0.31, 0.52, 10, 28), jacket, [-0.58, 2.24, 0], [0, 0, -0.16], [1, 1, 1.12])
  put(body, new THREE.SphereGeometry(0.37, 36, 26), mat(LIME, 0.25), [-0.4, 3.0, 0], [0, 0, 0], [1.06, 1, 0.96])
  put(body, new THREE.SphereGeometry(0.375, 32, 18, Math.PI - 0.95, 1.9, 1.12, 0.78), mat(0x0a0d12, 0.12), [-0.385, 2.99, 0], [0, 0, 0], [1.07, 1.02, 0.98])
  put(body, cyl(0.37, 0.35, 0.1), mat(INK, 0.6), [-0.4, 2.74, 0])
  for (const z of [-1, 1]) {
    bar(body, [-0.48, 2.52, z * 0.36], [0.02, 2.12, z * 0.5], 0.125, jacket)
    bar(body, [0.02, 2.12, z * 0.5], [0.66, 2.28, z * 0.5], 0.105, jacket)
    put(body, new THREE.SphereGeometry(0.12, 18, 14), mat(0x9a6a4a, 0.7), [0.8, 2.29, z * 0.5])
    bar(body, [-0.5, 1.74, z * 0.2], [0.24, 1.64, z * 0.27], 0.17, jeans)
    bar(body, [0.24, 1.64, z * 0.27], [0.32, 0.86, z * 0.27], 0.135, jeans)
    put(body, box(0.46, 0.18, 0.22, 0.08), mat(WHITE, 0.6), [0.42, 0.76, z * 0.27])
  }
  const rack = new THREE.Group()
  rack.position.set(-1.98, 1.56, 0)
  body.add(rack)
  return { g, body, wheels, rack }
}

const crate = (c: number, w = 1.1, h = 0.52, d = 0.86) => {
  const g = new THREE.Group()
  const m = mat(c, 0.5)
  put(g, box(w, 0.08, d, 0.03), m, [0, 0.04, 0])
  for (const z of [-1, 1]) for (const y of [0.13, 0.31, 0.48]) put(g, box(w, 0.1, 0.06, 0.02), m, [0, (y * h) / 0.52, (z * (d - 0.06)) / 2])
  for (const x of [-1, 1]) for (const y of [0.13, 0.31, 0.48]) put(g, box(0.06, 0.1, d, 0.02), m, [(x * (w - 0.06)) / 2, (y * h) / 0.52, 0])
  for (const x of [-1, 1]) for (const z of [-1, 1]) put(g, box(0.1, h, 0.1, 0.03), m, [(x * (w - 0.1)) / 2, h / 2, (z * (d - 0.1)) / 2])
  return g
}
const at = (o: THREE.Object3D, p: P, r: P = [0, 0, 0], s = 1) => {
  o.position.set(...p)
  o.rotation.set(...r)
  o.scale.setScalar(s)
  return o
}

/** What rides behind the seat, one set for each trade. The origin is the carrier. */
export function makeLoad(id: TradeId): THREE.Group {
  const g = new THREE.Group()
  const steel = mat(0xdfe4ea, 0.24, 0.85)
  if (id === 'dairy') {
    const can = () => {
      const c = new THREE.Group()
      put(c, lathe([[0, 0], [0.36, 0], [0.38, 0.05], [0.38, 0.7], [0.34, 0.84], [0.22, 0.96], [0.21, 1.06], [0.27, 1.08], [0.27, 1.14], [0, 1.14]]), steel)
      put(c, new THREE.TorusGeometry(0.385, 0.022, 10, 44), steel, [0, 0.2, 0], [Math.PI / 2, 0, 0])
      put(c, new THREE.TorusGeometry(0.385, 0.022, 10, 44), steel, [0, 0.6, 0], [Math.PI / 2, 0, 0])
      put(c, cyl(0.24, 0.27, 0.09), steel, [0, 1.18, 0])
      put(c, new THREE.TorusGeometry(0.12, 0.028, 10, 26, Math.PI), steel, [0, 1.22, 0])
      return c
    }
    g.add(at(can(), [0.02, -0.98, 0.76]), at(can(), [0.02, -0.98, -0.76]))
    const cr = crate(0x2b59ff)
    for (let i = 0; i < 8; i++) put(cr, box(0.24, 0.42, 0.34, 0.09), mat(i % 3 ? WHITE : LIME, 0.35), [-0.38 + (i % 4) * 0.255, 0.46, i < 4 ? -0.2 : 0.2], [0, 0, i % 2 ? 0.08 : -0.06])
    g.add(at(cr, [-0.08, 0.02, 0]))
  } else if (id === 'water') {
    const water = new THREE.MeshStandardMaterial({ color: 0x58b9ff, roughness: 0.12, transparent: true, opacity: 0.86 })
    const jar = () => {
      const c = new THREE.Group()
      put(c, lathe([[0, 0], [0.36, 0], [0.41, 0.06], [0.41, 0.2], [0.375, 0.24], [0.41, 0.28], [0.41, 0.46], [0.375, 0.5], [0.41, 0.54], [0.41, 0.74], [0.32, 0.9], [0.15, 0.98], [0.14, 1.12], [0, 1.12]]), water)
      put(c, cyl(0.17, 0.17, 0.14), mat(WHITE, 0.4), [0, 1.14, 0])
      return c
    }
    g.add(at(jar(), [0.02, -0.92, 0.8]), at(jar(), [0.02, -0.92, -0.8]))
    g.add(at(jar(), [-0.3, 0.02, 0.0]))
  } else if (id === 'gas') {
    const red = mat(0xe2301a, 0.32)
    const bottle = () => {
      const c = new THREE.Group()
      put(c, cyl(0.31, 0.33, 0.12), red, [0, 0.06, 0])
      put(c, lathe([[0, 0.08], [0.26, 0.1], [0.39, 0.22], [0.42, 0.36], [0.42, 0.72], [0.38, 0.88], [0.24, 1.0], [0, 1.04]]), red)
      put(c, new THREE.TorusGeometry(0.42, 0.012, 8, 44), mat(0xa91c0c, 0.4), [0, 0.54, 0], [Math.PI / 2, 0, 0])
      for (let i = 0; i < 4; i++) put(c, box(0.07, 0.24, 0.05, 0.02), red, [Math.cos(i * 1.571 + 0.78) * 0.23, 1.08, Math.sin(i * 1.571 + 0.78) * 0.23])
      put(c, new THREE.TorusGeometry(0.24, 0.035, 12, 36), red, [0, 1.2, 0], [Math.PI / 2, 0, 0])
      put(c, cyl(0.07, 0.07, 0.16), mat(0xe9b949, 0.3, 0.7), [0, 1.1, 0])
      return c
    }
    g.add(at(bottle(), [0.02, -0.96, 0.8]), at(bottle(), [0.02, -0.96, -0.8]), at(bottle(), [-0.1, 0.02, 0]))
  } else if (id === 'kirana') {
    const cr = crate(RED, 1.24, 0.6, 1.0)
    put(cr, box(0.42, 0.62, 0.5, 0.05), mat(0xf6c443, 0.6), [-0.34, 0.56, -0.18], [0, 0.2, 0])
    put(cr, box(0.32, 0.8, 0.26, 0.04), mat(0x2b59ff, 0.55), [0.02, 0.6, -0.26], [0, -0.1, 0.04])
    put(cr, box(0.34, 0.5, 0.3, 0.04), mat(WHITE, 0.6), [0.38, 0.5, -0.2], [0, 0.3, 0])
    put(cr, lathe([[0, 0], [0.13, 0], [0.14, 0.04], [0.14, 0.5], [0.05, 0.68], [0.05, 0.8], [0, 0.8]]), mat(0xf2a20c, 0.18), [-0.36, 0.3, 0.26])
    put(cr, lathe([[0, 0], [0.13, 0], [0.14, 0.04], [0.14, 0.5], [0.05, 0.68], [0.05, 0.8], [0, 0.8]]), mat(0x2f8f46, 0.18), [-0.06, 0.3, 0.3])
    for (const [x, y, z] of [[0.24, 0.62, 0.22], [0.42, 0.6, 0.3], [0.34, 0.76, 0.2], [0.46, 0.7, 0.08]] as P[]) put(cr, new THREE.SphereGeometry(0.13, 24, 18), mat(0xe8431b, 0.4), [x, y, z])
    g.add(at(cr, [-0.06, 0.02, 0]))
    const sack = new THREE.Group()
    put(sack, turned([[0.3, 0], [0.43, 0.08], [0.46, 0.34], [0.42, 0.62], [0.27, 0.82], [0.13, 0.9], [0.2, 1.02], [0.25, 1.1]]), new THREE.MeshStandardMaterial({ color: 0xe6d3a8, roughness: 0.95, side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], [1, 1, 0.76])
    put(sack, new THREE.TorusGeometry(0.135, 0.032, 10, 30), mat(RED, 0.6), [0, 0.9, 0], [Math.PI / 2, 0, 0], [1, 0.8, 1])
    g.add(at(sack, [0.02, -0.9, 0.76]))
  } else if (id === 'pharmacy') {
    const b = new THREE.Group()
    put(b, box(1.2, 1.06, 1.06, 0.12), mat(WHITE, 0.35), [0, 0.53, 0])
    put(b, box(1.26, 0.2, 1.12, 0.08), mat(LIME, 0.35), [0, 1.08, 0])
    for (const z of [-1, 1]) {
      put(b, box(0.6, 0.19, 0.05, 0.02), mat(0x12934a, 0.4), [0, 0.52, z * 0.54])
      put(b, box(0.19, 0.6, 0.05, 0.02), mat(0x12934a, 0.4), [0, 0.52, z * 0.54])
    }
    put(b, box(0.05, 0.6, 0.19, 0.02), mat(0x12934a, 0.4), [-0.6, 0.52, 0])
    put(b, box(0.05, 0.19, 0.6, 0.02), mat(0x12934a, 0.4), [-0.6, 0.52, 0])
    g.add(at(b, [-0.06, 0.02, 0]))
  } else {
    const cloth = (c: number) => mat(c, 0.92)
    const blob = new THREE.IcosahedronGeometry(0.72, 24)
    const p = blob.attributes.position
    const w = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      w.fromBufferAttribute(p, i)
      const a = Math.atan2(w.z, w.x)
      const up = Math.max(0, w.y / 0.72)
      const f = 1 + 0.035 * Math.sin(a * 9 + 2 * w.y) * (0.4 + up) + 0.03 * Math.sin(a * 4 + 1.3)
      w.multiplyScalar(f)
      w.y = w.y < -0.42 ? -0.42 : w.y
      p.setXYZ(i, w.x, w.y, w.z)
    }
    blob.computeVertexNormals()
    put(g, blob, cloth(WHITE), [-0.1, 0.46, 0], [0, 0, 0], [0.98, 0.92, 0.92])
    put(g, new THREE.SphereGeometry(0.16, 24, 18), cloth(0xdfe5ee), [-0.1, 1.13, 0], [0, 0, 0], [1.1, 0.8, 1])
    for (const s of [-1, 1]) put(g, new THREE.SphereGeometry(0.3, 26, 20), cloth(WHITE), [-0.1 + s * 0.3, 1.32, 0], [0, 0, -s * 0.95], [0.5, 1.1, 0.34])
    const pile = new THREE.Group()
    ;[0x2b59ff, WHITE, RED, LIME, 0x7fc8ff].forEach((c, i) => put(pile, box(0.78, 0.15, 0.5, 0.07), cloth(c), [i % 2 ? 0.02 : -0.02, 0.08 + i * 0.15, 0], [0, i % 2 ? 0.04 : -0.05, 0]))
    put(pile, box(0.09, 0.78, 0.54, 0.03), mat(INK, 0.7), [0, 0.39, 0])
    g.add(at(pile, [0.02, -0.66, 0.74]), at(pile.clone(), [0.02, -0.66, -0.74]))
  }
  return g
}

/** The four things Pheri leaves to others: a live pin, a traffic light, a khata, a lamp with a genie in it. */
export function makeThing(id: 'tracking' | 'traffic' | 'payments' | 'miracles'): THREE.Group {
  const g = new THREE.Group()
  if (id === 'tracking') {
    put(g, turned([[0, 0], [0.06, 0.06], [0.33, 0.62], [0.64, 1.22], [0.8, 1.7], [0.79, 2.1], [0.64, 2.44], [0.36, 2.67], [0, 2.75]]), mat(RED, 0.28), [0, 0.12, 0], [0, 0, 0], [1, 1, 0.7])
    put(g, cyl(0.36, 0.36, 0.2), mat(WHITE, 0.3), [0, 1.98, 0.5], [Math.PI / 2, 0, 0])
    put(g, cyl(0.17, 0.17, 0.24), mat(INK, 0.4), [0, 1.98, 0.51], [Math.PI / 2, 0, 0])
    for (const r of [0.5, 0.86, 1.22]) put(g, new THREE.TorusGeometry(r, 0.055, 14, 64), mat(r === 0.86 ? RED : WHITE, 0.35), [0, 0.06, 0], [Math.PI / 2, 0, 0])
  } else if (id === 'traffic') {
    put(g, cyl(0.62, 0.72, 0.2), mat(0x3a4656, 0.6), [0, 0.1, 0])
    put(g, cyl(0.11, 0.11, 1.0), mat(0x5d6877, 0.5), [0, 0.66, 0])
    put(g, box(0.96, 2.3, 0.7, 0.2), mat(0xf6c443, 0.4), [0, 2.16, 0])
    ;([[2.86, 0xff3b1d], [2.16, 0xffa91f], [1.46, 0x34c759]] as const).forEach(([y, c], i) => {
      put(g, cyl(0.31, 0.31, 0.06), mat(INK, 0.5), [0, y, 0.35], [Math.PI / 2, 0, 0])
      const m = i === 0 ? new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.3 }) : mat(c, 0.25)
      put(g, new THREE.SphereGeometry(0.25, 30, 20), m, [0, y, 0.33], [0, 0, 0], [1, 1, 0.5])
      put(g, new THREE.CylinderGeometry(0.33, 0.33, 0.34, 34, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: INK, roughness: 0.5, side: THREE.DoubleSide }), [0, y, 0.5], [Math.PI / 2, 0, 0])
    })
  } else if (id === 'payments') {
    const b = new THREE.Group()
    put(b, box(1.66, 2.16, 0.12, 0.05), mat(0xc4231a, 0.7), [0, 1.1, 0.2])
    put(b, box(1.66, 2.16, 0.12, 0.05), mat(0xc4231a, 0.7), [0, 1.1, -0.2])
    put(b, box(1.56, 2.04, 0.3, 0.03), mat(0xfff6df, 0.9), [0.03, 1.1, 0])
    put(b, box(0.14, 2.16, 0.5, 0.05), mat(0x8f150e, 0.7), [-0.8, 1.1, 0])
    put(b, box(0.9, 0.44, 0.04, 0.02), mat(0xffe08a, 0.8), [0.06, 1.52, 0.27])
    for (const y of [1.6, 1.45]) put(b, box(0.6, 0.04, 0.03, 0.01), mat(INK, 0.8), [0.06, y, 0.295])
    put(b, box(1.7, 0.07, 0.56, 0.02), mat(0xffe08a, 0.8), [0, 0.62, 0])
    g.add(at(b, [-0.2, 0.02, 0], [-0.1, 0.16, 0]))
    const gold = mat(0xf2b632, 0.26, 0.7)
    for (let i = 0; i < 5; i++) put(g, cyl(0.36, 0.36, 0.11), gold, [0.86 + (i % 2) * 0.05, 0.06 + i * 0.115, 0.5 - (i % 3) * 0.03])
    put(g, cyl(0.36, 0.36, 0.11), gold, [0.3, 0.37, 0.72], [1.35, 0, 0.1])
  } else {
    const gold = mat(0xf0b22c, 0.24, 0.72)
    put(g, cyl(0.5, 0.54, 0.07), gold, [0, 0.035, 0])
    put(g, turned([[0.5, 0.06], [0.24, 0.17], [0.17, 0.3], [0.5, 0.46], [0.85, 0.7], [0.86, 0.94], [0.56, 1.12], [0.3, 1.18], [0, 1.2]]), gold, [0, 0, 0], [0, 0, 0], [1.05, 1, 0.8])
    put(g, turned([[0.36, 0], [0.34, 0.06], [0.2, 0.2], [0.07, 0.29], [0.11, 0.37], [0.06, 0.45], [0, 0.47]]), gold, [0, 1.14, 0])
    const spout = new THREE.CatmullRomCurve3([new THREE.Vector3(0.6, 0.74, 0), new THREE.Vector3(1.1, 0.84, 0), new THREE.Vector3(1.45, 1.12, 0), new THREE.Vector3(1.72, 1.2, 0)])
    put(g, new THREE.TubeGeometry(spout, 40, 0.15, 20), gold)
    put(g, new THREE.SphereGeometry(0.17, 24, 18), gold, [1.72, 1.2, 0], [0, 0, 0], [1.05, 0.95, 1])
    const handle = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.8, 0.86, 0), new THREE.Vector3(-1.32, 1.2, 0), new THREE.Vector3(-1.46, 0.78, 0), new THREE.Vector3(-1.08, 0.52, 0), new THREE.Vector3(-0.66, 0.6, 0)])
    put(g, new THREE.TubeGeometry(handle, 60, 0.07, 14), gold)
    ;([[1.8, 1.5, 0.14], [1.66, 1.76, 0.2], [1.84, 2.06, 0.27], [1.5, 2.34, 0.36], [1.86, 2.66, 0.3], [1.36, 2.84, 0.26]] as P[]).forEach(([x, y, r]) => put(g, new THREE.SphereGeometry(r, 30, 22), mat(LIME, 0.55), [x, y, 0]))
  }
  return g
}

export function light(scene: THREE.Scene, renderer: THREE.WebGLRenderer, shadow = 1024) {
  const pm = new THREE.PMREMGenerator(renderer)
  const env = pm.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = env.texture
  scene.environmentIntensity = 0.55
  pm.dispose()
  const sun = new THREE.DirectionalLight(0xfff2dc, 2.7)
  sun.position.set(-3.4, 8, 5.5)
  sun.castShadow = true
  sun.shadow.mapSize.set(shadow, shadow)
  const c = sun.shadow.camera
  c.left = -5.5
  c.right = 5.5
  c.top = 5.5
  c.bottom = -5.5
  c.near = 1
  c.far = 24
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.03
  sun.shadow.radius = 5
  scene.add(sun)
  const rim = new THREE.DirectionalLight(0xffffff, 1.1)
  rim.position.set(4, 3, -6)
  scene.add(rim)
  return () => env.dispose()
}
