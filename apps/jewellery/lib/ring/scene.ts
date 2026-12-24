// The ring, in real time. Plain three.js (no React inside the frame loop).
import * as THREE from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { buildBrilliant } from './gem'
import { cutById, metalById, OVAL_STRETCH, sizeToDiameter, stoneWidth, type Design, type StoneId } from '../design'

export interface Pose {
  yaw: number
  pitch: number
  zoom: number
  /** 0 looks at the whole ring, 1 at the stone. */
  focus: number
  /** How much of the visitor's own turning is kept (0 pins the ring to this pose). */
  free: number
  drift: number
  /** Field of view in degrees (24 by default; wide when the camera is inside the stone). */
  fov?: number
  /** Where the ring sits in the frame, in half-frames from the centre (x to the right, y up). */
  sx?: number
  sy?: number
}
export const POSE_HERO: Pose = { yaw: -0.55, pitch: 0.62, zoom: 1.08, focus: 0.1, free: 1, drift: 1 }

export interface RingApi {
  setDesign(d: Design): void
  /** The lettering for the inside of the band, drawn by the page (a canvas, or a bitmap sent to the worker). */
  setEngraving(src: HTMLCanvasElement | ImageBitmap): void
  setPose(p: Pose, immediate?: boolean): void
  setSize(w: number, h: number): void
  dragStart(): void
  dragBy(rad: number): void
  dragEnd(): void
  kick(rad: number): void
  start(): void
  stop(): void
  renderNow(): void
  dispose(): void
}

export interface RingOptions {
  quality: 'mid' | 'high'
  envUrl: string
  dpr: number
  /** No drift and no springs: the capture script sets exact poses. */
  capture?: boolean
  still?: boolean
  onFirstFrame?: () => void
}

const OPTICS: Record<StoneId, { ior: number; disp: number; absorb: [number, number, number]; gain: number; below: number }> = {
  diamond: { ior: 2.417, disp: 0.034, absorb: [0.03, 0.02, 0.0], gain: 1.0, below: 0.22 },
  ruby: { ior: 1.77, disp: 0.012, absorb: [0.12, 3.4, 2.6], gain: 1.9, below: 0.3 },
  emerald: { ior: 1.58, disp: 0.008, absorb: [3.2, 0.25, 2.0], gain: 1.9, below: 0.3 },
  sapphire: { ior: 1.77, disp: 0.012, absorb: [3.4, 2.1, 0.14], gain: 2.1, below: 0.3 },
}

const GEM_VERT = /* glsl */ `
varying vec3 vPos;
varying vec3 vNor;
void main() {
  vPos = position;
  vNor = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const GEM_FRAG = /* glsl */ `
precision highp float;
#define MAXP 80
uniform vec4 uPlanes[MAXP];
uniform int uCount;
uniform vec3 uCam;
uniform mat3 uToWorld;
uniform sampler2D uEnv;
uniform float uIor;
uniform float uDisp;
uniform vec3 uAbsorb;
uniform float uGain;
uniform float uBelow;
uniform vec3 uMetal;
uniform vec3 uEye;
uniform float uHead;
varying vec3 vPos;
varying vec3 vNor;

vec3 env(vec3 dl) {
  vec3 d = normalize(uToWorld * dl);
  vec2 uv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5);
  vec3 c = min(texture2D(uEnv, uv).rgb, vec3(40.0));
  // six small, hard studio pins: what makes facets flash as the ring turns
  float m = max(max(dot(d, vec3(0.42, 0.72, 0.55)), dot(d, vec3(-0.55, 0.66, 0.51))), max(dot(d, vec3(0.08, 0.96, -0.27)), dot(d, vec3(-0.27, 0.45, 0.85))));
  m = max(m, max(dot(d, vec3(0.82, 0.48, -0.31)), dot(d, vec3(-0.78, 0.52, -0.35))));
  c += vec3(26.0) * pow(max(m, 0.0), 1700.0);
  c += vec3(1.15, 1.12, 1.05) * smoothstep(0.82, 0.96, d.y);
  c += vec3(2.2) * smoothstep(0.93, 0.98, dot(d, normalize(vec3(-0.78, 0.2, 0.52))));
  // the viewer's own head blocks light from straight ahead: this is what draws the dark arrows of a brilliant
  float head = smoothstep(0.93, 0.985, dot(d, uEye));
  c *= 1.0 - 0.9 * head * uHead;
  // looking down through the pavilion you see the setting, not the room
  float down = smoothstep(0.15, -0.55, dl.y);
  c = mix(c, uMetal * uBelow * (0.35 + 0.65 * c), down * (0.12 + 0.88 * uHead));
  return c;
}

void main() {
  vec3 n = normalize(vNor);
  vec3 rd = normalize(vPos - uCam);
  float f0 = pow((uIor - 1.0) / (uIor + 1.0), 2.0);
  vec3 col = vec3(0.0);
  vec3 dir = rd;
  vec3 pos = uCam;
  vec3 att = vec3(1.0);
  if (gl_FrontFacing) {
    // from outside: mirror the room on the facet, then step into the stone
    float cosi = clamp(-dot(rd, n), 0.0, 1.0);
    float fr = f0 + (1.0 - f0) * pow(1.0 - cosi, 5.0);
    col = fr * env(reflect(rd, n));
    dir = refract(rd, n, 1.0 / uIor);
    pos = vPos;
    att = vec3(1.0 - fr);
  }
  for (int b = 0; b < BOUNCES; b++) {
    if (max(att.r, max(att.g, att.b)) < 0.03) break;
    float tmin = 1.0e9;
    vec3 hn = vec3(0.0, 1.0, 0.0);
    for (int i = 0; i < MAXP; i++) {
      if (i >= uCount) break;
      vec4 pl = uPlanes[i];
      float dn = dot(dir, pl.xyz);
      if (dn > 1.0e-4) {
        float t = (pl.w - dot(pos, pl.xyz)) / dn;
        if (t < tmin) { tmin = t; hn = pl.xyz; }
      }
    }
    tmin = max(tmin, 0.0);
    pos += dir * tmin;
    att *= exp(-uAbsorb * tmin);
    float c = dot(dir, hn);
    float k = 1.0 - uIor * uIor * (1.0 - c * c);
    float fi = 1.0;
    if (k > 0.0) fi = f0 + (1.0 - f0) * pow(1.0 - sqrt(k), 5.0);
    if (fi < 1.0) {
      float dsp = uDisp * (1.0 + 2.6 * (1.0 - uHead));
      vec3 oR = refract(dir, -hn, uIor - dsp);
      vec3 oG = refract(dir, -hn, uIor);
      vec3 oB = refract(dir, -hn, uIor + dsp);
      vec3 tr = vec3(0.0);
      tr.g = env(oG).g;
      tr.r = dot(oR, oR) > 0.0 ? env(oR).r : tr.g;
      tr.b = dot(oB, oB) > 0.0 ? env(oB).b : 0.0;
      col += att * (1.0 - fi) * tr;
    }
    att *= fi;
    dir = reflect(dir, -hn);
  }
  col += att * env(dir) * 0.6;
  gl_FragColor = vec4(col * uGain, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function bandGeometry(ri: number): THREE.BufferGeometry {
  const U = 180
  const V = 30
  const pos = new Float32Array(U * V * 3)
  for (let i = 0; i < U; i++) {
    const th = (i / U) * Math.PI * 2
    const k = smooth(0.5 - 0.5 * Math.cos(th))
    const w = lerp(2.75, 1.85, k)
    const t = lerp(1.75, 1.5, k)
    for (let j = 0; j < V; j++) {
      const v = (j / V) * Math.PI * 2
      const cv = Math.cos(v)
      const sv = Math.sin(v)
      const r = ri + t / 2 + (t / 2) * Math.sign(cv) * Math.pow(Math.abs(cv), cv > 0 ? 0.72 : 0.9)
      const z = (w / 2) * Math.sign(sv) * Math.pow(Math.abs(sv), 0.6)
      const o = (i * V + j) * 3
      pos[o] = r * Math.sin(th)
      pos[o + 1] = -r * Math.cos(th)
      pos[o + 2] = z
    }
  }
  const idx: number[] = []
  for (let i = 0; i < U; i++) {
    for (let j = 0; j < V; j++) {
      const a = i * V + j
      const b = ((i + 1) % U) * V + j
      const c = ((i + 1) % U) * V + ((j + 1) % V)
      const d = i * V + ((j + 1) % V)
      idx.push(a, b, d, b, c, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  // vertex 0 is the outermost point at the bottom of the ring: its normal must point down
  if ((g.getAttribute('normal') as THREE.BufferAttribute).getY(0) > 0) {
    for (let i = 0; i < idx.length; i += 3) {
      const t = idx[i + 1]
      idx[i + 1] = idx[i + 2]
      idx[i + 2] = t
    }
    g.setIndex(idx)
    g.computeVertexNormals()
  }
  return g
}

function engravingStrip(ri: number, arc: number, width: number): THREE.BufferGeometry {
  const N = 64
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const r = ri - 0.012
  for (let i = 0; i <= N; i++) {
    const u = i / N
    const th = (u - 0.5) * arc
    for (let j = 0; j < 2; j++) {
      pos.push(r * Math.sin(th), -r * Math.cos(th), j === 0 ? width / 2 : -width / 2)
      uv.push(u, j)
    }
    if (i < N) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

export async function createRingScene(canvas: HTMLCanvasElement | OffscreenCanvas, opts: RingOptions): Promise<RingApi> {
  const high = opts.quality === 'high'
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: Boolean(opts.capture) })
  renderer.setPixelRatio(1)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(24, 1, 8, 400)

  const hdr = await new HDRLoader().loadAsync(opts.envUrl)
  hdr.mapping = THREE.EquirectangularReflectionMapping
  hdr.minFilter = THREE.LinearFilter
  hdr.magFilter = THREE.LinearFilter
  hdr.wrapS = THREE.RepeatWrapping
  hdr.needsUpdate = true
  // the room the metal reflects: the Poly Haven studio plus four softboxes placed like a jeweller's light tent
  const room = new THREE.Scene()
  const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 48, 24), new THREE.MeshBasicMaterial({ map: hdr, side: THREE.BackSide }))
  room.add(dome)
  const box = (w: number, h: number, x: number, y: number, z: number, power: number, warm = 1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power * warm, power, power / warm), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  box(70, 70, 0, 60, 8, 3.2, 1.03)
  box(14, 80, -55, 12, 34, 7)
  box(12, 70, 58, 4, 18, 4.5)
  box(90, 26, 0, -22, 62, 1.1, 1.05)
  box(30, 30, 10, 20, -70, 2.2)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envRT = pmrem.fromScene(room, 0, 1, 300)
  pmrem.dispose()
  dome.geometry.dispose()
  scene.environment = envRT.texture
  scene.environmentIntensity = 1.15

  const tilt = new THREE.Group() // pitch
  const turn = new THREE.Group() // yaw
  tilt.add(turn)
  scene.add(tilt)

  const metalMat = new THREE.MeshStandardMaterial({ color: '#eec06a', metalness: 1, roughness: 0.13 })
  const clawMat = metalMat.clone()

  const gemMat = new THREE.ShaderMaterial({
    vertexShader: GEM_VERT,
    fragmentShader: GEM_FRAG,
    defines: { BOUNCES: high ? 6 : 4 },
    side: THREE.DoubleSide,
    uniforms: {
      uPlanes: { value: Array.from({ length: 80 }, () => new THREE.Vector4(0, 1, 0, 10)) },
      uCount: { value: 0 },
      uCam: { value: new THREE.Vector3() },
      uToWorld: { value: new THREE.Matrix3() },
      uEnv: { value: hdr },
      uIor: { value: 2.417 },
      uDisp: { value: 0.03 },
      uAbsorb: { value: new THREE.Vector3() },
      uGain: { value: 1 },
      uBelow: { value: 0.25 },
      uMetal: { value: new THREE.Color('#eec06a') },
      uEye: { value: new THREE.Vector3(0, 0, 1) },
      uHead: { value: 1 },
    },
  })

  // soft contact shadow
  const SN = 64
  const sdata = new Uint8Array(SN * SN * 4)
  for (let y = 0; y < SN; y++) {
    for (let x = 0; x < SN; x++) {
      const r = Math.min(1, Math.hypot(x - SN / 2 + 0.5, y - SN / 2 + 0.5) / (SN / 2))
      const f = 1 - r
      sdata[(y * SN + x) * 4 + 3] = Math.round(255 * 0.62 * f * f * (3 - 2 * f) * (0.45 + 0.55 * f))
    }
  }
  const shadowTex = new THREE.DataTexture(sdata, SN, SN)
  shadowTex.minFilter = THREE.LinearFilter
  shadowTex.magFilter = THREE.LinearFilter
  shadowTex.needsUpdate = true
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }))
  shadow.rotation.x = -Math.PI / 2
  shadow.renderOrder = -5
  scene.add(shadow)

  // engraving: a transparent pixel until the page sends the lettering
  let engTex: THREE.Texture = new THREE.DataTexture(new Uint8Array(4), 1, 1)
  engTex.needsUpdate = true
  const engMat = new THREE.MeshBasicMaterial({ map: engTex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })

  let band: THREE.Mesh | null = null
  let strip: THREE.Mesh | null = null
  let head: THREE.Group | null = null
  let gem: THREE.Mesh | null = null
  const stonePos = new THREE.Vector3()
  let built = ''
  let design: Design | null = null
  let centreY = 2.4

  function build(d: Design) {
    const key = `${d.size}|${d.carat}|${d.cut}`
    if (key !== built) {
      built = key
      for (const m of [band, strip, gem]) {
        if (m) {
          m.geometry.dispose()
          turn.remove(m)
        }
      }
      if (head) {
        head.traverse((o) => (o as THREE.Mesh).geometry?.dispose())
        turn.remove(head)
      }
      const ri = sizeToDiameter(d.size) / 2
      band = new THREE.Mesh(bandGeometry(ri), metalMat)
      turn.add(band)
      strip = new THREE.Mesh(engravingStrip(ri, (1024 / 96) * 1.45 / ri, 1.45), engMat)
      turn.add(strip)

      const oval = d.cut === 'oval'
      const stretch = oval ? OVAL_STRETCH : 1
      const D = stoneWidth(d.carat, d.cut)
      const data = buildBrilliant(stretch)
      const gg = new THREE.BufferGeometry()
      gg.setAttribute('position', new THREE.BufferAttribute(data.positions, 3))
      gg.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3))
      gem = new THREE.Mesh(gg, gemMat)
      const planes = gemMat.uniforms.uPlanes.value as THREE.Vector4[]
      for (let i = 0; i < data.count; i++) planes[i].set(data.planes[i * 4], data.planes[i * 4 + 1], data.planes[i * 4 + 2], data.planes[i * 4 + 3])
      gemMat.uniforms.uCount.value = data.count
      const bandTop = ri + 1.5
      const yg = bandTop + 0.85 + data.bottom * D
      gem.position.set(0, yg, 0)
      gem.scale.setScalar(D)
      stonePos.set(0, yg + 0.04 * D, 0)
      turn.add(gem)

      head = new THREE.Group()
      const claws = cutById(d.cut).claws
      const rx = D / 2
      const rz = (D / 2) * stretch
      const pr = 0.3 + 0.016 * D
      for (let i = 0; i < claws; i++) {
        const a = claws === 6 ? ((i + 0.5) / 6) * Math.PI * 2 : ((i + 0.5) / 4) * Math.PI * 2
        const ex = Math.cos(a) * rx
        const ez = Math.sin(a) * rz
        const ol = Math.hypot(ex, ez)
        const ox = ex / ol
        const oz = ez / ol
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(ox * 0.75, bandTop - 0.5, oz * 0.55),
          new THREE.Vector3(ox * 1.05, bandTop + 0.5, oz * 0.9),
          new THREE.Vector3(ex * 0.66, yg - 0.29 * D, ez * 0.66),
          new THREE.Vector3(ex + ox * pr * 0.95, yg - 0.03 * D, ez + oz * pr * 0.95),
          new THREE.Vector3(ex + ox * pr * 0.75, yg + 0.06 * D, ez + oz * pr * 0.75),
          new THREE.Vector3(ex * 0.93, yg + 0.092 * D, ez * 0.93),
        ])
        head.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, pr, 10, false), clawMat))
        const tip = new THREE.Mesh(new THREE.SphereGeometry(pr * 1.04, 16, 12), clawMat)
        tip.position.set(ex * 0.93, yg + 0.092 * D, ez * 0.93)
        tip.scale.y = 0.74
        head.add(tip)
      }
      const rail = new THREE.Mesh(new THREE.TorusGeometry(rx * 0.78, 0.21, 10, 72), clawMat)
      rail.rotation.x = Math.PI / 2
      rail.scale.y = stretch // torus is built in XY; after the turn its Y is the ring's Z
      rail.position.y = yg - 0.2 * D
      head.add(rail)
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.45, 1.5, 28), clawMat)
      peg.position.y = bandTop + 0.05
      peg.scale.z = 0.8
      head.add(peg)
      turn.add(head)

      const bottom = -(ri + 1.75)
      shadow.position.y = bottom - 0.25
      shadow.scale.set(ri * 4.2, ri * 3.2, 1)
      centreY = (bottom + yg + 0.16 * D) / 2
    }
    const m = metalById(d.metal)
    want.metal.set(m.color)
    want.claw.set(d.metal === 'y22' ? '#eec06a' : m.color) // 22k rings keep 18k claws: slightly paler
    want.rough = d.metal === 'pt' || d.metal === 'w18' ? 0.11 : 0.14
    const o = OPTICS[d.stone]
    want.ior = o.ior
    want.disp = o.disp
    want.absorb.set(o.absorb[0], o.absorb[1], o.absorb[2])
    want.gain = o.gain
    want.below = o.below
    if (!settled) blend(1)
  }

  const want = { metal: new THREE.Color('#eec06a'), claw: new THREE.Color('#eec06a'), rough: 0.14, ior: 2.417, disp: 0.034, absorb: new THREE.Vector3(), gain: 1, below: 0.22 }
  let settled = false
  // metals and stones melt into each other instead of switching
  function blend(k: number) {
    settled = true
    metalMat.color.lerp(want.metal, k)
    clawMat.color.lerp(want.claw, k)
    metalMat.roughness += (want.rough - metalMat.roughness) * k
    clawMat.roughness = metalMat.roughness
    ;(gemMat.uniforms.uMetal.value as THREE.Color).copy(metalMat.color)
    const u = gemMat.uniforms
    u.uIor.value += (want.ior - u.uIor.value) * k
    u.uDisp.value += (want.disp - u.uDisp.value) * k
    ;(u.uAbsorb.value as THREE.Vector3).lerp(want.absorb, k)
    u.uGain.value += (want.gain - u.uGain.value) * k
    u.uBelow.value += (want.below - u.uBelow.value) * k
  }

  // motion state
  let target: Pose = { ...POSE_HERO }
  const shown: Pose = { ...POSE_HERO }
  let userYaw = 0
  let userVel = 0
  let yawShown = POSE_HERO.yaw
  let yawVel = 0
  let dragging = false
  let lastInput = -1e9
  let lastDragT = 0
  let running = false
  let raf = 0
  let last = 0
  let first = true
  const tmpQ = new THREE.Quaternion()
  const tmpM = new THREE.Matrix4()
  const look = new THREE.Vector3()
  const world = new THREE.Vector3()
  let aspect = 1
  let baseFov = 24
  let clock = 0
  let macro = false
  let cssW = 2
  let cssH = 2

  function place() {
    tilt.rotation.x = shown.pitch
    turn.rotation.y = yawShown
    tilt.updateMatrixWorld(true)
    world.copy(stonePos)
    turn.localToWorld(world)
    look.set(0, centreY * Math.cos(shown.pitch), centreY * Math.sin(shown.pitch)).lerp(world, shown.focus)
    const dist = 92 / shown.zoom
    const elev = 0.2
    const half = Math.tan((12 * Math.PI) / 180) * dist
    look.x -= (shown.sx ?? 0) * half
    look.y -= (shown.sy ?? 0) * half
    camera.position.set(look.x, look.y + Math.sin(elev) * dist, look.z + Math.cos(elev) * dist)
    camera.lookAt(look)
    const fov = baseFov * ((shown.fov ?? 24) / 24)
    const near = Math.max(0.02, dist * 0.08)
    if (Math.abs(camera.fov - fov) > 0.01 || Math.abs(camera.near - near) > near * 0.05) {
      camera.fov = fov
      camera.near = near
      camera.far = dist + 260
      camera.updateProjectionMatrix()
    }
    camera.updateMatrixWorld(true)
    gemMat.uniforms.uHead.value = dist > 6 ? 1 : dist / 6
    if (gem) {
      gem.updateMatrixWorld(true)
      ;(gemMat.uniforms.uCam.value as THREE.Vector3).copy(camera.position)
      gem.worldToLocal(gemMat.uniforms.uCam.value as THREE.Vector3)
      gem.getWorldQuaternion(tmpQ)
      ;(gemMat.uniforms.uToWorld.value as THREE.Matrix3).setFromMatrix4(tmpM.makeRotationFromQuaternion(tmpQ))
      gem.getWorldPosition(world)
      ;(gemMat.uniforms.uEye.value as THREE.Vector3).copy(camera.position).sub(world).normalize()
    }
  }

  function render() {
    place()
    renderer.render(scene, camera)
    if (first) {
      first = false
      opts.onFirstFrame?.()
    }
  }

  function step(dt: number, now: number) {
    if (!dragging) {
      const idle = now - lastInput > 2600
      const want = idle && !opts.capture && !opts.still ? 0.2 * target.drift : 0
      userVel += (want - userVel) * (1 - Math.exp(-dt * (Math.abs(userVel) > 0.3 ? 1.5 : 0.9)))
      userYaw += userVel * dt
    }
    const k = 1 - Math.exp(-dt * 4.2)
    shown.pitch += (target.pitch - shown.pitch) * k
    shown.zoom = Math.exp(Math.log(shown.zoom) + (Math.log(target.zoom) - Math.log(shown.zoom)) * k)
    shown.focus += (target.focus - shown.focus) * k
    shown.free += (target.free - shown.free) * k
    shown.fov = (shown.fov ?? 24) + ((target.fov ?? 24) - (shown.fov ?? 24)) * k
    shown.sx = (shown.sx ?? 0) + ((target.sx ?? 0) - (shown.sx ?? 0)) * k
    shown.sy = (shown.sy ?? 0) + ((target.sy ?? 0) - (shown.sy ?? 0)) * k
    blend(1 - Math.exp(-dt * 7))
    // the studio lights travel slowly, so a streak is always crossing the metal
    clock += dt
    scene.environmentRotation.y = Math.sin(clock * 0.42) * 0.55
    const nowMacro = shown.zoom > 7
    if (nowMacro !== macro) {
      macro = nowMacro
      fit()
    }
    const yawT = target.yaw + userYaw * shown.free
    // a spring with some mass behind it: the ring lags the hand a little and settles without wobble
    const stiff = 70
    yawVel += (stiff * (yawT - yawShown) - 2 * Math.sqrt(stiff) * yawVel) * dt
    yawShown += yawVel * dt
    if (!dragging && Math.abs(userYaw) > Math.PI * 2 && shown.free > 0.999) {
      const turns = Math.trunc(userYaw / (Math.PI * 2)) * Math.PI * 2
      userYaw -= turns
      yawShown -= turns
    }
  }

  // a pixel budget instead of a fixed ratio: the gem shader costs per pixel, so big stages render a little softer
  function fit() {
    const cap = opts.capture ? 1 : Math.min(opts.dpr || 1, high ? 2 : 1.5)
    const budget = (high ? 1.7e6 : 6e5) * (macro ? 0.45 : 1)
    renderer.setPixelRatio(opts.capture ? 1 : Math.max(0.75, Math.min(cap, Math.sqrt(budget / (cssW * cssH)))))
    renderer.setSize(cssW, cssH, false)
  }

  function frame(t: number) {
    if (!running) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min((t - last) / 1000, 0.05)
    last = t
    step(dt, t)
    render()
  }

  const api: RingApi = {
    setDesign(d) {
      design = d
      build(d)
      if (!running) render()
    },
    setEngraving(src) {
      const t = new THREE.Texture(src as unknown as HTMLCanvasElement)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      t.flipY = typeof ImageBitmap === 'undefined' || !(src instanceof ImageBitmap)
      t.needsUpdate = true
      engTex.dispose()
      engTex = t
      engMat.map = t
      engMat.needsUpdate = true
      if (!running && design) render()
    },
    setPose(p, immediate) {
      target = { ...p }
      if (immediate || opts.capture) {
        Object.assign(shown, p)
        yawShown = p.yaw + userYaw * p.free
        yawVel = 0
      }
    },
    setSize(w, h) {
      if (w < 2 || h < 2) return
      aspect = w / h
      cssW = w
      cssH = h
      fit()
      camera.aspect = aspect
      baseFov = aspect >= 1 ? 24 : (2 * Math.atan(Math.tan((12 * Math.PI) / 180) / aspect) * 180) / Math.PI
      camera.fov = baseFov * ((shown.fov ?? 24) / 24)
      camera.updateProjectionMatrix()
      if (!running && design) render()
    },
    dragStart() {
      dragging = true
      userVel = 0
      lastDragT = performance.now()
      lastInput = lastDragT
    },
    dragBy(rad) {
      const now = performance.now()
      const dt = Math.max((now - lastDragT) / 1000, 0.008)
      lastDragT = now
      userYaw += rad
      userVel = userVel * 0.6 + (rad / dt) * 0.4
      lastInput = now
    },
    dragEnd() {
      dragging = false
      if (performance.now() - lastDragT > 120) userVel = 0
      userVel = Math.max(-9, Math.min(9, userVel))
      lastInput = performance.now()
    },
    kick(rad) {
      userYaw += rad
      userVel = 0
      lastInput = performance.now()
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
    renderNow() {
      if (opts.capture) blend(1) // a still shows the finished stone and metal, not a colour on its way there
      render()
    },
    dispose() {
      api.stop()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
      })
      for (const m of [metalMat, clawMat, gemMat, engMat]) m.dispose()
      hdr.dispose()
      envRT.dispose()
      shadowTex.dispose()
      engTex.dispose()
      renderer.dispose()
    },
  }
  return api
}
