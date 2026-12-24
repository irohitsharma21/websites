// Real-time model of the VG-150-CS gate valve, built from primitives (no model file).
// Units are millimetres of a DN 150 valve: pipe axis = X, stem axis = Y, pipe centre line at y = 0.
// Loaded with a dynamic import after first paint. The canvas is transparent so the poster type shows behind it.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type PartKey = 'body' | 'bonnet' | 'wedge' | 'stem' | 'seat' | 'packing' | 'bush' | 'wheel'
export interface LabelPoint {
  key: PartKey
  x: number
  y: number
  /** 0–1: how far this part has travelled out; labels fade in with it. */
  out: number
}
export interface FrameInfo {
  labels: LabelPoint[]
  progress: number
  explode: number
}
export interface ValveSceneOptions {
  pixelRatio: number
  onFrame?: (f: FrameInfo) => void
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Solid of revolution about Y from [radius, y] pairs. Every corner is doubled so machined edges stay crisp. */
function lathe(pts: [number, number][], hardEdges = true, seg = 72) {
  const v: THREE.Vector2[] = []
  for (const [r, y] of pts) {
    v.push(new THREE.Vector2(r, y))
    if (hardEdges) v.push(new THREE.Vector2(r, y))
  }
  return new THREE.LatheGeometry(v, seg)
}
const alongX = (g: THREE.BufferGeometry) => g.rotateZ(-Math.PI / 2)

function noiseTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(128, 128)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 110 + Math.random() * 90
    img.data[i] = img.data[i + 1] = img.data[i + 2] = n
    img.data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(6, 6)
  return t
}
function shadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128)
  g.addColorStop(0, 'rgba(0,0,0,0.75)')
  g.addColorStop(0.55, 'rgba(0,0,0,0.28)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

/** A photographer's set instead of a downloaded HDRI: dark room, four soft boxes, a warm bounce from the floor. */
function studio(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene()
  env.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: 0x25292e, side: THREE.BackSide })))
  const box = (w: number, h: number, x: number, y: number, z: number, power: number, color = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    env.add(m)
  }
  box(22, 22, 0, 19, 0, 3.6)
  box(7, 26, -18, 3, 9, 11)
  box(5, 26, 18, 1, 5, 5, 0xc4dcff)
  box(16, 5, 0, 4, -19, 4)
  box(9, 9, 6, 6, 18, 2.2)
  box(30, 4, 0, -18, 6, 1.6, 0xffc060)
  const pm = new THREE.PMREMGenerator(renderer)
  const tex = pm.fromScene(env, 0.03).texture
  pm.dispose()
  env.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh) {
      m.geometry.dispose()
      ;(m.material as THREE.Material).dispose()
    }
  })
  return tex
}

interface PartDef {
  key: PartKey
  group: THREE.Group
  offset: THREE.Vector3
  start: number
  anchor: THREE.Vector3
}

export function createValveScene(canvas: HTMLCanvasElement, opts: ValveSceneOptions) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(opts.pixelRatio)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.86
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  scene.environment = studio(renderer)
  const key = new THREE.DirectionalLight(0xffffff, 0.9)
  key.position.set(-600, 900, 800)
  scene.add(key)
  const camera = new THREE.PerspectiveCamera(22, 1, 100, 20000)

  // ---------- materials ----------
  const bump = noiseTexture()
  const cast = new THREE.MeshStandardMaterial({ color: 0x8b9297, metalness: 0.9, roughness: 0.46, bumpMap: bump, bumpScale: 0.7 })
  const machined = new THREE.MeshStandardMaterial({ color: 0xc4c9cd, metalness: 1, roughness: 0.3 })
  const polished = new THREE.MeshStandardMaterial({ color: 0xe9ecee, metalness: 1, roughness: 0.1 })
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2e32, metalness: 0.85, roughness: 0.42 })
  const hole = new THREE.MeshStandardMaterial({ color: 0x08090a, metalness: 0, roughness: 1 })
  const graphite = new THREE.MeshStandardMaterial({ color: 0x1b1d20, metalness: 0.3, roughness: 0.7 })
  const bronze = new THREE.MeshStandardMaterial({ color: 0xb8863a, metalness: 1, roughness: 0.3 })
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xf08c00, metalness: 0, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 })

  const model = new THREE.Group()
  scene.add(model)
  const parts: PartDef[] = []
  const part = (key: PartKey, offset: [number, number, number], start: number, anchor: [number, number, number]) => {
    const group = new THREE.Group()
    model.add(group)
    const def = { key, group, offset: new THREE.Vector3(...offset), start, anchor: new THREE.Vector3(...anchor) }
    parts.push(def)
    return group
  }
  const mesh = (g: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    g.add(m)
    return m
  }
  const ring = (n: number, r: number, fn: (x: number, z: number, i: number) => void, phase = 0) => {
    for (let i = 0; i < n; i++) {
      const a = phase + (i / n) * Math.PI * 2
      fn(Math.cos(a) * r, Math.sin(a) * r, i)
    }
  }

  // 1 Body: two flanged ends and the run (about X), the chest and bonnet flange (about Y)
  const body = part('body', [0, 0, 0], 0, [-112, -70, 80])
  mesh(body, alongX(lathe([[75, -133], [108, -133], [108, -131], [140, -131], [140, -107], [96, -107], [90, -90], [101, -64], [101, 64], [90, 90], [96, 107], [140, 107], [140, 131], [108, 131], [108, 133], [75, 133], [75, -133]])), cast)
  mesh(body, lathe([[0, -124], [52, -120], [86, -100], [99, -62], [99, 112], [142, 112], [142, 140], [72, 140], [72, -70], [44, -100], [0, -106]]), cast)
  // machined gasket faces on the raised faces
  for (const sx of [-1, 1]) mesh(body, alongX(lathe([[76, sx * 133.4], [107, sx * 133.4]], false)), machined)
  const holeGeo = alongX(new THREE.CylinderGeometry(10, 10, 24.8, 20))
  for (const sx of [-1, 1]) ring(8, 122, (y, z) => mesh(body, holeGeo, hole, sx * 119, y, z), Math.PI / 8)

  // 5 Seat rings
  const seatGeo = alongX(lathe([[74, -8], [91, -8], [91, 8], [74, 8], [74, -8]]))
  const seatL = part('seat', [-205, 0, 0], 0.6, [0, 0, 0])
  mesh(seatL, seatGeo, polished, -30)
  const seatR = part('seat', [205, 0, 0], 0.6, [30, -91, 0])
  mesh(seatR, seatGeo, polished, 30)

  // 3 Wedge
  const wedge = part('wedge', [0, 262, 0], 0.5, [14, 20, 62])
  mesh(wedge, alongX(lathe([[0, -13], [80, -13], [86, -17], [86, 17], [80, 13], [0, 13]])), machined)
  mesh(wedge, new RoundedBoxGeometry(34, 44, 50, 3, 4), machined, 0, 92, 0)

  // 4 Stem
  const stem = part('stem', [0, 330, 0], 0.4, [13, 230, 0])
  mesh(stem, new THREE.CylinderGeometry(13, 13, 520, 32), polished, 0, 342, 0)
  mesh(stem, new THREE.CylinderGeometry(22, 22, 16, 32), polished, 0, 80, 0)
  mesh(stem, new THREE.CylinderGeometry(14.2, 14.2, 150, 32), new THREE.MeshStandardMaterial({ color: 0xc9ced2, metalness: 1, roughness: 0.38, bumpMap: bump, bumpScale: 2 }), 0, 520, 0)

  // 2 Bonnet with integral yoke and the bonnet bolting
  const bonnet = part('bonnet', [0, 470, 0], 0.28, [-66, 250, 40])
  mesh(bonnet, lathe([[72, 142], [142, 142], [142, 166], [100, 166], [94, 176], [62, 262], [47, 300], [47, 332], [21, 332], [21, 160], [72, 160], [72, 142]]), cast)
  for (const sx of [-1, 1]) {
    mesh(bonnet, new RoundedBoxGeometry(18, 226, 48, 3, 6), cast, sx * 66, 366, 0)
    mesh(bonnet, new RoundedBoxGeometry(30, 30, 52, 3, 8), cast, sx * 58, 262, 0)
  }
  mesh(bonnet, new RoundedBoxGeometry(170, 26, 58, 3, 8), cast, 0, 488, 0)
  mesh(bonnet, new THREE.CylinderGeometry(36, 40, 34, 40), cast, 0, 488, 0)
  const stud = new THREE.CylinderGeometry(7, 7, 84, 14)
  const nut = new THREE.CylinderGeometry(12.5, 12.5, 11, 6)
  ring(8, 121, (x, z) => {
    mesh(bonnet, stud, dark, x, 139, z)
    mesh(bonnet, nut, dark, x, 172, z)
    mesh(bonnet, nut, dark, x, 106, z)
  }, Math.PI / 8)

  // 6 Gland packing (three graphite rings) and the gland that squeezes it
  const packing = part('packing', [0, 532, 0], 0.2, [24, 312, 16])
  for (let i = 0; i < 3; i++) mesh(packing, lathe([[14, -4.5], [30, -4.5], [30, 4.5], [14, 4.5], [14, -4.5]]), graphite, 0, 302 + i * 10.5, 0)
  const gland = part('packing', [0, 588, 0], 0.14, [0, 0, 0])
  mesh(gland, lathe([[15, 318], [30, 318], [30, 340], [15, 340], [15, 318]]), dark)
  mesh(gland, new RoundedBoxGeometry(128, 14, 46, 3, 5), dark, 0, 347, 0)
  for (const sx of [-1, 1]) {
    mesh(gland, new THREE.CylinderGeometry(5.5, 5.5, 70, 12), machined, sx * 48, 336, 0)
    mesh(gland, new THREE.CylinderGeometry(10, 10, 9, 6), dark, sx * 48, 359, 0)
  }

  // 7 Yoke bush
  const bush = part('bush', [0, 578, 0], 0.07, [-30, 522, 12])
  mesh(bush, new THREE.CylinderGeometry(31, 31, 26, 40), bronze, 0, 516, 0)
  mesh(bush, new THREE.CylinderGeometry(24, 24, 22, 40), bronze, 0, 538, 0)

  // 8 Handwheel
  const wheel = part('wheel', [0, 690, 0], 0, [150, 552, 60])
  const spin = new THREE.Group()
  spin.position.y = 552
  wheel.add(spin)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(168, 11.5, 20, 96), paint)
  rim.rotation.x = Math.PI / 2
  spin.add(rim)
  const hubMesh = new THREE.Mesh(new THREE.CylinderGeometry(30, 34, 26, 32), paint)
  spin.add(hubMesh)
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(7, 9.5, 138, 14), paint)
    const a = (i / 5) * Math.PI * 2
    s.position.set(Math.cos(a) * 98, 0, Math.sin(a) * 98)
    s.rotation.z = Math.PI / 2
    s.rotation.y = -a
    spin.add(s)
  }
  const wheelNut = new THREE.Mesh(new THREE.CylinderGeometry(21, 21, 14, 6), dark)
  wheelNut.position.y = 20
  spin.add(wheelNut)

  // contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, opacity: 0.7, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -150
  scene.add(shadow)

  // ---------- state ----------
  let w = 1
  let h = 1
  let target = 0
  let progress = 0
  let pointerX = 0
  let pointerY = 0
  let tiltX = 0
  let tiltY = 0
  let running = false
  let raf = 0
  let last = 0
  let turn = -0.62
  const tmp = new THREE.Vector3()
  const FIXED = -0.55
  const TAN = Math.tan((camera.fov * Math.PI) / 360)

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    progress += (target - progress) * Math.min(1, dt * 7)
    if (Math.abs(target - progress) < 0.0004) progress = target
    const p = progress

    // timeline: 0–0.1 poster, 0.1–0.62 comes apart, hold, 0.84–1 goes back together
    const T = p < 0.84 ? smooth(0.1, 0.62, p) : 1 - smooth(0.84, 0.98, p)
    const tLin = p < 0.84 ? clamp01((p - 0.1) / 0.52) : 1 - clamp01((p - 0.84) / 0.14)
    const portrait = w / h < 0.8
    const labels: LabelPoint[] = []
    for (const d of parts) {
      const k = smooth(d.start, Math.min(1, d.start + 0.4), tLin)
      const sx = portrait && d.key === 'seat' ? 0.74 : 1
      d.group.position.set(d.offset.x * k * sx, d.offset.y * k, d.offset.z * k)
    }

    turn += dt * 0.32
    const settle = smooth(0.08, 0.24, p) * (1 - smooth(0.9, 1, p))
    const free = turn
    const nearest = FIXED + Math.round((free - FIXED) / (Math.PI * 2)) * Math.PI * 2
    model.rotation.y = lerp(free, nearest, settle)
    tiltX += (pointerY * 0.07 - tiltX) * Math.min(1, dt * 4)
    tiltY += (pointerX * 0.16 - tiltY) * Math.min(1, dt * 4)
    model.rotation.x = tiltX * (1 - settle)
    model.rotation.y += tiltY * (1 - settle)
    spin.rotation.y = -now * 0.0006 - tLin * 5

    // camera follows the handwheel, the part that travels first and farthest, so nothing leaves the frame
    const kw = smooth(0, 0.4, tLin)
    const objH = lerp(760, 1440, kw)
    const fill = lerp(0.64, portrait ? 0.7 : 0.8, kw)
    const centreY = lerp(232, 566, kw)
    const visible = objH / fill
    const dist = visible / (2 * TAN)
    const lift = lerp(0.05, portrait ? 0.075 : 0, kw) * visible
    const elev = lerp(0.2, 0.1, kw)
    camera.position.set(0, centreY - lift + Math.sin(elev) * dist, Math.cos(elev) * dist)
    camera.lookAt(0, centreY - lift, 0)
    shadow.material.opacity = 0.7 * (1 - T * 0.6)

    renderer.render(scene, camera)

    if (opts.onFrame) {
      for (const d of parts) {
        if (d.anchor.lengthSq() === 0) continue
        tmp.copy(d.anchor)
        d.group.localToWorld(tmp)
        tmp.project(camera)
        labels.push({ key: d.key, x: (tmp.x * 0.5 + 0.5) * w, y: (-tmp.y * 0.5 + 0.5) * h, out: smooth(d.start + 0.12, Math.min(1, d.start + 0.42), tLin) })
      }
      opts.onFrame({ labels, progress: p, explode: T })
    }
    if (running) raf = requestAnimationFrame(frame)
  }

  return {
    /** Compile the shaders off the main thread where the driver allows it, so the first frame does not hitch. */
    prepare(): Promise<void> {
      const r = renderer as unknown as { compileAsync?: (s: THREE.Scene, c: THREE.Camera) => Promise<unknown> }
      if (!r.compileAsync) return Promise.resolve()
      return Promise.race([
        r.compileAsync(scene, camera).then(() => undefined, () => undefined),
        new Promise<void>((res) => setTimeout(res, 1500)),
      ])
    },
    resize(width: number, height: number) {
      w = Math.max(1, width)
      h = Math.max(1, height)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    },
    setProgress(p: number, immediate = false) {
      target = clamp01(p)
      if (immediate) progress = target
    },
    setPointer(x: number, y: number) {
      pointerX = x
      pointerY = y
    },
    start() {
      if (running) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    },
    stop() {
      running = false
      cancelAnimationFrame(raf)
    },
    /** One still frame at the opening pose, as a PNG data URL with a transparent background. */
    snapshot(width: number, height: number) {
      const keep = { w, h, turn, progress, target }
      this.resize(width, height)
      turn = -0.62
      progress = target = 0
      tiltX = tiltY = 0
      const was = running
      running = false
      frame(performance.now())
      const url = canvas.toDataURL('image/png')
      turn = keep.turn
      progress = keep.progress
      target = keep.target
      this.resize(keep.w, keep.h)
      running = was
      return url
    },
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.isMesh) m.geometry.dispose()
      })
      scene.environment?.dispose()
      renderer.dispose()
    },
  }
}
export type ValveScene = ReturnType<typeof createValveScene>
