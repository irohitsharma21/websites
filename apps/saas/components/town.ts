// The neighbourhood in three.js: the same street grid as the flat drawing, extruded. Loaded after first paint.
// Orthographic camera so the first frame can sit exactly on the flat plan, then tilt into the isometric view.
import * as THREE from 'three'
import { DEPOT, H, W, XS, YS, type Cell } from '@/lib/route'
import { blocks, plots, trees, type Rect } from './MapArt'

export interface TownRoute {
  pts: { x: number; y: number }[]
  colour: string
}
export interface TownStop {
  id: number
  x: number
  y: number
  colour: string
}
export interface FrameInfo {
  project: (x: number, y: number, h: number) => { x: number; y: number }
  p: number
  shown: number
  frac: number
  intro: number
  /** how small the town is drawn next to the first screen, for sizing the pins */
  scale: number
}
/** Where a scene may put the town, in stage pixels. */
export interface Room {
  x0: number
  y0: number
  x1: number
  y1: number
}
export interface Town {
  /** Called on every measure: the free space beside or above the words of each of the three scenes. */
  rooms: (() => (Room | null)[]) | null
  remeasure(): void
  setState(routes: TownRoute[], stops: TownStop[]): void
  cellAt(clientX: number, clientY: number): Cell | null
  setScroll(p: number): void
  onFrame: ((f: FrameInfo) => void) | null
  dispose(): void
}

interface Pose {
  az: number
  el: number
  zoom: number
  cx: number
  cy: number
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const back = (t: number) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2)
const mix = (a: Pose, b: Pose, t: number): Pose => ({
  az: a.az + (b.az - a.az) * t,
  el: a.el + (b.el - a.el) * t,
  zoom: a.zoom + (b.zoom - a.zoom) * t,
  cx: a.cx + (b.cx - a.cx) * t,
  cy: a.cy + (b.cy - a.cy) * t,
})
export const PIN = 34

/** Flat ribbon along a street polyline, up to `upto` units from its start. Returns the vertex count. */
function ribbon(arr: Float32Array, pts: { x: number; y: number }[], half: number, upto: number): number {
  let n = 0
  let left = upto
  for (let i = 0; i < pts.length - 1 && left > 0; i++) {
    const a = pts[i]
    let bx = pts[i + 1].x
    let by = pts[i + 1].y
    const len = Math.hypot(bx - a.x, by - a.y)
    if (len < 0.01) continue
    const dx = (bx - a.x) / len
    const dy = (by - a.y) / len
    if (left < len) {
      bx = a.x + dx * left
      by = a.y + dy * left
    }
    left -= len
    const ax = a.x - dx * half
    const ay = a.y - dy * half
    const ex = bx + dx * half
    const ey = by + dy * half
    const nx = -dy * half
    const ny = dx * half
    const q = [ax + nx, ay + ny, ax - nx, ay - ny, ex + nx, ey + ny, ex + nx, ey + ny, ax - nx, ay - ny, ex - nx, ey - ny]
    for (let k = 0; k < 12; k += 2) {
      arr[n * 3] = q[k]
      arr[n * 3 + 1] = 0
      arr[n * 3 + 2] = q[k + 1]
      n++
    }
  }
  return n
}

// Built in short pieces with the browser given its turn between them, and the shaders compiled off the main thread,
// so that the page stays responsive while the town arrives.
const tick = () => new Promise<void>((r) => setTimeout(r, 0))

export async function createTown(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  box: HTMLElement,
  phone: boolean,
  init?: { routes: TownRoute[]; stops: TownStop[] },
): Promise<Town> {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2))
  renderer.debug.checkShaderErrors = false // reading the logs back stalls the page until every shader is linked
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  await tick()
  const scene = new THREE.Scene()
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 5000)
  // children of root use drawing coordinates: (x, height, y)
  const root = new THREE.Group()
  root.position.set(-W / 2, 0, -H / 2)
  scene.add(root)

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9e2c8, 1.75))
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.5)
  sun.position.set(-300, 520, 260)
  sun.castShadow = true
  sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048)
  const sc = sun.shadow.camera
  sc.left = -480
  sc.right = 480
  sc.top = 480
  sc.bottom = -480
  sc.near = 10
  sc.far = 1500
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 1.4
  scene.add(sun)

  const lam = (c: number) => new THREE.MeshLambertMaterial({ color: c })
  const flat = (c: number | string, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, side: THREE.DoubleSide, depthWrite: o >= 1 })
  const add = <T extends THREE.Object3D>(o: T, x: number, h: number, y: number): T => {
    o.position.set(x, h, y)
    root.add(o)
    return o
  }

  const slab = add(new THREE.Mesh(new THREE.BoxGeometry(W, 18, H), lam(0x1a212b)), W / 2, -9, H / 2)
  slab.receiveShadow = true

  const unit = new THREE.BoxGeometry(1, 1, 1)
  unit.translate(0, 0.5, 0)
  const clip = (r: Rect, inset = 0) => {
    const x0 = Math.max(0, r.x + inset)
    const y0 = Math.max(0, r.y + inset)
    const x1 = Math.min(W, r.x + r.w - inset)
    const y1 = Math.min(H, r.y + r.h - inset)
    return x1 - x0 > 5 && y1 - y0 > 5 ? { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 } : null
  }
  const m4 = new THREE.Matrix4()
  const q0 = new THREE.Quaternion()
  const v = new THREE.Vector3()
  const sv = new THREE.Vector3()
  const col = new THREE.Color()

  const plateList = blocks.map((b) => ({ c: clip(b), kind: b.kind })).filter((p) => p.c)
  const plates = new THREE.InstancedMesh(unit, lam(0xffffff), plateList.length)
  plateList.forEach((p, i) => {
    const c = p.c!
    m4.compose(v.set(c.x, 0, c.y), q0, sv.set(c.w, 2.4, c.h))
    plates.setMatrixAt(i, m4)
    plates.setColorAt(i, col.set(p.kind === 'park' ? 0x8fc46a : p.kind === 'mandi' ? 0xe9e3c8 : 0xc5ccd6))
  })
  plates.receiveShadow = true
  root.add(plates)

  const sx = XS[DEPOT.ix]
  const sy = YS[DEPOT.iy]
  const B: { x: number; y: number; w: number; h: number; ht: number; d: number }[] = []
  const bCols: number[] = []
  plots.forEach((p, i) => {
    const c = clip(p, 1.2)
    if (!c) return
    const k = (i * 7) % 23
    B.push({ ...c, ht: i % 13 === 5 ? 42 : 5 + ((i * 37) % 8) * 2, d: Math.hypot(c.x - sx, c.y - sy) })
    bCols.push(k === 0 || k === 11 ? 0xb6f000 : k === 7 ? 0x2f3945 : k % 3 === 0 ? 0xe1e6ee : 0xf7f9fc)
  })
  await tick()
  // school (three wings) and the mandi's sheds
  const extra: [number, number, number, number, number, number][] = [
    [443, 90, 14, 36, 15, 0xf7f9fc],
    [462, 80, 52, 16, 15, 0xf7f9fc],
    [481, 90, 14, 36, 15, 0xf7f9fc],
    [277, 158, 56, 7, 8, 0xf7f9fc],
    [277, 175, 56, 7, 8, 0xb6f000],
    [277, 192, 56, 7, 8, 0xf7f9fc],
  ]
  extra.forEach(([x, y, w, h, ht, c]) => {
    B.push({ x, y, w, h, ht, d: Math.hypot(x - sx, y - sy) })
    bCols.push(c)
  })
  const bld = new THREE.InstancedMesh(unit, lam(0xffffff), B.length)
  bCols.forEach((c, i) => bld.setColorAt(i, col.set(c)))
  bld.castShadow = true
  bld.receiveShadow = true
  root.add(bld)
  let riseN = 0
  const rise = (t: number) => {
    B.forEach((b, i) => {
      const k = Math.max(0.002, ease(clamp01(t * 1.9 - b.d / 620)))
      m4.compose(v.set(b.x, 2.4, b.y), q0, sv.set(b.w, b.ht * k, b.h))
      bld.setMatrixAt(i, m4)
    })
    bld.instanceMatrix.needsUpdate = true
    // shadows follow the growing buildings every other frame; the last frame always gets them
    if (riseN++ % 2 === 0 || t >= 1) renderer.shadowMap.needsUpdate = true
  }
  rise(0)

  await tick()
  const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lam(0x3f8f4f), trees.length)
  trees.forEach(([x, y], i) => {
    const r = i % 3 === 0 ? 7.5 : 5.5
    m4.compose(v.set(x, 2.4 + r * 0.9, y), q0, sv.set(r, r * 1.15, r))
    leaf.setMatrixAt(i, m4)
  })
  leaf.castShadow = true
  root.add(leaf)

  const talab = add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.8, 36), lam(0x5bb5f0)), 97, 2.6, 506)
  talab.scale.set(27, 1, 23)
  add(new THREE.Mesh(new THREE.BoxGeometry(W, 0.8, 9), lam(0x2f3945)), W / 2, 2.6, 22)
  add(new THREE.Mesh(new THREE.BoxGeometry(W, 0.9, 1.1), lam(0xaab3c0)), W / 2, 3.2, 19.5)
  add(new THREE.Mesh(new THREE.BoxGeometry(W, 0.9, 1.1), lam(0xaab3c0)), W / 2, 3.2, 24.5)
  // the shop: a lime pad on its crossing
  add(new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 1.2, 32), flat(0xb6f000)), sx, 0.7, sy)

  await tick()
  // ── stops ──────────────────────────────────────────────
  const discGeo = new THREE.CylinderGeometry(9.5, 9.5, 1, 28)
  const stemGeo = new THREE.CylinderGeometry(0.9, 0.9, PIN, 8)
  stemGeo.translate(0, PIN / 2, 0)
  const stemMat = flat(0xffffff)
  interface StopObj {
    g: THREE.Group
    mat: THREE.MeshBasicMaterial
    born: number
    order: number
  }
  const stopObjs = new Map<number, StopObj>()

  await tick()
  // ── routes and scooters ────────────────────────────────
  interface RouteObj {
    pts: { x: number; y: number }[]
    len: number
    dim: THREE.Mesh
    lit: THREE.Mesh
    arr: Float32Array
    scooter: THREE.Group
  }
  let routes: RouteObj[] = []
  const wheelGeo = new THREE.CylinderGeometry(2.3, 2.3, 1.6, 14)
  wheelGeo.rotateX(Math.PI / 2)
  const haloGeo = new THREE.RingGeometry(6.2, 8, 28)
  haloGeo.rotateX(-Math.PI / 2)
  const halo = () => {
    const o = new THREE.Mesh(haloGeo, flat(0xffffff))
    o.position.y = 0.25
    return o
  }
  const scooter = (colour: string) => {
    const g = new THREE.Group()
    const part = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number) => {
      const o = new THREE.Mesh(geo, m)
      o.position.set(x, y, 0)
      g.add(o)
    }
    const body = lam(new THREE.Color(colour).getHex())
    part(new THREE.BoxGeometry(12, 3.6, 4.6), body, 0, 4.2)
    part(new THREE.BoxGeometry(2.2, 7, 4.6), body, 5, 6.5)
    part(new THREE.BoxGeometry(3.4, 6.4, 3.8), lam(0x10151c), 0, 9)
    part(new THREE.SphereGeometry(2.3, 14, 10), lam(0xffffff), 0.4, 14.2)
    part(new THREE.BoxGeometry(5, 5, 5.4), lam(0xffffff), -4.6, 8.6)
    part(wheelGeo, lam(0x10151c), 4.6, 2.3)
    part(wheelGeo, lam(0x10151c), -4.6, 2.3)
    g.add(halo())
    g.scale.setScalar(phone ? 2.5 : 2.3)
    return g
  }
  const lengthOf = (pts: { x: number; y: number }[]) => pts.reduce((t, p, i) => (i ? t + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0)
  const place = (r: RouteObj, s: number) => {
    let left = s
    for (let i = 0; i < r.pts.length - 1; i++) {
      const a = r.pts[i]
      const b = r.pts[i + 1]
      const len = Math.hypot(b.x - a.x, b.y - a.y)
      if (len < 0.01) continue
      if (left <= len || i === r.pts.length - 2) {
        const t = Math.min(1, left / len)
        r.scooter.position.set(a.x + (b.x - a.x) * t, 0.6, a.y + (b.y - a.y) * t)
        r.scooter.rotation.y = -Math.atan2(b.y - a.y, b.x - a.x)
        return
      }
      left -= len
    }
  }

  let lapT = 0
  const town: Town = {
    onFrame: null,
    rooms: null,
    remeasure: () => measure(),
    setState(rs, stops) {
      routes.forEach((r) => {
        root.remove(r.dim, r.lit, r.scooter)
        r.dim.geometry.dispose()
        r.lit.geometry.dispose()
      })
      routes = rs
        .filter((r) => r.pts.length > 1)
        .map((r, ri) => {
          const len = lengthOf(r.pts)
          const cap = (r.pts.length - 1) * 18
          const dimArr = new Float32Array(cap)
          const dimGeo = new THREE.BufferGeometry()
          dimGeo.setAttribute('position', new THREE.BufferAttribute(dimArr, 3))
          dimGeo.setDrawRange(0, ribbon(dimArr, r.pts, 2.3, Infinity))
          const arr = new Float32Array(cap)
          const litGeo = new THREE.BufferGeometry()
          litGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3))
          litGeo.setDrawRange(0, 0)
          const dim = add(new THREE.Mesh(dimGeo, flat(r.colour, 0.75)), 0, 0.3 + ri * 0.05, 0)
          const lit = add(new THREE.Mesh(litGeo, flat(r.colour)), 0, 0.62 + ri * 0.05, 0)
          dim.frustumCulled = false
          lit.frustumCulled = false
          const sc2 = scooter(r.colour)
          root.add(sc2)
          return { pts: r.pts, len, dim, lit, arr, scooter: sc2 }
        })
      lapT = 0
      const seen = new Set<number>()
      stops.forEach((st, i) => {
        seen.add(st.id)
        let o = stopObjs.get(st.id)
        if (!o) {
          const g = new THREE.Group()
          const mat = flat(st.colour)
          g.add(new THREE.Mesh(discGeo, mat), new THREE.Mesh(stemGeo, stemMat))
          root.add(g)
          o = { g, mat, born: performance.now(), order: i }
          stopObjs.set(st.id, o)
        }
        o.order = i
        o.mat.color.set(st.colour)
        o.g.position.set(st.x, 0.6, st.y)
      })
      stopObjs.forEach((o, id) => {
        if (!seen.has(id)) {
          root.remove(o.g)
          stopObjs.delete(id)
        }
      })
    },
    cellAt(clientX, clientY) {
      const r = canvas.getBoundingClientRect()
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, cam)
      if (!ray.ray.intersectPlane(ground, hit)) return null
      const dx = hit.x + W / 2
      const dy = hit.z + H / 2
      if (dx < -25 || dx > W + 25 || dy < -25 || dy > H + 25) return null
      const near = (list: number[], val: number) => list.reduce((b, x, i) => (Math.abs(x - val) < Math.abs(list[b] - val) ? i : b), 0)
      return { ix: near(XS, dx), iy: near(YS, dy) }
    },
    setScroll(v) {
      p = v
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      renderer.dispose()
    },
  }
  const ndc = new THREE.Vector2()
  const ray = new THREE.Raycaster()
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const hit = new THREE.Vector3()

  await tick()
  // ── camera ─────────────────────────────────────────────
  let cw = 1
  let ch = 1
  let p = 0
  let flatPose: Pose = { az: 0, el: 1.564, zoom: 1, cx: 0, cy: 0 }
  let hero: Pose = flatPose
  let s1: Pose = flatPose
  let s2: Pose = flatPose
  let s3: Pose = flatPose
  const measure = () => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    // resizing throws the drawing away and is slow, so only when the stage really changed
    if (w !== cw || h !== ch) renderer.setSize(w, h, false)
    cw = w
    ch = h
    const sr = stage.getBoundingClientRect()
    const br = box.getBoundingClientRect()
    flatPose = { az: 0, el: 1.564, zoom: br.width / W, cx: br.left - sr.left + br.width / 2, cy: br.top - sr.top + br.height / 2 }
    const narrow = cw < 760
    // the biggest town that keeps every corner and every numbered pin inside the free space of a scene
    const fit = (az: number, el: number, r: Room | null | undefined, most: number, back: Pose): Pose => {
      if (!r) return back
      if (r.y1 <= r.y0) return { az, el, zoom: most * 0.6, cx: cw / 2, cy: -ch } // no room: it leaves by the top
      apply({ az, el, zoom: 1, cx: 0, cy: 0 })
      let x0 = Infinity
      let y0 = Infinity
      let x1 = -Infinity
      let y1 = -Infinity
      const see = (x: number, y: number, h: number) => {
        const q = project(x, y, h)
        x0 = Math.min(x0, q.x)
        x1 = Math.max(x1, q.x)
        y0 = Math.min(y0, q.y)
        y1 = Math.max(y1, q.y)
      }
      for (const x of [0, W]) for (const y of [0, H]) for (const h of [-18, 22]) see(x, y, h)
      for (const x of XS) for (const y of YS) see(x, y, PIN)
      const pad = 18 // half a numbered pin, which keeps its size however small the town gets
      const zoom = Math.min(most, Math.max(0.12, Math.min((r.x1 - r.x0 - pad * 2) / (x1 - x0), (r.y1 - r.y0 - pad * 2) / (y1 - y0))))
      return { az, el, zoom, cx: (r.x0 + r.x1) / 2 - ((x0 + x1) / 2) * zoom, cy: (r.y0 + r.y1) / 2 - ((y0 + y1) / 2) * zoom }
    }
    const rooms = town.rooms?.() ?? []
    if (narrow) {
      const z = (cw * 1.02) / 690
      hero = { az: -0.26, el: 0.9, zoom: z, cx: cw * 0.5, cy: ch * 0.445 }
      // on a short phone the town shrinks and rises until it is clear of the headline and still shows the name
      const clear = rooms[3]
      if (clear) {
        const ends = () => {
          apply(hero)
          const ys = [0, W].flatMap((x) => [0, H].map((y) => project(x, y, -18).y))
          return [Math.min(...ys), Math.max(...ys)]
        }
        const [a, b] = ends()
        if (b > clear.y1) hero.zoom *= Math.min(1, Math.max(0.8, (clear.y1 - clear.y0) / (b - a)))
        hero.cy -= Math.max(0, ends()[1] - clear.y1)
      }
      s1 = fit(0.7, 0.62, rooms[0], z * 1.1, hero)
      s2 = fit(1.75, 0.7, rooms[1], z * 1.2, hero)
      s3 = fit(2.5, 0.95, rooms[2], z, hero)
    } else {
      const z = Math.min((cw * 0.64) / 812, (ch * 0.84) / 560)
      hero = ch > cw ? { az: 0.7, el: 0.7, zoom: (cw * 0.92) / 812, cx: cw * 0.51, cy: ch * 0.5 } : { az: 0.7, el: 0.7, zoom: z, cx: cw * 0.61, cy: ch * (ch < 800 ? 0.49 : 0.53) }
      s1 = fit(1.36, 0.62, rooms[0], z * 1.5, hero)
      s2 = fit(2.1, 0.74, rooms[1], z * 1.5, hero)
      s3 = fit(3.3, 0.98, rooms[2], z * 1.2, hero)
    }
  }
  const dir = new THREE.Vector3()
  const apply = (o: Pose) => {
    dir.set(Math.cos(o.el) * Math.sin(o.az), Math.sin(o.el), Math.cos(o.el) * Math.cos(o.az))
    cam.position.copy(dir).multiplyScalar(1800)
    cam.up.set(0, 1, 0)
    cam.lookAt(0, 0, 0)
    cam.left = -o.cx / o.zoom
    cam.right = (cw - o.cx) / o.zoom
    cam.top = o.cy / o.zoom
    cam.bottom = -(ch - o.cy) / o.zoom
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  const pv = new THREE.Vector3()
  const project = (x: number, y: number, h: number) => {
    pv.set(x - W / 2, h, y - H / 2).project(cam)
    return { x: (pv.x * 0.5 + 0.5) * cw, y: (-pv.y * 0.5 + 0.5) * ch }
  }

  let visible = true
  let intro = 0
  let risen = false
  let last = performance.now()
  let raf = 0
  const ro = new ResizeObserver(measure)
  ro.observe(stage)
  const io = new IntersectionObserver((e) => (visible = e[0].isIntersecting))
  io.observe(stage)
  measure()

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (!visible || document.hidden) {
      last = now
      return
    }
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    intro = clamp01(intro + dt / 1.9)
    const e = ease(intro)
    let pose = mix(flatPose, hero, e)
    if (p > 0) {
      pose = mix(pose, s1, smooth(0.02, 0.2, p))
      pose = mix(pose, s2, smooth(0.3, 0.46, p))
      pose = mix(pose, s3, smooth(0.62, 0.78, p))
    }
    pose.az += Math.sin(now * 0.00022) * 0.05 * e * (1 - smooth(0, 0.08, p))
    apply(pose)
    if (!risen) {
      rise(intro)
      if (intro >= 1) risen = true
    }
    const story = p > 0.06
    const shown = story ? smooth(0.06, 0.28, p) : 1
    const frac = story ? smooth(0.33, 0.6, p) : -1
    lapT += dt
    const speed = 165
    const longest = routes.reduce((mx, r) => Math.max(mx, r.len), 1)
    if (lapT > longest / speed + 1.6) lapT = 0
    for (const r of routes) {
      const s = frac >= 0 ? r.len * frac : Math.min(r.len, lapT * speed)
      const n = ribbon(r.arr, r.pts, 4.4, s)
      r.lit.geometry.attributes.position.needsUpdate = true
      r.lit.geometry.setDrawRange(0, n)
      r.dim.visible = !story && e > 0.5
      r.lit.visible = e > 0.5
      r.scooter.visible = e > 0.7 && (!story || frac > 0.001)
      place(r, s)
    }
    const total = Math.max(1, stopObjs.size)
    stopObjs.forEach((o) => {
      const on = !story || o.order / total < shown - 0.001 ? 1 : 0
      const b = back(clamp01((now - o.born) / 520))
      o.g.scale.setScalar(Math.max(0.0001, on * b))
      o.g.scale.y = Math.max(0.0001, on * b * e)
    })
    renderer.render(scene, cam)
    town.onFrame?.({ project, p, shown, frac, intro: e, scale: pose.zoom / hero.zoom })
  }
  if (init) town.setState(init.routes, init.stops)
  apply(flatPose)
  await tick()
  try {
    await renderer.compileAsync(scene, cam)
  } catch {
    // no parallel compile: the first frame compiles them instead
  }
  last = performance.now()
  raf = requestAnimationFrame(frame)
  return town
}
