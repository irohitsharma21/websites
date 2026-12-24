// The poster's subject: a cup of chai, a token slip and a stethoscope on the colour field.
// Real-time three.js with a transparent canvas, so the giant word sits behind the objects.
import {
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export interface StillLife {
  start(): void
  stop(): void
  pointer(x: number, y: number): void
  resize(): void
  snapshot(): string
  dispose(): void
}

const v2 = (pts: [number, number][]) => pts.map(([x, y]) => new Vector2(x, y))

function tokenTexture(family: string, familyHi: string) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 704
  const g = c.getContext('2d')!
  g.fillStyle = '#FFF4D2'
  g.fillRect(0, 0, 512, 704)
  // perforated top edge
  g.fillStyle = '#E9D9A6'
  for (let x = 22; x < 512; x += 44) {
    g.beginPath()
    g.arc(x, 0, 12, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#0B2440'
  g.textAlign = 'center'
  g.font = `700 50px ${family}`
  g.fillText('TOKEN', 256, 112)
  g.font = `700 46px ${familyHi}`
  g.fillText('टोकन', 256, 176)
  g.font = `800 330px ${family}`
  g.fillText('14', 256, 478)
  g.strokeStyle = '#0B2440'
  g.lineWidth = 5
  g.setLineDash([16, 14])
  g.beginPath()
  g.moveTo(48, 540)
  g.lineTo(464, 540)
  g.stroke()
  g.setLineDash([])
  g.fillStyle = '#F85F3E'
  g.beginPath()
  g.arc(140, 618, 22, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#0B2440'
  g.font = `800 44px ${family}`
  g.textAlign = 'left'
  g.fillText('Tasalli Clinic', 178, 634)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

function puffTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 2, 64, 64, 62)
  r.addColorStop(0, 'rgba(255,255,255,0.95)')
  r.addColorStop(0.45, 'rgba(255,255,255,0.4)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return new CanvasTexture(c)
}

export function createStillLife(canvas: HTMLCanvasElement, opts: { phone: boolean; still: boolean }): StillLife {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.phone ? 1.5 : 2))

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environment = env
  scene.environmentIntensity = 0.85

  const camera = new PerspectiveCamera(27, 1, 0.1, 40)
  const look = new Vector3(0.05, 0.62, 0)

  const root = new Group()
  scene.add(root)

  const ceramic = new MeshPhysicalMaterial({ color: 0xfffaf1, roughness: 0.3, clearcoat: 0.75, clearcoatRoughness: 0.16 })
  const metal = new MeshStandardMaterial({ color: 0xe4eaf0, metalness: 1, roughness: 0.2 })
  const rubber = new MeshStandardMaterial({ color: 0x12355b, roughness: 0.42 })

  // saucer
  const saucer = new Mesh(new LatheGeometry(v2([[0, 0], [0.4, 0], [0.78, 0.07], [0.83, 0.095], [0.8, 0.11], [0.44, 0.045], [0, 0.04]]), 72), ceramic)
  // cup
  const cup = new Group()
  cup.position.y = 0.04
  const body = new Mesh(
    new LatheGeometry(
      v2([[0, 0], [0.31, 0], [0.36, 0.03], [0.47, 0.42], [0.545, 0.78], [0.56, 0.815], [0.545, 0.825], [0.515, 0.78], [0.44, 0.42], [0.33, 0.09], [0, 0.07]]),
      72,
    ),
    ceramic,
  )
  const handle = new Mesh(new TorusGeometry(0.2, 0.045, 18, 48, Math.PI * 1.16), ceramic)
  handle.rotation.z = -(Math.PI * 1.16) / 2
  handle.position.set(0.52, 0.45, 0)
  const band = new Mesh(new CylinderGeometry(0.548, 0.536, 0.05, 72, 1, true), new MeshStandardMaterial({ color: 0x12355b, roughness: 0.35 }))
  band.position.y = 0.7
  const chai = new Mesh(new CircleGeometry(0.525, 56), new MeshPhysicalMaterial({ color: 0xbf7f47, roughness: 0.22, clearcoat: 0.5 }))
  chai.rotation.x = -Math.PI / 2
  chai.position.y = 0.745
  cup.add(body, handle, band, chai)
  cup.rotation.y = 0.55

  // steam
  const puff = puffTexture()
  const steam: Sprite[] = []
  for (let i = 0; i < 6; i++) {
    const s = new Sprite(new SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 }))
    steam.push(s)
    root.add(s)
  }

  // token slip standing in front of the saucer, its top edge resting near the rim: it must clear both
  const css = getComputedStyle(document.documentElement)
  const family = css.getPropertyValue('--font-latin').trim() || 'sans-serif'
  const familyHi = css.getPropertyValue('--font-deva').trim() || 'sans-serif'
  const paper = new MeshStandardMaterial({ map: tokenTexture(family, familyHi), roughness: 0.9, side: DoubleSide })
  const slip = new Mesh(new PlaneGeometry(0.66, 0.91), paper)
  slip.rotation.order = 'YXZ'
  slip.rotation.set(-0.33, 0, -0.05)
  slip.position.set(-0.54, 0.46, 0.74)

  // stethoscope
  const curve = new CatmullRomCurve3(
    [
      [0.86, 0.075, 0.8],
      [0.5, 0.05, 1.02],
      [-0.1, 0.05, 1.16],
      [-0.8, 0.05, 1.08],
      [-1.2, 0.05, 0.5],
      [-1.22, 0.05, -0.25],
      [-0.8, 0.05, -0.82],
      [-0.15, 0.05, -0.95],
      [0.25, 0.05, -0.55],
    ].map(([x, y, z]) => new Vector3(x, y, z)),
  )
  const tube = new Mesh(new TubeGeometry(curve, 140, 0.042, 14), rubber)
  const chest = new Group()
  const disc = new Mesh(new CylinderGeometry(0.21, 0.2, 0.085, 56), metal)
  const diaphragm = new Mesh(new CylinderGeometry(0.17, 0.17, 0.09, 56), new MeshStandardMaterial({ color: 0xfdfdfb, roughness: 0.45 }))
  diaphragm.position.y = 0.004
  const stem = new Mesh(new CylinderGeometry(0.05, 0.05, 0.2, 20), metal)
  stem.rotation.z = Math.PI / 2
  stem.rotation.y = 0.5
  stem.position.set(-0.2, 0.02, -0.06)
  chest.add(disc, diaphragm, stem)
  chest.position.set(1.04, 0.045, 0.84)

  root.add(saucer, cup, slip, tube, chest)
  root.traverse((o) => {
    if ((o as Mesh).isMesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  chai.castShadow = false

  const ground = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ color: 0x6a1808, opacity: 0.32 }))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  const key = new DirectionalLight(0xfff0dc, 2.6)
  key.position.set(-2.8, 4.6, 2.6)
  key.castShadow = true
  key.shadow.mapSize.set(opts.phone ? 1024 : 2048, opts.phone ? 1024 : 2048)
  key.shadow.radius = 7
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  const sc = key.shadow.camera
  sc.left = sc.bottom = -2.6
  sc.right = sc.top = 2.6
  sc.near = 0.5
  sc.far = 14
  scene.add(key, new HemisphereLight(0xffffff, 0xff8a66, 0.7))

  // the type of the web page arrives a little after first paint: redraw the slip with the site's faces
  document.fonts
    ?.load(`800 100px ${family}`, '14')
    .then(() => document.fonts.load(`700 46px ${familyHi}`, 'टोकन'))
    .then(() => {
      paper.map?.dispose()
      paper.map = tokenTexture(family, familyHi)
      paper.needsUpdate = true
      if (!running) draw(STILL_AT)
    })
    .catch(() => {})

  const aim = new Vector2()
  const cur = new Vector2()
  let running = false
  let raf = 0
  // the clock starts at the moment the still picture shows, so the two line up when one fades into the other
  const STILL_AT = 4
  let clock = STILL_AT
  let t0 = 0

  function draw(t: number) {
    cur.lerp(aim, 0.06)
    root.rotation.y = -0.2 + cur.x * 0.3 + Math.sin(t * 0.32) * 0.06
    root.rotation.x = cur.y * 0.05
    key.position.x = -2.8 + Math.sin(t * 0.22) * 1.5
    key.position.z = 2.6 + Math.cos(t * 0.22) * 0.8
    for (let i = 0; i < steam.length; i++) {
      const p = (t * 0.15 + i / steam.length) % 1
      const s = steam[i]
      s.position.set(0.02 + Math.sin(p * 5 + i * 2.1) * 0.1 * (0.4 + p), 0.86 + p * 1.2, 0.02 + Math.cos(p * 4 + i) * 0.05)
      const size = 0.22 + p * 0.5
      s.scale.set(size, size * 1.25, 1)
      s.material.opacity = Math.sin(p * Math.PI) * 0.38
    }
    renderer.render(scene, camera)
  }
  // A device that cannot keep up (no GPU, very old phone) gets one drawn frame instead of a stutter.
  let frames = 0
  let spent = 0
  let last = 0
  function loop(now: number) {
    if (last && frames < 50) {
      frames++
      if (frames > 10) spent += now - last
      if (frames === 50 && spent / 40 > 42) {
        running = false
        draw(STILL_AT)
        return
      }
    }
    last = now
    clock = (now - t0) / 1000
    draw(clock)
    if (running) raf = requestAnimationFrame(loop)
  }
  function resize() {
    const w = canvas.clientWidth || 300
    const h = canvas.clientHeight || 300
    renderer.setSize(w, h, false)
    const aspect = w / h
    camera.aspect = aspect
    const d = 6 * Math.max(1, 1.08 / aspect)
    camera.position.set(0, d * 0.44, d * 0.9)
    camera.lookAt(look)
    camera.updateProjectionMatrix()
    if (!running) draw(clock)
  }
  resize()

  return {
    start() {
      if (running || opts.still) return
      running = true
      last = 0
      t0 = performance.now() - clock * 1000
      raf = requestAnimationFrame(loop)
    },
    stop() {
      running = false
      cancelAnimationFrame(raf)
    },
    pointer(x, y) {
      aim.set(x, y)
    },
    resize,
    snapshot() {
      aim.set(0, 0)
      cur.set(0, 0)
      draw(STILL_AT)
      return canvas.toDataURL('image/png')
    },
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      scene.traverse((o) => {
        const m = o as Mesh
        m.geometry?.dispose?.()
        const mat = m.material as MeshStandardMaterial | undefined
        mat?.map?.dispose?.()
        mat?.dispose?.()
      })
      env.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
