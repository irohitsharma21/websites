// The tower in real time: every pane of glass belongs to a real home in content/homes.ts, and only homes on sale are lit.
import * as THREE from 'three'
import geometry from '@/content/geometry.json'
import { homes } from '@/content/homes'

export const BANDS = geometry.bands
const status = new Map(homes.map((h) => [h.id, h.status]))
const F = geometry.floorToFloor
const BASE = geometry.levels.residentialBase
const GAP = 11
const ease = (t: number) => t * t * (3 - 2 * t)
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

export function mountTower(canvas: HTMLCanvasElement, progress: () => number, still: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(20, 1, 1, 2000)
  scene.add(new THREE.HemisphereLight(0x8fb0e6, 0x2a2230, 1.5))
  const west = new THREE.DirectionalLight(0xffa868, 2.6)
  west.position.set(-80, 40, -10)
  const south = new THREE.DirectionalLight(0x6f94d8, 1.3)
  south.position.set(30, 90, 80)
  scene.add(west, south)
  const slabM = new THREE.MeshStandardMaterial({ color: 0xd9d6d0, roughness: 0.55 })
  const coreM = new THREE.MeshStandardMaterial({ color: 0x5b6a80, roughness: 0.8 })
  const bronze = new THREE.MeshStandardMaterial({ color: 0x9a6a3e, roughness: 0.4, metalness: 0.5 })
  const dark = new THREE.MeshStandardMaterial({ color: 0x14243c, roughness: 0.2, metalness: 0.6 })
  const box = new THREE.BoxGeometry(1, 1, 1)
  const root = new THREE.Group()
  scene.add(root)
  const m4 = new THREE.Matrix4()
  const put = (g: THREE.Object3D, mat: THREE.Material, list: number[][], colors?: THREE.Color[]) => {
    const im = new THREE.InstancedMesh(box, mat, list.length)
    list.forEach(([x, y, z, w, h, d], i) => {
      im.setMatrixAt(i, m4.makeScale(w, h, d).setPosition(x, y, z))
      if (colors) im.setColorAt(i, colors[i])
    })
    im.frustumCulled = false
    g.add(im)
    return im
  }
  type Lamp = { i: number; at: number; c: THREE.Color }
  const wins: { im: THREE.InstancedMesh; on: Lamp[] }[] = []
  const groups = BANDS.map((b) => {
    const g = new THREE.Group()
    root.add(g)
    if (b.id === 'podium') {
      put(g, slabM, [[0, 5.6, 0, 56, 0.6, 38], [0, 10.2, 0, 56, 0.7, 38]])
      put(g, dark, [[0, 5, 0, 52, 10, 34]])
      const piers: number[][] = []
      for (let x = -25; x <= 25; x += 2.5) piers.push([x, 5, 17.4, 0.4, 10, 0.6])
      for (let z = -16; z <= 16; z += 2.5) piers.push([-26.4, 5, z, 0.6, 10, 0.4])
      put(g, bronze, piers)
      put(g, new THREE.MeshBasicMaterial({ color: 0xf7b968 }), [[0, 2.8, 17.05, 50, 4.4, 0.1], [-26.05, 2.8, 0, 0.1, 4.4, 32]])
      return g
    }
    const slabs: number[][] = []
    const fins: number[][] = []
    const panes: number[][] = []
    const on: Lamp[] = []
    for (let n = b.from; n <= b.to; n++) {
      const y = BASE + (n - 2) * F
      const tall = n === 33 ? 4.5 : F
      slabs.push([0, y - 0.18, 0, 40, 0.42, 25])
      const add = (x: number, z: number, w: number, d: number, unit: string, k: number) => {
        const st = n === 33 ? 'sold' : status.get(n >= 31 ? `${n}01` : `${n}${unit}`)
        const r = rnd(n * 31 + k * 7)
        if (st === 'available' && r > 0.1)
          on.push({ i: panes.length, at: 150 + rnd(n * 3 + unit.charCodeAt(1)) * 900 + r * 250, c: new THREE.Color().setHSL(0.072 + r * 0.018, 0.96, 0.4 + rnd(k + n) * 0.2) })
        panes.push([x, y + tall / 2, z, w, tall - 0.5, d])
      }
      for (let k = 0; k < 14; k++) {
        const x = -17.6 + 2.51 * (k + 0.5)
        const loggia = (x > -14 && x < -8) || (x > 7 && x < 13)
        add(x, loggia ? 9.9 : 11.9, 2.3, 0.2, x < -5 ? '03' : '02', k)
        fins.push([x - 1.25, y + tall / 2, 12.2, 0.12, tall, 0.5])
      }
      for (let k = 0; k < 10; k++) add(-17.6, -11.9 + 2.38 * (k + 0.5), 0.2, 2.2, '03', 20 + k)
      fins.push([-19.8, y + 1, 0, 0.08, 0.1, 24.8])
    }
    put(g, slabM, slabs)
    put(g, bronze, fins)
    put(g, dark, [[0.2, BASE + ((b.from + b.to + 1) / 2 - 2) * F, -1, 34, (b.to - b.from + 1) * F - 0.3, 21]])
    const im = put(g, new THREE.MeshBasicMaterial({ color: 0xffffff }), panes, panes.map((_, i) => new THREE.Color(0x101f38).lerp(new THREE.Color(0x2b4263), rnd(i + b.from))))
    wins.push({ im, on })
    if (b.id === 'sky') {
      const blades: number[][] = []
      for (let x = -19.6; x <= 19.7; x += 1.4) blades.push([x, 119.5, 12.2, 0.16, 5, 0.6])
      for (let z = -12; z <= 12; z += 1.4) blades.push([-19.7, 119.5, z, 0.6, 5, 0.16])
      put(g, bronze, blades)
      put(g, slabM, [[0, 117.3, 0, 40, 0.5, 25], [0, 122, 12.2, 40, 0.4, 0.7], [-19.7, 122, 0, 0.7, 0.4, 25]])
    }
    return g
  })
  const core = put(root, coreM, [[0, 0.5, 0, 10, 1, 8]])
  const size = () => {
    const r = canvas.getBoundingClientRect()
    renderer.setSize(r.width, r.height, false)
    cam.aspect = r.width / r.height
    cam.updateProjectionMatrix()
    if (still) frame(0)
  }
  let mx = 0
  let sx = 0
  let raf = 0
  let visible = true
  let lit = false
  const move = (e: PointerEvent) => {
    mx = e.clientX / innerWidth - 0.5
  }
  const t0 = performance.now()
  const night = new THREE.Color(0x101f38)
  const c = new THREE.Color()
  function frame(now: number) {
    const open = ease(clamp((progress() - 0.12) / 0.6))
    const t = still ? 1e5 : now - t0
    if (!lit) {
      for (const w of wins) {
        for (const o of w.on) w.im.setColorAt(o.i, c.copy(night).lerp(o.c, clamp((t - o.at) / 220)))
        w.im.instanceColor!.needsUpdate = true
      }
      lit = t > 1700
    }
    groups.forEach((g, i) => {
      g.position.y = i * GAP * ease(clamp(open * 1.8 - (groups.length - 1 - i) * 0.16))
    })
    core.scale.y = 116 + groups[groups.length - 1].position.y
    sx += (mx - sx) * 0.06
    root.rotation.y = 0.72 + sx * 0.35 + (still ? 0 : Math.sin(now / 5200) * 0.03) + open * 0.18
    const narrow = cam.aspect < 0.8
    cam.position.set(0, 26 + open * 200, (narrow ? 455 : 330) + open * (narrow ? 260 : 270))
    cam.lookAt(narrow ? open * 26 : open * 34, (narrow ? 69 : 93) + open * (narrow ? 7 : -7), 0)
    renderer.render(scene, cam)
    if (!still && visible) raf = requestAnimationFrame(frame)
  }
  size()
  const ro = new ResizeObserver(size)
  ro.observe(canvas)
  if (!still) addEventListener('pointermove', move, { passive: true })
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    cancelAnimationFrame(raf)
    if (visible) raf = requestAnimationFrame(frame)
  })
  io.observe(canvas)
  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    removeEventListener('pointermove', move)
    renderer.dispose()
  }
}
