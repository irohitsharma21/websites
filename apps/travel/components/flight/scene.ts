// The real-time flight: a terrain mesh from the height grid, the baked colour texture, the route ribbon,
// camp markers, haze. Lighting is baked into the texture, so the material is unlit and cheap.
import * as THREE from 'three'
import { R, N, CAMP_I } from '../../content/hampta'

export interface FlightScene {
  set(u: number, close: number): void
  resize(): void
  dispose(): void
  capture(u: number, close: number): string
}
const VEX = 1.1
const HAZE = '#dde8ee'
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

async function loadTexture(size: number): Promise<THREE.Texture> {
  const loader = new THREE.TextureLoader()
  try {
    return await loader.loadAsync(`/terrain/color-${size}.avif`)
  } catch {
    return loader.loadAsync(`/terrain/color-${size}.webp`)
  }
}
function smoothArr(a: number[], w: number, it: number) {
  for (let k = 0; k < it; k++)
    a = a.map((_, i) => {
      if (i === 0 || i === a.length - 1) return a[i]
      let s = 0, c = 0
      for (let j = Math.max(0, i - w); j <= Math.min(a.length - 1, i + w); j++) { s += a[j]; c++ }
      return s / c
    })
  return a
}

export async function createFlight(canvas: HTMLCanvasElement, opts: { high: boolean; onReady: () => void; onLost: () => void }): Promise<FlightScene> {
  const [GW, GH] = R.grid, [SX, SZ] = R.sizeKm
  const [buf, tex] = await Promise.all([
    fetch('/terrain/height.bin').then((r) => { if (!r.ok) throw new Error('height grid'); return r.arrayBuffer() }),
    loadTexture(opts.high ? 2048 : 1280),
  ])
  const raw = new Uint16Array(buf)
  const step = opts.high ? 1 : 2
  const gw = (GW - 1) / step + 1, gh = (GH - 1) / step + 1
  const H = new Float32Array(gw * gh)
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) H[j * gw + i] = ((R.hMin + (raw[j * step * GW + i * step] / 65535) * (R.hMax - R.hMin)) / 1000) * VEX
  const heightAt = (x: number, z: number) => {
    const fx = clamp((x / SX + 0.5) * (gw - 1), 0, gw - 1.001), fz = clamp((z / SZ + 0.5) * (gh - 1), 0, gh - 1.001)
    const i = fx | 0, j = fz | 0, a = fx - i, b = fz - j, k = j * gw + i
    return mix(mix(H[k], H[k + 1], a), mix(H[k + gw], H[k + gw + 1], a), b)
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.high ? 2 : 1.5))
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(HAZE)
  scene.fog = new THREE.FogExp2(HAZE, 0.056)
  const camera = new THREE.PerspectiveCamera(46, 1, 0.05, 90)

  // terrain
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = Math.min(opts.high ? 8 : 4, renderer.capabilities.getMaxAnisotropy())
  const geo = new THREE.PlaneGeometry(SX, SZ, gw - 1, gh - 1)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let k = 0; k < pos.count; k++) pos.setY(k, H[k])
  geo.deleteAttribute('normal')
  geo.computeBoundingSphere()
  // fine grain so near ground never reads as a stretched picture: a small tiling noise multiplied in
  const DN = 256, dd = new Uint8Array(DN * DN * 4)
  const hsh = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
  const vno = (x: number, y: number, p: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
    return mix(mix(hsh(xi % p, yi % p), hsh((xi + 1) % p, yi % p), u), mix(hsh(xi % p, (yi + 1) % p), hsh((xi + 1) % p, (yi + 1) % p), u), v)
  }
  for (let y = 0; y < DN; y++) for (let x = 0; x < DN; x++) {
    const n = 0.42 * vno(x / 32, y / 32, 8) + 0.33 * vno(x / 12.8 + 3, y / 12.8 + 7, 20) + 0.25 * vno(x / 4 + 11, y / 4 + 5, 64)
    dd.fill(Math.round(clamp(n, 0, 1) * 255), (y * DN + x) * 4, (y * DN + x) * 4 + 3)
    dd[(y * DN + x) * 4 + 3] = 255
  }
  const detail = new THREE.DataTexture(dd, DN, DN, THREE.RGBAFormat)
  detail.wrapS = detail.wrapT = THREE.RepeatWrapping
  detail.minFilter = THREE.LinearMipmapLinearFilter
  detail.magFilter = THREE.LinearFilter
  detail.generateMipmaps = true
  detail.needsUpdate = true
  const terrainMat = new THREE.MeshBasicMaterial({ map: tex })
  terrainMat.onBeforeCompile = (sh) => {
    sh.uniforms.uDetail = { value: detail }
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform sampler2D uDetail;\nvoid main() {')
      .replace('#include <map_fragment>', '#include <map_fragment>\n\tfloat dA = texture2D( uDetail, vMapUv * 118.0 ).r; float dB = texture2D( uDetail, vMapUv * 29.0 + 0.37 ).r;\n\tdiffuseColor.rgb *= 0.76 + 0.48 * ( 0.55 * dA + 0.45 * dB );')
  }
  const terrain = new THREE.Mesh(geo, terrainMat)
  scene.add(terrain)

  // sky
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(70, 24, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color('#6fa8d2') }, hor: { value: new THREE.Color(HAZE) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vP; uniform vec3 top; uniform vec3 hor; void main(){ float h = normalize(vP).y; gl_FragColor = vec4(mix(hor, top, smoothstep(0.02, 0.55, h)), 1.0);\n#include <colorspace_fragment>\n}',
    }),
  )
  scene.add(sky)

  // route: raw line for the ribbon, a heavily smoothed one for the camera
  const rx = R.route.map((p) => p[0]), rz = R.route.map((p) => p[2])
  const cxs = smoothArr(rx, 10, 3), czs = smoothArr(rz, 10, 3)
  const at = (arr: number[], u: number) => { const c = clamp(u, 0, N - 1.0001), i = Math.floor(c); return arr[i] + (arr[i + 1] - arr[i]) * (c - i) }
  const SUB = 3, M = (N - 1) * SUB + 1
  function ribbon(width: number, lift: number) {
    const v = new Float32Array(M * 2 * 3), idx: number[] = []
    for (let k = 0; k < M; k++) {
      const u = k / SUB, x = at(rx, u), z = at(rz, u)
      let dx = at(rx, u + 0.6) - at(rx, u - 0.6), dz = at(rz, u + 0.6) - at(rz, u - 0.6)
      const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l
      for (let s = 0; s < 2; s++) {
        const sg = s ? 1 : -1, px = x - dz * sg * width, pz = z + dx * sg * width
        v.set([px, Math.max(heightAt(px, pz), heightAt(x, z)) + lift, pz], (k * 2 + s) * 3)
      }
      if (k < M - 1) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(v, 3))
    g.setIndex(idx)
    return g
  }
  const aheadGeo = ribbon(0.009, 0.018), walkedGeo = ribbon(0.017, 0.026)
  const ahead = new THREE.Mesh(aheadGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }))
  const walked = new THREE.Mesh(walkedGeo, new THREE.MeshBasicMaterial({ color: '#ff5a1f', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, fog: false }))
  scene.add(ahead, walked)

  // camp markers: tents where you sleep, a flag at the road heads and on the pass
  scene.add(new THREE.HemisphereLight('#dfeaf2', '#8a7f72', 1.5))
  const sun = new THREE.DirectionalLight('#fff1dc', 2.4)
  sun.position.set(0.8, 0.5, 0.33)
  scene.add(sun)
  const tentGeo = new THREE.ConeGeometry(0.075, 0.078, 4, 1)
  tentGeo.rotateY(Math.PI / 4)
  const tentMat = new THREE.MeshLambertMaterial({ color: '#ff5a1f', flatShading: true, fog: false })
  const poleGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.26, 5)
  const poleMat = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })
  const flagShape = new THREE.BufferGeometry()
  flagShape.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0.13, 0, 0, 0.05, 0, 0.13, 0.09, 0]), 3))
  const flagMat = new THREE.MeshBasicMaterial({ color: '#ff5a1f', side: THREE.DoubleSide, fog: false })
  CAMP_I.forEach((ci, n) => {
    const x = rx[ci], z = rz[ci]
    if (n === 1 || n === 2 || n === 4) {
      const offs = [[0.11, 0.03, 1], [-0.05, 0.14, 0.78], [0.02, -0.13, 0.86]]
      for (const [ox, oz, sc] of offs) {
        const t = new THREE.Mesh(tentGeo, tentMat)
        t.scale.setScalar(sc)
        t.position.set(x + ox, heightAt(x + ox, z + oz) + 0.034 * sc, z + oz)
        t.rotation.y = n + ox * 9
        scene.add(t)
      }
    } else {
      const y = heightAt(x, z)
      const pole = new THREE.Mesh(poleGeo, poleMat)
      pole.position.set(x, y + 0.13, z)
      const flag = new THREE.Mesh(flagShape, flagMat)
      flag.position.set(x, y + 0.13, z)
      flag.rotation.y = 0.6
      scene.add(pole, flag)
    }
  })

  const look = new THREE.Vector3()
  function pose(u: number, close: number) {
    const px = at(cxs, u), pz = at(czs, u), py = heightAt(px, pz)
    const ax = at(cxs, u + 16) - at(cxs, u - 8), az = at(czs, u + 16) - at(czs, u - 8)
    const l = Math.hypot(ax, az) || 1, dx = ax / l, dz = az / l
    const tall = camera.aspect < 1 ? 1.12 : 1
    const back = mix(4.8, 2.9, close) * tall, up = mix(2.25, 1.3, close) * tall, side = 0.24 * back
    const cx = px - dx * back - dz * side, cz = pz - dz * back + dx * side
    let cy = py + up
    const g = Math.max(heightAt(cx, cz), heightAt(cx + 0.22, cz), heightAt(cx - 0.22, cz), heightAt(cx, cz + 0.22), heightAt(cx, cz - 0.22))
    cy = Math.max(cy, g + 0.55)
    const ty = py + 0.05
    for (let f = 0.1; f <= 0.8; f += 0.07) {
      const need = (heightAt(mix(cx, px, f), mix(cz, pz, f)) + 0.09 - ty * f) / (1 - f)
      if (need > cy) cy = need
    }
    cy = Math.min(cy, py + 4.6)
    camera.position.set(cx, cy, cz)
    const far = mix(2.4, 1.1, close)
    look.set(px + dx * far, mix(py, heightAt(px + dx * far, pz + dz * far), 0.5) + 0.3, pz + dz * far)
    camera.lookAt(look)
    sky.position.copy(camera.position)
  }

  const cur = { u: 0, c: 1 }, tgt = { u: 0, c: 1 }
  let raf = 0, last = 0, visible = true, dead = false, first = true
  function draw() {
    pose(cur.u, cur.c)
    walkedGeo.setDrawRange(0, Math.max(0, Math.floor(cur.u * SUB)) * 6)
    renderer.render(scene, camera)
    if (first) { first = false; opts.onReady() }
  }
  function frame(t: number) {
    raf = 0
    if (dead) return
    const dt = t - last > 120 ? 0.016 : Math.min(0.05, (t - last) / 1000)
    last = t
    const k = 1 - Math.exp(-dt * 5.2)
    cur.u += (tgt.u - cur.u) * k
    cur.c += (tgt.c - cur.c) * k
    if (Math.abs(tgt.u - cur.u) < 0.012 && Math.abs(tgt.c - cur.c) < 0.002) { cur.u = tgt.u; cur.c = tgt.c; draw(); return }
    draw()
    request()
  }
  function request() { if (!raf && visible && !document.hidden && !dead) raf = requestAnimationFrame(frame) }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = camera.aspect < 1 ? 56 : 46
    camera.updateProjectionMatrix()
    draw()
  }
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) request() })
  io.observe(canvas)
  const onVis = () => request()
  document.addEventListener('visibilitychange', onVis)
  const onLost = (e: Event) => { e.preventDefault(); dead = true; opts.onLost() }
  canvas.addEventListener('webglcontextlost', onLost)
  resize()

  return {
    set(u, close) { tgt.u = u; tgt.c = close; request() },
    resize,
    capture(u, close) { cur.u = tgt.u = u; cur.c = tgt.c = close; draw(); return canvas.toDataURL('image/jpeg', 0.92) },
    dispose() {
      dead = true
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('webglcontextlost', onLost)
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mat = m.material as THREE.Material | undefined; mat?.dispose?.() })
      tex.dispose()
      renderer.dispose()
    },
  }
}
