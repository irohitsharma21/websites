// The barbell, in real-time 3D: knurled steel bar, rubber bumper plates, a studio HDRI for reflections,
// a soft shadow on the wall of letters behind it, and chalk dust. The canvas is transparent and sits over
// the DOM letters; the camera's frustum is built so that the plane of the bar maps exactly onto the stage,
// which is why the bar can rest on real text.
import * as THREE from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { BAR, PLATE, type Geom } from './load'

export interface PlateState {
  key: object
  kg: number
  off: number
  slideL: number
  slideR: number
}
export interface BarView {
  setGeom(g: Geom, w: number, h: number): void
  render(yc: number, D: number, T: number, plates: PlateState[], dt: number): void
  puff(x: number, y: number, n: number, power: number): void
  dispose(): void
}

const DIST = 88
/** Setting up is split into short steps with a breath between them, so the page never stalls while it happens. */
const breath = () => new Promise<void>((r) => setTimeout(r, 0))
const CHALK = '#f3f1ea'

function knurlTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 2048
  const x = c.getContext('2d')!
  const yOf = (l: number) => ((l + BAR.half) / (2 * BAR.half)) * c.height
  x.fillStyle = 'rgb(46,46,46)' // sleeves: polished
  x.fillRect(0, 0, 64, c.height)
  x.fillStyle = 'rgb(70,70,70)' // shaft: satin
  x.fillRect(0, yOf(-BAR.sleeve), 64, yOf(BAR.sleeve) - yOf(-BAR.sleeve))
  for (const [a, b] of [[-29.6, -19.5], [-18.9, -7.4], [-2.7, 2.7], [7.4, 18.9], [19.5, 29.6]]) {
    const y0 = yOf(a)
    const y1 = yOf(b)
    x.save()
    x.beginPath()
    x.rect(0, y0, 64, y1 - y0)
    x.clip()
    x.fillStyle = 'rgb(104,104,104)'
    x.fillRect(0, y0, 64, y1 - y0)
    x.strokeStyle = 'rgb(205,205,205)'
    x.lineWidth = 1.6
    for (let k = y0 - 70; k < y1 + 8; k += 8) {
      x.beginPath()
      x.moveTo(0, k)
      x.lineTo(64, k + 64)
      x.moveTo(0, k + 64)
      x.lineTo(64, k)
      x.stroke()
    }
    x.restore()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = THREE.RepeatWrapping
  t.repeat.set(8, 1)
  t.anisotropy = 4
  return t
}

function faceTexture(kg: number, family: string): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const x = c.getContext('2d')!
  x.fillStyle = CHALK
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.font = `900 60px ${family}`
  const text = `BHAAR  ${kg} KG  BHAAR  ${kg} KG  `
  const widths = [...text].map((ch) => x.measureText(ch).width + 3)
  const total = widths.reduce((a, b) => a + b, 0)
  const R = 204
  let ang = -Math.PI / 2
  ;[...text].forEach((ch, i) => {
    const w = (widths[i] / total) * Math.PI * 2
    x.save()
    x.translate(256, 256)
    x.rotate(ang + w / 2 + Math.PI / 2)
    x.fillText(ch, 0, -R)
    x.restore()
    ang += w
  })
  x.strokeStyle = CHALK
  x.lineWidth = 5
  x.beginPath()
  x.arc(256, 256, 250, 0, Math.PI * 2)
  x.stroke()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function dot(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.45, 'rgba(255,255,255,0.55)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

export async function createBarView(canvas: HTMLCanvasElement, opts: { family: string; dpr: number; mapSize: number; warm: number[] }): Promise<BarView> {
  await breath()
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.debug.checkShaderErrors = false
  renderer.setPixelRatio(opts.dpr)
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera()
  cam.matrixAutoUpdate = true

  // Reflections: a small studio HDRI (Poly Haven, CC0). If it fails, plain lights still give a decent bar.
  await breath()
  try {
    const hdr = await new HDRLoader().loadAsync('/env/studio.hdr')
    hdr.mapping = THREE.EquirectangularReflectionMapping
    await breath()
    const pm = new THREE.PMREMGenerator(renderer)
    await breath()
    scene.environment = pm.fromEquirectangular(hdr).texture
    await breath()
    hdr.dispose()
    pm.dispose()
  } catch {
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 2.4))
  }
  const key = new THREE.DirectionalLight(0xffffff, 2.1)
  key.castShadow = true
  key.shadow.mapSize.set(opts.mapSize, opts.mapSize)
  Object.assign(key.shadow.camera, { left: -64, right: 64, top: 44, bottom: -44, near: 10, far: 260 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.04
  scene.add(key, key.target)

  await breath()
  // Bar: one lathe profile (sleeve, collar, shaft, collar, sleeve), turned on its side, bent on the CPU each frame.
  const pts: THREE.Vector2[] = []
  const add = (r: number, y: number) => pts.push(new THREE.Vector2(r, y))
  const { half, sleeve, collar, rShaft, rSleeve, rCollar } = BAR
  add(0.001, -half); add(rSleeve - 0.14, -half); add(rSleeve, -half + 0.16)
  for (let y = -half + 1.4; y < -collar - 0.4; y += 2.4) add(rSleeve, y)
  add(rSleeve, -collar - 0.03); add(rCollar, -collar); add(rCollar, -sleeve - 0.03); add(rShaft, -sleeve)
  for (let y = -sleeve + 1.2; y < sleeve - 0.6; y += 1.3) add(rShaft, y)
  add(rShaft, sleeve); add(rCollar, sleeve + 0.03); add(rCollar, collar); add(rSleeve, collar + 0.03)
  for (let y = collar + 0.8; y < half - 0.8; y += 2.4) add(rSleeve, y)
  add(rSleeve, half - 0.16); add(rSleeve - 0.14, half); add(0.001, half)
  const barGeo = new THREE.LatheGeometry(pts, 24)
  barGeo.rotateZ(-Math.PI / 2)
  const bp = barGeo.attributes.position as THREE.BufferAttribute
  const buv = barGeo.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < bp.count; i++) buv.setY(i, (bp.getX(i) + half) / (2 * half))
  const base = Float32Array.from(bp.array as Float32Array)
  await breath()
  const knurl = knurlTexture()
  const steel = new THREE.MeshStandardMaterial({ color: 0xdfe2e6, metalness: 1, roughness: 1, roughnessMap: knurl, bumpMap: knurl, bumpScale: 1.4, envMapIntensity: 1.15 })
  const bar = new THREE.Mesh(barGeo, steel)
  bar.castShadow = true
  bar.frustumCulled = false
  scene.add(bar)

  // The wall the letters are painted on: invisible, it only catches the shadow.
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ opacity: 0.34 }))
  wall.position.z = -1.5
  wall.receiveShadow = true
  scene.add(wall)

  await breath()
  // Plates
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0d0d0f, metalness: 0, roughness: 0.58, envMapIntensity: 1.0 })
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 1, roughness: 0.34, envMapIntensity: 1.1 })
  const cache = new Map<number, { body: THREE.BufferGeometry; hub: THREE.BufferGeometry; ring: THREE.BufferGeometry; face: THREE.MeshStandardMaterial }>()
  const parts = (kg: number) => {
    let p = cache.get(kg)
    if (p) return p
    const { t, r } = PLATE[kg]
    const h = t / 2
    const k = r / 10.6
    const v = (a: number, b: number) => new THREE.Vector2(a * k, b)
    const body = new THREE.LatheGeometry([v(4.5, -0.64 * h), v(8.3, -0.64 * h), v(8.9, -h), v(10.2, -h), v(10.6, -h + 0.3), v(10.6, h - 0.3), v(10.2, h), v(8.9, h), v(8.3, 0.64 * h), v(4.5, 0.64 * h)], 64)
    body.rotateZ(-Math.PI / 2)
    const hub = new THREE.LatheGeometry([new THREE.Vector2(1.26, -0.7 * h), v(4.5, -0.7 * h), v(4.5, 0.7 * h), new THREE.Vector2(1.26, 0.7 * h), new THREE.Vector2(1.26, -0.7 * h)], 40)
    hub.rotateZ(-Math.PI / 2)
    const ring = new THREE.RingGeometry(4.9 * k, 8.3 * k, 72)
    const face = new THREE.MeshStandardMaterial({ map: faceTexture(kg, opts.family), transparent: true, roughness: 0.75, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 })
    p = { body, hub, ring, face }
    cache.set(kg, p)
    return p
  }
  const makePlate = (kg: number) => {
    const { body, hub, ring, face } = parts(kg)
    const g = new THREE.Group()
    const b = new THREE.Mesh(body, rubber)
    const hb = new THREE.Mesh(hub, hubMat)
    b.castShadow = hb.castShadow = true
    const h = PLATE[kg].t / 2
    const f1 = new THREE.Mesh(ring, face)
    f1.rotation.y = Math.PI / 2
    f1.position.x = 0.64 * h + 0.02
    const f2 = new THREE.Mesh(ring, face)
    f2.rotation.y = -Math.PI / 2
    f2.position.x = -0.64 * h - 0.02
    g.add(b, hb, f1, f2)
    scene.add(g)
    return g
  }
  const meshes = new Map<object, { L: THREE.Group; R: THREE.Group }>()

  // Chalk: slow motes in the air all the time, and a puff wherever something lands. Matt white, never glowing.
  const N_AIR = 110
  const N_PUFF = 220
  const N = N_AIR + N_PUFF
  const pos = new Float32Array(N * 3)
  const col = new Float32Array(N * 4)
  const vel = new Float32Array(N * 3)
  const life = new Float32Array(N * 2)
  let H = 60
  let seeded = false
  let K = { k: 1, kt: 1, kb: 1 }
  const seedAir = (i: number, anywhere: boolean) => {
    pos[i * 3] = (Math.random() - 0.5) * 112
    pos[i * 3 + 1] = anywhere ? -Math.random() * H : -H - 2
    pos[i * 3 + 2] = -4 + Math.random() * 26
    vel[i * 3] = Math.random() * 6.28
    vel[i * 3 + 1] = 0.9 + Math.random() * 2.4
    col[i * 4 + 3] = 0.1 + Math.random() * 0.42
  }
  for (let i = 0; i < N; i++) {
    col[i * 4] = 0.953
    col[i * 4 + 1] = 0.945
    col[i * 4 + 2] = 0.918
    col[i * 4 + 3] = 0
    if (i < N_AIR) seedAir(i, true)
    else pos[i * 3 + 1] = 9999
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  dustGeo.setAttribute('color', new THREE.BufferAttribute(col, 4))
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 7, map: dot(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: false }))
  dust.frustumCulled = false
  scene.add(dust)
  let next = N_AIR
  let time = 0

  // Build the plates that are on the bar at the start, then let the GPU compile every shader in the background
  // before anything is drawn: the first frame then costs no more than any other.
  const warm: THREE.Group[] = []
  for (const kg of opts.warm) {
    await breath()
    const g = makePlate(kg)
    g.position.set(40, -30, 0)
    warm.push(g)
  }
  cam.position.set(0, -30, DIST)
  cam.projectionMatrix.makePerspective(-5, 5, 3, -3, 8, 500)
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  cam.updateMatrixWorld(true)
  await breath()
  try {
    await renderer.compileAsync(scene, cam)
  } catch {
    /* drawn without the head start */
  }
  for (const g of warm) scene.remove(g)
  await breath()

  return {
    setGeom(g, w, h) {
      H = g.H
      K = { k: g.k, kt: g.kt, kb: g.kb }
      if (!seeded) {
        seeded = true
        for (let i = 0; i < N_AIR; i++) seedAir(i, true)
      }
      renderer.setSize(w, h, false)
      const yCam = -(g.floor - 0.74 * g.cap)
      const n = 8
      cam.projectionMatrix.makePerspective((-50 * n) / DIST, (50 * n) / DIST, ((0 - yCam) * n) / DIST, ((-g.H - yCam) * n) / DIST, n, 500)
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
      cam.position.set(0, yCam, DIST)
      cam.updateMatrixWorld(true)
    },
    render(ycStage, D, T, plates, dt) {
      const yc = -ycStage
      const bendAt = (x: number) => {
        const u = x / 50
        return yc - (D * u * u + T * u)
      }
      const arr = bp.array as Float32Array
      for (let i = 0; i < bp.count; i++) {
        const u = base[i * 3] / 50
        arr[i * 3 + 1] = base[i * 3 + 1] * K.kb - (D * u * u + T * u)
        arr[i * 3 + 2] = base[i * 3 + 2] * K.kb
      }
      bp.needsUpdate = true
      bar.position.y = yc
      key.position.set(26, yc + 78, 96)
      key.target.position.set(0, yc - 4, 0)

      const seen = new Set<object>()
      for (const p of plates) {
        seen.add(p.key)
        let m = meshes.get(p.key)
        if (!m) {
          m = { L: makePlate(p.kg), R: makePlate(p.kg) }
          meshes.set(p.key, m)
        }
        for (const side of [-1, 1] as const) {
          const grp = side < 0 ? m.L : m.R
          const x = side * p.off
          grp.position.set(side * (p.off + (side < 0 ? p.slideL : p.slideR)), bendAt(x), 0)
          grp.rotation.z = Math.atan(-((2 * D * x) / 50 + T) / 50)
          grp.scale.set(K.kt, K.k, K.k)
        }
      }
      for (const [k, m] of meshes) {
        if (!seen.has(k)) {
          scene.remove(m.L, m.R)
          meshes.delete(k)
        }
      }

      time += dt
      for (let i = 0; i < N_AIR; i++) {
        pos[i * 3] += Math.sin(vel[i * 3] + time * 0.5) * 1.3 * dt
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt
        if (pos[i * 3 + 1] > 4) seedAir(i, false)
      }
      const drag = Math.exp(-2.4 * dt)
      for (let i = N_AIR; i < N; i++) {
        if (life[i * 2] <= 0) continue
        life[i * 2] -= dt
        vel[i * 3] *= drag
        vel[i * 3 + 1] = vel[i * 3 + 1] * drag - 3.2 * dt
        vel[i * 3 + 2] *= drag
        pos[i * 3] += vel[i * 3] * dt
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt
        pos[i * 3 + 2] += vel[i * 3 + 2] * dt
        const a = Math.max(0, life[i * 2] / life[i * 2 + 1])
        col[i * 4 + 3] = a * a * 0.75
        if (life[i * 2] <= 0) pos[i * 3 + 1] = 9999
      }
      dustGeo.attributes.position.needsUpdate = true
      dustGeo.attributes.color.needsUpdate = true
      renderer.render(scene, cam)
    },
    puff(x, y, n, power) {
      for (let k = 0; k < n; k++) {
        const i = next
        next = next + 1 >= N ? N_AIR : next + 1
        pos[i * 3] = x - 50 + (Math.random() - 0.5) * 3
        pos[i * 3 + 1] = -y + (Math.random() - 0.5) * 2
        pos[i * 3 + 2] = 1 + Math.random() * 8
        const a = Math.random() * Math.PI * 2
        const sp = (0.35 + Math.random()) * power
        vel[i * 3] = Math.cos(a) * sp * 15
        vel[i * 3 + 1] = Math.abs(Math.sin(a)) * sp * 13 + 2
        vel[i * 3 + 2] = (Math.random() - 0.3) * 9
        life[i * 2] = life[i * 2 + 1] = 0.9 + Math.random() * 1.3
      }
    },
    dispose() {
      renderer.dispose()
      barGeo.dispose()
      knurl.dispose()
      dustGeo.dispose()
    },
  }
}
