// The moving picture of "Made for shops": one scooter on a road that never ends, reloaded for every trade.
import * as THREE from 'three'
import { light, makeLoad, makeScooter, type TradeId } from './toys'

export interface Ride {
  show(id: TradeId): void
  dispose(): void
}

const outBounce = (t: number) => {
  const n = 7.5625
  const d = 2.75
  if (t < 1 / d) return n * t * t
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375
  return n * (t -= 2.625 / d) * t + 0.984375
}

// Built in short pieces with the browser given its turn between them, so that scrolling never waits for it.
const tick = () => new Promise<void>((r) => setTimeout(r, 0))
const ALL: TradeId[] = ['dairy', 'water', 'gas', 'kirana', 'pharmacy', 'laundry']

export async function createRide(canvas: HTMLCanvasElement, holder: HTMLElement, first: TradeId, still: boolean): Promise<Ride> {
  const phone = window.innerWidth < 760
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.75))
  renderer.debug.checkShaderErrors = false // reading the logs back stalls the page until every shader is linked
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 0.95
  await tick()
  const scene = new THREE.Scene()
  const unlight = light(scene, renderer, phone ? 1024 : 2048)
  await tick()
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 200)

  // the road: a dark deck with a kerb at its far edge and a dashed line that slides past
  const deck = new THREE.Mesh(new THREE.BoxGeometry(160, 0.4, 60), new THREE.MeshStandardMaterial({ color: 0x10151d, roughness: 0.95, envMapIntensity: 0.25 }))
  deck.position.set(0, -0.2, 28.1)
  deck.receiveShadow = true
  scene.add(deck)
  const kerbs = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.2, 0.34), new THREE.MeshStandardMaterial({ roughness: 0.8 }), 60)
  const dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 0.02, 0.17), new THREE.MeshStandardMaterial({ color: 0xb6f000, roughness: 0.7 }), 30)
  const m4 = new THREE.Matrix4()
  const c = new THREE.Color()
  for (let i = 0; i < 60; i++) kerbs.setMatrixAt(i, m4.makeTranslation((i - 30) * 1.5, 0.08, -1.95)), kerbs.setColorAt(i, c.set(i % 2 ? 0xf4f6f9 : 0x10151d))
  for (let i = 0; i < 30; i++) dashes.setMatrixAt(i, m4.makeTranslation((i - 15) * 3.6, 0.01, 2.0))
  kerbs.receiveShadow = true
  scene.add(kerbs, dashes)

  await tick()
  const sc = makeScooter()
  scene.add(sc.g)
  await tick()
  const made = new Map<TradeId, THREE.Group>()
  const load = (id: TradeId) => {
    let g = made.get(id)
    if (!g) {
      g = makeLoad(id)
      made.set(id, g)
      sc.rack.add(g)
    }
    return g
  }
  let now: TradeId = first
  let old: TradeId | null = null
  let since = 10
  let dip = 0
  let vdip = 0
  let landed = true
  let kick = 0
  load(first)
  // every load is ready before the ride starts, so changing trade never drops a frame
  if (!still)
    for (const id of ALL) {
      await tick()
      load(id)
    }

  let yaw = 0
  let aim = 0
  const onMove = (e: PointerEvent) => (aim = (e.clientX / window.innerWidth - 0.5) * 0.5)
  if (!still && window.matchMedia('(hover: hover)').matches) window.addEventListener('pointermove', onMove, { passive: true })

  const measure = () => {
    const w = holder.clientWidth
    const h = holder.clientHeight
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    // fit the scooter by width on a tall picture, by height on a wide one
    const tall = cam.aspect < 0.95
    const dist = Math.max((tall ? 12.6 : 15.4) / Math.min(1.5, cam.aspect * 0.94), 13.2)
    cam.position.set(Math.sin(0.42) * dist, 2.7 + dist * 0.1, Math.cos(0.42) * dist)
    cam.lookAt(-0.34, tall ? 1.5 + dist * 0.078 : 2.06, 0)
    cam.updateProjectionMatrix()
    if (still) draw()
  }
  const draw = () => {
    made.forEach((g, id) => {
      g.visible = id === now || id === old
      if (id === now) {
        const t = still ? 1 : Math.min(1, Math.max(0, (since - 0.16) / 0.62))
        g.position.set(0, (1 - outBounce(t)) * 4.6, 0)
        g.rotation.z = (1 - t) * 0.35
        g.scale.setScalar(t <= 0 ? 0.0001 : 1)
      } else if (id === old) {
        const t = Math.min(1, since / 0.42)
        g.position.set(-t * 4.2, 2.3 * Math.sin(t * 2.4), 0)
        g.rotation.z = t * 2.2
        g.scale.setScalar(1 - t * 0.55)
      }
    })
    renderer.render(scene, cam)
  }

  let raf = 0
  let on = false
  let last = 0
  let roll = 0
  const frame = (ts: number) => {
    raf = on ? requestAnimationFrame(frame) : 0
    const dt = Math.min(0.04, (ts - last) / 1000)
    last = ts
    since += dt
    if (old && since > 0.42) old = null
    if (!landed && since > 0.16 + 0.62 * 0.364) {
      landed = true
      vdip = -2.1
      kick = 1
    }
    kick = Math.max(0, kick - dt * 1.2)
    vdip += (-150 * dip - 11 * vdip) * dt
    dip += vdip * dt
    roll += dt * (5.4 + kick * 4)
    sc.wheels.forEach((w) => (w.rotation.z = -roll / 0.52))
    sc.body.position.y = dip * 0.62 + Math.sin(ts * 0.013) * 0.008
    sc.body.rotation.z = -dip * 0.16 + Math.sin(ts * 0.0021) * 0.008 + kick * 0.03
    yaw += (aim - yaw) * Math.min(1, dt * 4)
    sc.g.rotation.y = yaw
    dashes.position.x = -(roll % 3.6)
    kerbs.position.x = -(roll % 3)
    draw()
  }
  const wake = (v: boolean) => {
    on = v && !document.hidden
    if (on && !raf && !still) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }
  measure()
  await tick()
  try {
    await renderer.compileAsync(scene, cam)
  } catch {
    // no parallel compile: the first frame compiles them instead
  }
  await tick()
  draw()
  let inView = false
  const io = new IntersectionObserver(([e]) => wake((inView = e.isIntersecting)))
  io.observe(holder)
  const onVis = () => wake(inView)
  document.addEventListener('visibilitychange', onVis)
  const ro = new ResizeObserver(measure)
  ro.observe(holder)

  return {
    show(id) {
      if (id === now) return
      old = now
      now = id
      load(id)
      since = still ? 10 : 0
      landed = still
      if (still) {
        old = null
        draw()
      }
    },
    dispose() {
      on = false
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVis)
      unlight()
      renderer.dispose()
    },
  }
}
