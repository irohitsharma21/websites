// The real-time terrain: a mesh from the height grid, the baked colour texture, drifting cloud shadow,
// valley haze, the route ribbon and camp markers. The canvas is transparent above the skyline so the
// giant wordmark in the DOM sits BEHIND the peaks.
import * as THREE from 'three'
import { R, N, CAMP_I } from '../../content/hampta'

export interface FlightScene {
  /** intro 0–1: poster view → Jobra. u: route index. close: 1 at a camp, 0 mid-leg. */
  set(intro: number, u: number, close: number): void
  pointer(x: number, y: number): void
  resize(): void
  dispose(): void
  capture(intro: number, u: number, close: number, w?: number, h?: number): string
}
const VEX = 1.1
const HAZE = '#d3e4ee'
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Hand the thread back between heavy steps, so building the scene never holds up a tap or a scroll. */
const breathe = () => new Promise<void>((done) => setTimeout(done, 0))

async function loadTexture(size: number): Promise<THREE.Texture> {
  try {
    // decoded off the main thread
    const res = await fetch(`/terrain/color-${size}.avif`)
    if (!res.ok) throw new Error('texture')
    const bmp = await createImageBitmap(await res.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
    const t = new THREE.Texture(bmp)
    t.flipY = false
    t.needsUpdate = true
    return t
  } catch { /* an older browser: the ordinary way */ }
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
    loadTexture(opts.high ? 4096 : 2048),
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

  await breathe()
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  const DPR = Math.min(window.devicePixelRatio || 1, opts.high ? 1.75 : 1.5)
  renderer.setPixelRatio(DPR)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(46, 1, 0.05, 90)

  await breathe()
  // tiling noise: fine grain up close, and (sampled very large) the drifting cloud shadow
  const DN = 256, dd = new Uint8Array(DN * DN * 4)
  const hsh = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
  const vno = (x: number, y: number, p: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
    return mix(mix(hsh(xi % p, yi % p), hsh((xi + 1) % p, yi % p), u), mix(hsh(xi % p, (yi + 1) % p), hsh((xi + 1) % p, (yi + 1) % p), u), v)
  }
  for (let y = 0; y < DN; y++) {
    if (y % 64 === 63) await breathe()
    for (let x = 0; x < DN; x++) {
    const n = 0.42 * vno(x / 32, y / 32, 8) + 0.33 * vno(x / 12.8 + 3, y / 12.8 + 7, 20) + 0.25 * vno(x / 4 + 11, y / 4 + 5, 64)
    const k = (y * DN + x) * 4
    dd[k] = dd[k + 1] = dd[k + 2] = Math.round(clamp(n, 0, 1) * 255)
    dd[k + 3] = 255
    }
  }
  const detail = new THREE.DataTexture(dd, DN, DN, THREE.RGBAFormat)
  detail.wrapS = detail.wrapT = THREE.RepeatWrapping
  detail.minFilter = THREE.LinearMipmapLinearFilter
  detail.magFilter = THREE.LinearFilter
  detail.generateMipmaps = true
  detail.needsUpdate = true

  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = Math.min(opts.high ? 8 : 4, renderer.capabilities.getMaxAnisotropy())
  await breathe()
  const geo = new THREE.PlaneGeometry(SX, SZ, gw - 1, gh - 1)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let k = 0; k < pos.count; k++) pos.setY(k, H[k])
  geo.deleteAttribute('normal')
  geo.computeBoundingSphere()
  const uniforms = { map: { value: tex }, uDetail: { value: detail }, uHaze: { value: new THREE.Color(HAZE) }, uTime: { value: 0 }, uCam: { value: new THREE.Vector3() } }
  const terrainMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D map; uniform sampler2D uDetail; uniform vec3 uHaze; uniform float uTime; uniform vec3 uCam;
      varying vec2 vUv; varying vec3 vW;
      void main(){
        vec3 c = texture2D(map, vUv).rgb;
        float dA = texture2D(uDetail, vUv * 118.0).r, dB = texture2D(uDetail, vUv * 29.0 + 0.37).r;
        c *= 0.68 + 0.64 * (0.55 * dA + 0.45 * dB);
        float cl = texture2D(uDetail, vUv * 1.25 + uTime * vec2(0.0046, 0.0017)).r * 0.62 + texture2D(uDetail, vUv * 2.7 + 0.5 - uTime * vec2(0.0021, 0.0034)).r * 0.38;
        float sh = smoothstep(0.50, 0.63, cl);
        c *= mix(vec3(1.0), vec3(0.47, 0.54, 0.70), sh * 0.8);
        float d = distance(vW, uCam);
        float low = smoothstep(4.7, 2.9, vW.y);
        float f = 1.0 - exp(-pow(d * (0.024 + 0.034 * low), 2.0));
        float e = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        f = max(f, 1.0 - smoothstep(0.0, 0.04, e));
        c = mix(c, uHaze, clamp(f, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  scene.add(new THREE.Mesh(geo, terrainMat))

  await breathe()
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
  const aheadGeo = ribbon(0.011, 0.02), walkedGeo = ribbon(0.02, 0.03)
  const ahead = new THREE.Mesh(aheadGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.78, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }))
  const walked = new THREE.Mesh(walkedGeo, new THREE.MeshBasicMaterial({ color: '#ff5a1f', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }))
  scene.add(ahead, walked)

  // camp markers: tents where you sleep, a flag at the road heads and on the pass
  scene.add(new THREE.HemisphereLight('#dfeaf2', '#8a7f72', 1.5))
  const sun = new THREE.DirectionalLight('#fff1dc', 2.4)
  sun.position.set(-0.86, 0.47, 0.23)
  scene.add(sun)
  const tentGeo = new THREE.ConeGeometry(0.075, 0.078, 4, 1)
  tentGeo.rotateY(Math.PI / 4)
  const tentMat = new THREE.MeshLambertMaterial({ color: '#ff5a1f', flatShading: true })
  const poleGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.26, 5)
  const poleMat = new THREE.MeshBasicMaterial({ color: '#ffffff' })
  const flagShape = new THREE.BufferGeometry()
  flagShape.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0.13, 0, 0, 0.05, 0, 0.13, 0.09, 0]), 3))
  const flagMat = new THREE.MeshBasicMaterial({ color: '#ff5a1f', side: THREE.DoubleSide })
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

  // poster view: from high above the Kullu side, looking across the Hamta valley to the big snow massif
  const heroPos = new THREE.Vector3(), heroLook = new THREE.Vector3()
  const pA = new THREE.Vector3(), lA = new THREE.Vector3(), look = new THREE.Vector3()
  function heroPose(t: number, px: number, py: number) {
    const tall = camera.aspect < 1
    const sway = Math.sin(t * 0.11) * 0.22
    heroPos.set((tall ? -8.6 : -8.9) + sway + px * 0.5, (tall ? 5.5 : 5.25) - py * 0.22, (tall ? -3.2 : -3.9) + Math.cos(t * 0.09) * 0.14 + px * 0.3)
    heroPos.y = Math.max(heroPos.y, heightAt(heroPos.x, heroPos.z) + 0.6)
    heroLook.set(tall ? 3.4 : 2.6, tall ? 4.1 : 4.05, tall ? 3.0 : 2.3)
  }
  function routePose(u: number, close: number) {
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
    pA.set(cx, cy, cz)
    const far = mix(2.4, 1.1, close)
    lA.set(px + dx * far, mix(py, heightAt(px + dx * far, pz + dz * far), 0.5) + 0.3, pz + dz * far)
  }

  const cur = { i: 0, u: 0, c: 1, px: 0, py: 0 }, tgt = { i: 0, u: 0, c: 1, px: 0, py: 0 }
  let raf = 0, last = 0, time = 0, visible = true, dead = false, first = true
  function draw() {
    const e = cur.i < 0.5 ? 4 * cur.i * cur.i * cur.i : 1 - Math.pow(-2 * cur.i + 2, 3) / 2
    routePose(cur.u, cur.c)
    if (e < 0.999) {
      heroPose(time, cur.px, cur.py)
      camera.position.lerpVectors(heroPos, pA, e)
      look.lerpVectors(heroLook, lA, e)
    } else {
      camera.position.copy(pA)
      look.copy(lA)
    }
    camera.lookAt(look)
    uniforms.uCam.value.copy(camera.position)
    uniforms.uTime.value = time
    walkedGeo.setDrawRange(0, Math.max(0, Math.floor(cur.u * SUB)) * 6)
    renderer.render(scene, camera)
    if (first) { first = false; opts.onReady() }
  }
  function frame(t: number) {
    raf = 0
    if (dead) return
    const dt = t - last > 120 ? 0.016 : Math.min(0.05, (t - last) / 1000)
    last = t
    time += dt
    const k = 1 - Math.exp(-dt * 5.2)
    cur.i += (tgt.i - cur.i) * k
    cur.u += (tgt.u - cur.u) * k
    cur.c += (tgt.c - cur.c) * k
    cur.px += (tgt.px - cur.px) * k * 0.5
    cur.py += (tgt.py - cur.py) * k * 0.5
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
  // shaders are built by the driver in the background, then drawn
  await renderer.compileAsync(scene, camera).catch(() => {})
  resize()
  request()

  return {
    set(intro, u, close) { tgt.i = intro; tgt.u = u; tgt.c = close; request() },
    pointer(x, y) { tgt.px = x; tgt.py = y },
    resize,
    capture(intro, u, close, w = 1600, h = 1000) {
      renderer.setPixelRatio(1)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.fov = camera.aspect < 1 ? 56 : 46
      camera.updateProjectionMatrix()
      cur.i = tgt.i = intro; cur.u = tgt.u = u; cur.c = tgt.c = close; cur.px = cur.py = 0
      time = 0
      draw()
      const url = canvas.toDataURL('image/png')
      renderer.setPixelRatio(DPR)
      resize()
      return url
    },
    dispose() {
      dead = true
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('webglcontextlost', onLost)
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mat = m.material as THREE.Material | undefined; mat?.dispose?.() })
      tex.dispose()
      detail.dispose()
      renderer.dispose()
    },
  }
}
