// The room compositor. Adds the Blender layers in linear light:
//   fixed + walls × colour + floor × floor picture + sofa × fabric
// WebGL when there is a real GPU; a small 2D-canvas version of the same sum otherwise.
import { FRAME, REF, type Look } from '@/content/room'
import { find } from '@/lib/look'

const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = vec2(p.x*0.5+0.5, 0.5-p.y*0.5); gl_Position = vec4(p,0.0,1.0); }`
const FRAG = `precision highp float;
varying vec2 vUv;
uniform sampler2D uA0, uA1, uF0, uF1, uM;
uniform vec3 uW0, uW1, uS0, uS1, uI0, uI1;
uniform vec4 uP;
uniform float uMode, uSplit, uFloorLine, uFloorRef;
uniform vec2 uVan;
uniform vec4 uSofaBox;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float hash(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
// paint: roller strokes, alternately down and up, one after the other from the window side
float wipeWall(vec2 uv, float t){
  float n = 11.0;
  float i = floor(uv.x*n + 0.12*sin(uv.y*7.0));
  float local = clamp(t*(n+3.0) - i, 0.0, 3.0)/3.0;
  float yy = mod(i, 2.0) < 0.5 ? uv.y : 1.0 - uv.y;
  float e = local*1.25 - 0.12;
  return 1.0 - smoothstep(e-0.10, e, yy);
}
// boards: laid from the back wall towards the lens, in lanes that run to the vanishing point
float wipeFloor(vec2 uv, float t){
  float dy = max(uv.y - uVan.y, 0.02);
  float lane = floor((uv.x - uVan.x)/dy*7.0);
  float d0 = uFloorLine - uVan.y, d1 = 1.0 - uVan.y;
  float q = clamp((1.0/d0 - 1.0/dy)/(1.0/d0 - 1.0/d1), 0.0, 1.0);
  float e = t*1.5 - hash(lane)*0.4;
  return 1.0 - smoothstep(e-0.025, e, q);
}
// fabric: drawn across the sofa from one arm to the other
float wipeSofa(vec2 uv, float t){
  float x = (uv.x - uSofaBox.x)/(uSofaBox.z - uSofaBox.x);
  float y = (uv.y - uSofaBox.y)/(uSofaBox.w - uSofaBox.y);
  float d = x*0.85 + y*0.15 + 0.03*sin(y*18.0);
  float e = t*1.4 - 0.16;
  return 1.0 - smoothstep(e-0.14, e, d);
}
// light: arrives from the window side with a long soft edge
float wipeTime(vec2 uv, float t){ float e = t*1.9; return 1.0 - smoothstep(e-0.9, e, uv.x); }
vec3 room(sampler2D a, vec2 uv, vec3 Aw, vec3 Af, vec3 As, vec3 bounce){
  vec2 h = uv*0.5;
  vec3 o = lin(texture2D(a, h).rgb);
  vec3 w = lin(texture2D(a, h + vec2(0.5, 0.0)).rgb);
  vec3 f = lin(texture2D(a, h + vec2(0.0, 0.5)).rgb);
  vec3 s = lin(texture2D(a, h + vec2(0.5, 0.5)).rgb);
  return (o + f*Af + s*As)*bounce + w*Aw;
}
void main(){
  vec2 uv = vUv;
  float ww, wf, ws, wt, wb, wl;
  if (uMode > 1.5) { ww = uP.x; wf = uP.y; ws = uP.z; wt = uP.w; wb = uP.x; wl = uP.x; }
  else if (uMode > 0.5) { float c = step(uSplit, uv.x); ww = c; wf = c; ws = c; wt = c; wb = c; wl = c; }
  else { ww = wipeWall(uv, min(uP.x*1.3, 1.0)); wl = wipeWall(uv, clamp(uP.x*1.3 - 0.3, 0.0, 1.0)); wf = wipeFloor(uv, uP.y); ws = wipeSofa(uv, uP.z); wt = wipeTime(uv, uP.w); wb = uP.x; }
  vec3 mk = texture2D(uM, uv).rgb;
  // the name is paint on the wall: it takes the wall's light and shadow, and furniture stands in front of it
  vec3 Aw = mix(mix(uW0, uW1, ww), mix(uI0, uI1, wl), mk.g);
  vec3 Af = mix(lin(texture2D(uF0, uv).rgb), lin(texture2D(uF1, uv).rgb), wf)/uFloorRef;
  float m = mk.r;
  vec3 As = mix(vec3(1.0), mix(uS0, uS1, ws), m);
  vec3 bounce = mix(vec3(1.0), mix(uW0, uW1, wb), 0.14);
  vec3 c = mix(room(uA0, uv, Aw, Af, As, bounce), room(uA1, uv, Aw, Af, As, bounce), wt);
  gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0/2.2)), 1.0);
}`

const hexLin = (hex: string): [number, number, number] => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2)) as [number, number, number]
const wallK = (id: string) => hexLin(find.wall(id).hex).map((v) => v / REF.wall) as [number, number, number]
const inkK = (id: string) => hexLin(find.wall(id).ink).map((v) => v / REF.wall) as [number, number, number]
const sofaK = (id: string) => hexLin(find.sofa(id).hex).map((v) => v / REF.sofa) as [number, number, number]
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const DUR = { wall: 1100, floor: 1150, sofa: 800, time: 1300 }
type Key = 'wall' | 'floor' | 'sofa' | 'time'
const KEYS: Key[] = ['wall', 'floor', 'sofa', 'time']

export interface CompositorOptions {
  canvas: HTMLCanvasElement
  size: 1600 | 1280 | 1000
  webgl: boolean
  plain: boolean // reduced motion: cross-fades instead of wipes
  onBusy?: (busy: boolean) => void
  onFirstFrame?: () => void
  onFail?: () => void
}

export class Compositor {
  private o: CompositorOptions
  private gl: WebGLRenderingContext | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private prog: WebGLProgram | null = null
  private u: Record<string, WebGLUniformLocation | null> = {}
  private tex = new Map<string, WebGLTexture>()
  private pix = new Map<string, Uint8ClampedArray>()
  private loading = new Map<string, Promise<void>>()
  private from: Look
  private to: Look
  private start: Record<Key, number> = { wall: 0, floor: 0, sofa: 0, time: 0 }
  private prog01: Record<Key, number> = { wall: 1, floor: 1, sofa: 1, time: 1 }
  private raf = 0
  private pending = 0
  private drawn = false
  private dead = false
  compare: { a: Look; b: Look; split: number } | null = null
  w: number
  h: number

  constructor(o: CompositorOptions, look: Look) {
    this.o = o
    this.from = { ...look }
    this.to = { ...look }
    this.w = o.size
    this.h = (o.size * 3) / 4
    o.canvas.width = this.w
    o.canvas.height = this.h
    if (o.webgl) {
      const gl = o.canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }) as WebGLRenderingContext | null
      if (gl) {
        this.gl = gl
        this.initGL(gl)
        o.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.dead = true; cancelAnimationFrame(this.raf); o.onFail?.() })
      }
    }
    if (!this.gl) this.ctx = o.canvas.getContext('2d')
    this.ensure(look).then(() => this.draw())
  }

  private initGL(gl: WebGLRenderingContext) {
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
    const p = gl.createProgram()!
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { this.gl = null; return }
    gl.useProgram(p)
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    for (const n of ['uA0', 'uA1', 'uF0', 'uF1', 'uM', 'uW0', 'uW1', 'uS0', 'uS1', 'uI0', 'uI1', 'uP', 'uMode', 'uSplit', 'uFloorLine', 'uFloorRef', 'uVan', 'uSofaBox']) this.u[n] = gl.getUniformLocation(p, n)
    ;['uA0', 'uA1', 'uF0', 'uF1', 'uM'].forEach((n, i) => gl.uniform1i(this.u[n], i))
    gl.uniform1f(this.u.uFloorLine, FRAME.floorLine); gl.uniform1f(this.u.uFloorRef, REF.floor)
    gl.uniform2f(this.u.uVan, FRAME.vanish[0], FRAME.vanish[1]); gl.uniform4f(this.u.uSofaBox, ...FRAME.sofaBox)
    gl.viewport(0, 0, this.w, this.h)
    this.prog = p
  }

  private url(kind: 'atlas' | 'floor' | 'mask', id = '') {
    if (kind === 'atlas') return `/room/${find.time(id).atlas}-${this.w}.webp`
    if (kind === 'floor') return `/room/${find.floor(id).file}-${this.w}.webp`
    return `/room/mask-${this.w}.webp`
  }

  private load(url: string): Promise<void> {
    if (this.tex.has(url) || this.pix.has(url)) return Promise.resolve()
    let p = this.loading.get(url)
    if (p) return p
    p = new Promise<void>((resolve, reject) => {
      const im = new Image()
      im.decoding = 'async'
      im.onload = () => {
        if (this.gl) {
          const gl = this.gl, t = gl.createTexture()!
          gl.bindTexture(gl.TEXTURE_2D, t)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          this.tex.set(url, t)
        } else {
          const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight
          const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(im, 0, 0)
          this.pix.set(url, x.getImageData(0, 0, c.width, c.height).data)
        }
        resolve()
      }
      im.onerror = () => reject(new Error('image ' + url))
      im.src = url
    })
    this.loading.set(url, p)
    return p
  }

  /** Make sure everything a look needs is on the GPU. */
  ensure(l: Look): Promise<void> {
    this.pending++
    this.o.onBusy?.(true)
    return Promise.all([this.load(this.url('atlas', l.time)), this.load(this.url('floor', l.floor)), this.load(this.url('mask'))])
      .then(() => undefined, () => { this.o.onFail?.() })
      .finally(() => { if (--this.pending === 0) this.o.onBusy?.(false) })
  }

  /** Move to a new look; each surface that changed gets its own wipe. */
  slow = false // idle light: the hour changes in a long, soft sweep
  async set(next: Look, instant = false) {
    await this.ensure(next)
    if (this.dead) return
    const now = performance.now()
    let any = false
    for (const k of KEYS) {
      if (next[k] === this.to[k]) continue
      this.from[k] = this.to[k] // a change mid-wipe finishes the old one first
      this.to[k] = next[k]
      this.prog01[k] = instant ? 1 : 0
      this.start[k] = now
      any = true
    }
    if (!any) return
    if (instant) { for (const k of KEYS) this.from[k] = this.to[k]; this.draw(); return }
    cancelAnimationFrame(this.raf)
    const tick = (t: number) => {
      let running = false
      for (const k of KEYS) {
        if (this.prog01[k] >= 1) continue
        const d = this.o.plain ? 220 : k === 'time' && this.slow ? 3600 : DUR[k]
        this.prog01[k] = Math.min(1, Math.max(0, (t - this.start[k]) / d))
        if (this.prog01[k] < 1) running = true
        else this.from[k] = this.to[k]
      }
      this.draw()
      if (running && !this.dead) this.raf = requestAnimationFrame(tick)
    }
    this.raf = requestAnimationFrame(tick)
  }

  setCompare(c: { a: Look; b: Look; split: number } | null) {
    this.compare = c
    if (!c) { this.draw(); return }
    Promise.all([this.ensure(c.a), this.ensure(c.b)]).then(() => this.draw())
  }
  setSplit(s: number) { if (this.compare) { this.compare.split = s; this.draw() } }

  draw() {
    if (this.dead) return
    const c = this.compare
    const a = c ? c.a : this.from, b = c ? c.b : this.to
    const need = [this.url('atlas', a.time), this.url('atlas', b.time), this.url('floor', a.floor), this.url('floor', b.floor), this.url('mask')]
    if (this.gl && this.prog) {
      const gl = this.gl
      if (need.some((n) => !this.tex.has(n))) return
      need.forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex.get(n)!) })
      gl.uniform3f(this.u.uW0, ...wallK(a.wall)); gl.uniform3f(this.u.uW1, ...wallK(b.wall))
      gl.uniform3f(this.u.uS0, ...sofaK(a.sofa)); gl.uniform3f(this.u.uS1, ...sofaK(b.sofa))
      gl.uniform3f(this.u.uI0, ...inkK(a.wall)); gl.uniform3f(this.u.uI1, ...inkK(b.wall))
      const P = this.prog01
      const e = this.o.plain ? (x: number) => x : ease
      gl.uniform4f(this.u.uP, e(P.wall), e(P.floor), e(P.sofa), e(P.time))
      gl.uniform1f(this.u.uMode, c ? 1 : this.o.plain ? 2 : 0)
      gl.uniform1f(this.u.uSplit, c ? c.split : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    } else if (this.ctx) {
      if (need.some((n) => !this.pix.has(n))) return
      this.drawCPU(a, b, c ? c.split : -1)
    } else return
    if (!this.drawn) { this.drawn = true; this.o.onFirstFrame?.() }
  }

  // Same sum on the CPU, without wipes: look a left of the split, look b right of it (or b everywhere).
  private drawCPU(a: Look, b: Look, split: number) {
    const W = this.w, H = this.h
    const out = this.ctx!.createImageData(W, H)
    const lut = new Float32Array(256); for (let i = 0; i < 256; i++) lut[i] = Math.pow(i / 255, 2.2)
    const inv = new Uint8ClampedArray(4097); for (let i = 0; i <= 4096; i++) inv[i] = Math.round(Math.pow(i / 4096, 1 / 2.2) * 255)
    const mask = this.pix.get(this.url('mask'))!
    const sx = split < 0 ? 0 : Math.round(split * W)
    for (const [look, x0, x1] of [[a, 0, sx], [b, sx, W]] as [Look, number, number][]) {
      if (x1 <= x0) continue
      const at = this.pix.get(this.url('atlas', look.time))!, fl = this.pix.get(this.url('floor', look.floor))!
      const Aw = wallK(look.wall), Ai = inkK(look.wall), As = sofaK(look.sofa), bo = Aw.map((v) => 1 + (v - 1) * 0.14)
      const AW = W * 2
      for (let y = 0; y < H; y++) for (let x = x0; x < x1; x++) {
        const i = (y * W + x) * 4, o = (y * AW + x) * 4, w = o + W * 4, f = ((y + H) * AW + x) * 4, s = f + W * 4
        const m = mask[i] / 255, kk = mask[i + 1] / 255
        for (let ch = 0; ch < 3; ch++) {
          const v = (lut[at[o + ch]] + (lut[at[f + ch]] * lut[fl[i + ch]]) / REF.floor + lut[at[s + ch]] * (1 + (As[ch] - 1) * m)) * bo[ch] + lut[at[w + ch]] * (Aw[ch] + (Ai[ch] - Aw[ch]) * kk)
          out.data[i + ch] = inv[v >= 1 ? 4096 : v <= 0 ? 0 : (v * 4096) | 0]
        }
        out.data[i + 3] = 255
      }
    }
    this.ctx!.putImageData(out, 0, 0)
  }

  /** A small JPEG of what is on the canvas now (for saved looks). */
  snapshot(look?: Look, width = 480): string {
    try {
      const keepC = this.compare, keepF = this.from, keepT = this.to, keepP = this.prog01
      if (look) { this.compare = null; this.from = look; this.to = look; this.prog01 = { wall: 1, floor: 1, sofa: 1, time: 1 } }
      this.draw()
      const c = document.createElement('canvas'); c.width = width; c.height = (width * 3) / 4
      c.getContext('2d')!.drawImage(this.o.canvas, 0, 0, c.width, c.height)
      const url = c.toDataURL('image/jpeg', 0.72)
      if (look) { this.compare = keepC; this.from = keepF; this.to = keepT; this.prog01 = keepP; this.draw() }
      return url
    } catch { return '' }
  }

  destroy() {
    this.dead = true
    cancelAnimationFrame(this.raf)
    if (this.gl) { for (const t of this.tex.values()) this.gl.deleteTexture(t); this.gl.getExtension('WEBGL_lose_context')?.loseContext() }
    this.tex.clear(); this.pix.clear()
  }
}
