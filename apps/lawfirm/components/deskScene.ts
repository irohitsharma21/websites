// The still life on the poster: a bundle of case files tied with red tape and sealed, a brass seal,
// a fountain pen and one sheet of a brief, under window light that drifts. Everything is modelled here;
// nothing is downloaded. Transparent canvas, so the firm's name can sit behind the files.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  draw(el.getContext('2d')!)
  const t = new THREE.CanvasTexture(el)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// a tiny deterministic generator, so the picture is the same on every visit
function rng(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

type Opts = { low: boolean; family: string; onReady: () => void }
// The scene is built in short steps with a breath between them, so the page stays responsive while it starts.
const breath = () => new Promise<void>((r) => setTimeout(r, 24))

export function mountDesk(canvas: HTMLCanvasElement, opts: Opts) {
  let dead = false
  let dispose = () => {}
  void build(
    canvas,
    opts,
    () => dead,
    (d) => {
      dispose = d
      if (dead) d()
    },
  )
  return () => {
    dead = true
    dispose()
  }
}

async function build(canvas: HTMLCanvasElement, opts: Opts, isDead: () => boolean, onDispose: (d: () => void) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.98
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.low ? 1.25 : 1.75))

  await breath()
  if (isDead()) return renderer.dispose()
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.42

  await breath()
  const camera = new THREE.PerspectiveCamera(26, 1, 0.05, 20)
  const rig = new THREE.Group()
  scene.add(rig)
  const rand = rng(7)
  const cast = <T extends THREE.Object3D>(o: T) => {
    o.traverse((m) => {
      m.castShadow = true
      m.receiveShadow = true
    })
    return o
  }

  // ── textures
  const edgeTex = canvasTex(64, 128, (c) => {
    c.fillStyle = '#e8e0cf'
    c.fillRect(0, 0, 64, 128)
    for (let y = 0; y < 128; y += 2) {
      c.fillStyle = `rgba(120,104,78,${0.1 + rand() * 0.32})`
      c.fillRect(0, y, 64, 1)
    }
  })
  edgeTex.wrapS = edgeTex.wrapT = THREE.RepeatWrapping
  const coverTex = (base: string, label: boolean) =>
    canvasTex(1024, 720, (c) => {
      c.fillStyle = base
      c.fillRect(0, 0, 1024, 720)
      for (let i = 0; i < 1800; i++) {
        c.fillStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '60,40,20'},${rand() * 0.07})`
        c.fillRect(rand() * 1024, rand() * 720, 1 + rand() * 2.5, 1 + rand() * 2.5)
      }
      const g = c.createLinearGradient(0, 0, 1024, 0)
      g.addColorStop(0, 'rgba(0,0,0,.16)')
      g.addColorStop(0.05, 'rgba(0,0,0,0)')
      g.addColorStop(0.97, 'rgba(0,0,0,0)')
      g.addColorStop(1, 'rgba(0,0,0,.1)')
      c.fillStyle = g
      c.fillRect(0, 0, 1024, 720)
      if (!label) return
      // the typed label on the top brief
      c.fillStyle = '#f4efe4'
      c.fillRect(96, 84, 520, 208)
      c.strokeStyle = 'rgba(30,20,15,.75)'
      c.lineWidth = 3
      c.strokeRect(108, 96, 496, 184)
      c.fillStyle = '#1a1412'
      c.font = `400 40px ${opts.family}`
      c.fillText('Raizada Kidwai & Bhalla', 132, 158)
      c.font = `italic 400 30px ${opts.family}`
      c.fillStyle = '#5a1018'
      c.fillText('Brief for the hearing', 132, 206)
      c.fillStyle = 'rgba(30,20,15,.45)'
      c.fillRect(132, 236, 380, 2)
      c.fillRect(132, 256, 240, 2)
    })
  const sheetTex = canvasTex(640, 900, (c) => {
    c.fillStyle = '#f5f1e8'
    c.fillRect(0, 0, 640, 900)
    c.fillStyle = 'rgba(122,15,28,.5)'
    c.fillRect(84, 0, 2, 900)
    c.fillStyle = 'rgba(25,20,18,.62)'
    c.fillRect(170, 70, 300, 7)
    c.fillRect(220, 96, 200, 5)
    for (let y = 160, i = 0; y < 800; y += 26, i++) {
      if (i % 7 === 6) continue
      c.fillStyle = 'rgba(25,20,18,.42)'
      c.fillRect(i % 7 === 0 ? 140 : 108, y, (i % 7 === 5 ? 180 : 430) + rand() * 60, 4)
    }
    c.strokeStyle = 'rgba(122,15,28,.6)'
    c.lineWidth = 5
    c.beginPath()
    c.arc(480, 760, 62, 0, Math.PI * 2)
    c.stroke()
    c.lineWidth = 2
    c.beginPath()
    c.arc(480, 760, 50, 0, Math.PI * 2)
    c.stroke()
  })
  const waxBump = canvasTex(
    256,
    256,
    (c) => {
      c.fillStyle = '#777'
      c.fillRect(0, 0, 256, 256)
      c.strokeStyle = '#d0d0d0'
      c.lineWidth = 9
      c.beginPath()
      c.arc(128, 128, 84, 0, Math.PI * 2)
      c.stroke()
      c.fillStyle = '#f2f2f2'
      c.font = `italic 400 150px ${opts.family}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText('&', 128, 136)
    },
    false,
  )
  const gobo = canvasTex(256, 256, (c) => {
    c.fillStyle = '#000'
    c.fillRect(0, 0, 256, 256)
    try {
      c.filter = 'blur(5px)'
    } catch {
      /* Safari: sharp panes */
    }
    c.fillStyle = '#fff'
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) c.fillRect(46 + k * 86, 24 + r * 72, 76, 62)
  })

  await breath()
  // ── the bundle of files
  const paperTop = new THREE.MeshStandardMaterial({ color: '#efe8d8', roughness: 0.92 })
  const edge = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 0.95 })
  const W = 0.345
  const D = 0.245
  const files: { t: number; c: string; ry: number; x: number; z: number }[] = [
    { t: 0.034, c: '#a87f4a', ry: 0.03, x: 0.004, z: 0.003 },
    { t: 0.026, c: '#6f859c', ry: -0.04, x: -0.005, z: -0.004 },
    { t: 0.042, c: '#b8935a', ry: 0.02, x: 0.003, z: 0.004 },
    { t: 0.022, c: '#7e977a', ry: -0.025, x: -0.003, z: 0 },
    { t: 0.03, c: '#c08e86', ry: 0.04, x: 0.005, z: -0.003 },
    { t: 0.028, c: '#bb9558', ry: -0.012, x: 0, z: 0 },
  ]
  const bundle = new THREE.Group()
  let y = 0
  files.forEach((f, i) => {
    const g = new THREE.Group()
    const top = i === files.length - 1
    const board = new THREE.MeshStandardMaterial({ color: f.c, roughness: 0.82 })
    const face = top ? new THREE.MeshStandardMaterial({ map: coverTex(f.c, true), roughness: 0.8 }) : board
    const lower = new THREE.Mesh(new THREE.BoxGeometry(W, 0.003, D), board)
    lower.position.y = 0.0015
    const pages = new THREE.Mesh(new THREE.BoxGeometry(W - 0.012, f.t, D - 0.012), [edge, edge, paperTop, paperTop, edge, edge])
    pages.position.set(-0.003, 0.003 + f.t / 2, 0)
    const upper = new THREE.Mesh(new THREE.BoxGeometry(W, 0.003, D), [board, board, face, board, board, board])
    upper.position.y = 0.003 + f.t + 0.0015
    g.add(lower, pages, upper)
    g.position.set(f.x, y, f.z)
    g.rotation.y = f.ry
    bundle.add(g)
    y += f.t + 0.006
  })
  const H = y

  // red tape, crossed over the bundle, and a wax seal where it crosses
  const tapeMat = new THREE.MeshStandardMaterial({ color: '#a31a27', roughness: 0.8 })
  const tape = new THREE.Group()
  const tw = 0.02
  const strip = (sx: number, sy: number, sz: number, px: number, py: number, pz: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), tapeMat)
    m.position.set(px, py, pz)
    tape.add(m)
  }
  strip(W + 0.015, 0.0016, tw, 0, H + 0.0008, 0.03)
  strip(0.0016, H, tw, W / 2 + 0.007, H / 2, 0.03)
  strip(0.0016, H, tw, -W / 2 - 0.007, H / 2, 0.03)
  strip(tw, 0.0016, D + 0.015, -0.045, H + 0.0012, 0)
  strip(tw, H, 0.0016, -0.045, H / 2, D / 2 + 0.007)
  strip(tw, H, 0.0016, -0.045, H / 2, -D / 2 - 0.007)
  bundle.add(tape)

  const waxGeo = new THREE.CylinderGeometry(0.03, 0.034, 0.009, 56, 1)
  const wp = waxGeo.attributes.position
  for (let i = 0; i < wp.count; i++) {
    const x = wp.getX(i)
    const z = wp.getZ(i)
    const r = Math.hypot(x, z)
    if (r > 0.02) {
      const a = Math.atan2(z, x)
      const k = 1 + 0.1 * Math.sin(3 * a + 1) + 0.06 * Math.sin(7 * a + 0.4)
      wp.setX(i, x * k)
      wp.setZ(i, z * k)
    }
  }
  waxGeo.computeVertexNormals()
  const waxSide = new THREE.MeshPhysicalMaterial({ color: '#8a0f1e', roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25 })
  const waxTop = waxSide.clone()
  waxTop.bumpMap = waxBump
  waxTop.bumpScale = 3
  const wax = new THREE.Mesh(waxGeo, [waxSide, waxTop, waxSide])
  wax.position.set(-0.045, H + 0.006, 0.03)
  wax.rotation.y = 0.5
  bundle.add(wax)
  bundle.position.set(-0.02, 0, -0.03)
  bundle.rotation.y = 0.32
  rig.add(cast(bundle))

  await breath()
  // ── the brass seal with its ebony handle
  const brass = new THREE.MeshStandardMaterial({ color: '#c79a3e', metalness: 1, roughness: 0.24 })
  const ebony = new THREE.MeshPhysicalMaterial({ color: '#1d100b', roughness: 0.38, clearcoat: 0.5 })
  const lathe = (pts: [number, number][], mat: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 72), mat)
  const seal = new THREE.Group()
  seal.add(
    lathe(
      [
        [0, 0],
        [0.034, 0],
        [0.0365, 0.003],
        [0.0365, 0.012],
        [0.033, 0.0155],
        [0.02, 0.019],
        [0.0135, 0.026],
        [0.012, 0.036],
        [0.0145, 0.04],
        [0.0145, 0.044],
        [0, 0.044],
      ],
      brass,
    ),
    lathe(
      [
        [0, 0.044],
        [0.0125, 0.044],
        [0.0115, 0.056],
        [0.015, 0.07],
        [0.0215, 0.086],
        [0.024, 0.1],
        [0.021, 0.113],
        [0.013, 0.122],
        [0, 0.125],
      ],
      ebony,
    ),
  )
  seal.scale.setScalar(1.55)
  seal.position.set(0.27, 0, 0.13)
  rig.add(cast(seal))

  // ── one sheet of the brief, and the pen lying across it
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.9 }))
  sheet.rotation.x = -Math.PI / 2
  sheet.rotation.z = 0.42
  sheet.position.set(-0.19, 0.0008, 0.2)
  sheet.receiveShadow = true
  rig.add(sheet)

  const lacquer = new THREE.MeshPhysicalMaterial({ color: '#0c0c0e', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 })
  const gold = new THREE.MeshStandardMaterial({ color: '#d9b25a', metalness: 1, roughness: 0.2 })
  const pen = new THREE.Group()
  const along = (m: THREE.Mesh, x: number) => {
    m.rotation.z = Math.PI / 2
    m.position.x = x
    pen.add(m)
    return m
  }
  along(new THREE.Mesh(new THREE.CylinderGeometry(0.0066, 0.006, 0.07, 40), lacquer), 0)
  along(new THREE.Mesh(new THREE.CylinderGeometry(0.0076, 0.0072, 0.056, 40), lacquer), 0.06)
  along(new THREE.Mesh(new THREE.SphereGeometry(0.0074, 24, 16), lacquer), 0.088)
  along(new THREE.Mesh(new THREE.CylinderGeometry(0.0079, 0.0079, 0.004, 40), gold), 0.034)
  along(new THREE.Mesh(new THREE.CylinderGeometry(0.0054, 0.0048, 0.02, 32), lacquer), -0.045)
  along(new THREE.Mesh(new THREE.CylinderGeometry(0.0062, 0.0062, 0.003, 32), gold), -0.0355)
  const nib = along(new THREE.Mesh(new THREE.ConeGeometry(0.0046, 0.024, 24), gold), -0.067)
  nib.rotation.z = Math.PI / 2
  nib.scale.set(1, 1, 0.32)
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.0014, 0.0032), gold)
  clip.position.set(0.058, 0.0084, 0)
  pen.add(clip)
  pen.scale.setScalar(1.5)
  pen.position.set(-0.13, 0.0125, 0.215)
  pen.rotation.y = -0.5
  rig.add(cast(pen))

  // ── the desk only shows as shadow, so the page colour is the desk
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.5 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  await breath()
  // ── window light
  const key = new THREE.SpotLight('#ffe1b4', 27, 0, 0.36, 0.55, 2)
  key.position.set(-1.25, 1.55, 0.95)
  key.castShadow = true
  key.shadow.mapSize.setScalar(opts.low ? 768 : 1536)
  key.shadow.bias = -0.00025
  key.shadow.normalBias = 0.012
  key.shadow.radius = 5
  key.shadow.camera.near = 0.5
  key.shadow.camera.far = 5
  key.map = gobo
  scene.add(key, key.target)
  const fill = new THREE.DirectionalLight('#a9b8ff', 0.35)
  fill.position.set(1.4, 0.8, 0.6)
  scene.add(fill)
  const rim = new THREE.DirectionalLight('#ffd3a0', 0.7)
  rim.position.set(0.4, 0.9, -1.6)
  scene.add(rim)

  const centre = new THREE.Vector3(0.02, 0.075, 0.05)
  const dir = new THREE.Vector3(0.36, 0.62, 1).normalize()
  let dist = 2
  const fit = () => {
    const el = canvas.parentElement!
    const w = Math.max(1, el.clientWidth)
    const h = Math.max(1, el.clientHeight)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const v = (camera.fov * Math.PI) / 180
    const hf = 2 * Math.atan(Math.tan(v / 2) * camera.aspect)
    dist = 0.365 / Math.sin(Math.min(v, hf) / 2)
    camera.updateProjectionMatrix()
  }
  fit()
  const ro = new ResizeObserver(fit)
  ro.observe(canvas.parentElement!)

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  const onMove = (e: PointerEvent) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onMove, { passive: true })

  // shaders are compiled off the main thread where the browser allows it
  await breath()
  try {
    await renderer.compileAsync(scene, camera)
  } catch {
    /* older browsers compile on first render */
  }
  if (isDead()) return renderer.dispose()

  let running = true
  let visible = true
  let raf = 0
  let first = true
  // the scene watches its own frame rate: a slow device gets a calmer scene, a very slow one a still
  let frames = 0
  let last = 0
  let spent = 0
  let calm = false
  let frozen = false
  const t0 = performance.now()
  const frame = (now: number) => {
    raf = 0
    if (last && now - last < 250) {
      frames++
      if (frames > 2) spent += now - last
      const n = frames - 2
      if (n === 8 || n === 30) {
        const avg = spent / n
        if (avg > (n === 8 ? 70 : 45)) frozen = true
        else if (avg > 30 && !calm) {
          calm = true
          renderer.setPixelRatio(1)
          fit()
        }
      }
    }
    last = now
    const t = (now - t0) / 1000
    pointer.x += (pointer.tx - pointer.x) * 0.05
    pointer.y += (pointer.ty - pointer.y) * 0.05
    rig.rotation.y = calm ? 0 : Math.sin(t * 0.22) * 0.07 + pointer.x * 0.16
    const lift = 0.62 - pointer.y * 0.07
    camera.position.copy(centre).addScaledVector(new THREE.Vector3(dir.x, lift, dir.z).normalize(), dist)
    camera.lookAt(centre)
    // the window light drifts, as it does across a desk in the afternoon
    if (!calm) {
      key.position.x = -1.25 + Math.sin(t * 0.17) * 0.42
      key.target.position.set(Math.sin(t * 0.17 + 0.6) * 0.2, 0, Math.cos(t * 0.13) * 0.1)
    } else if (renderer.shadowMap.autoUpdate) {
      renderer.shadowMap.autoUpdate = false
      renderer.shadowMap.needsUpdate = true
    }
    renderer.render(scene, camera)
    if (first) {
      first = false
      opts.onReady()
    }
    if (running && visible && !frozen) raf = requestAnimationFrame(frame)
  }
  const kick = () => {
    last = 0
    if (!raf && running && visible && !frozen) raf = requestAnimationFrame(frame)
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    kick()
  })
  io.observe(canvas)
  const onVis = () => {
    running = !document.hidden
    kick()
  }
  document.addEventListener('visibilitychange', onVis)
  kick()

  // used once, by hand, to photograph the poster that shows before the scene starts
  ;(window as unknown as { __deskPNG?: () => string }).__deskPNG = () => {
    rig.rotation.y = 0
    camera.position.copy(centre).addScaledVector(new THREE.Vector3(dir.x, 0.62, dir.z).normalize(), dist)
    camera.lookAt(centre)
    key.position.x = -1.25
    key.target.position.set(0.1, 0, 0.1)
    renderer.render(scene, camera)
    return canvas.toDataURL('image/png')
  }

  onDispose(() => {
    running = false
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('visibilitychange', onVis)
    pmrem.dispose()
    renderer.dispose()
  })
}
