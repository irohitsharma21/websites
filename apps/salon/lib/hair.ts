// The poster: thousands of fine strands drawn as GL lines. All motion is in the vertex shader
// (flow, twist, pointer combing, light sliding along the hair), so the per-frame JS cost is ~0.
// Two layers on two canvases: one behind the giant name, one in front, so the letters are woven in.

export interface HairFlow {
  /** centre line across the flow: c0 + c1*m + amp*sin(2π(freq*m + phase)) */
  c0: number
  c1: number
  amp: number
  freq: number
  phase: number
  thick: number
  twistF: number
  twistP: number
  /** where the strands stop along the flow (0–1.1) */
  end: number
}
export interface HairLayerCfg {
  strands: number
  segs: number
  seed: number
  alpha: number
  dark: [number, number, number]
  mid: [number, number, number]
  spec: [number, number, number]
  landscape: HairFlow
  portrait: HairFlow
}

const VERT = `
attribute float a_t;
attribute vec4 a_r;
uniform vec2 u_res;
uniform float u_time;
uniform float u_vert;
uniform vec4 u_c;
uniform vec4 u_s;
uniform float u_end;
uniform vec2 u_ptr;
uniform vec2 u_vel;
uniform float u_force;
uniform float u_rad;
uniform float u_scroll;
uniform float u_reveal;
varying float v_spec;
varying float v_shade;
varying float v_a;
varying float v_r;
vec2 curve(float m) {
  float cross = u_c.x + u_c.y * m + u_c.z * sin(6.2832 * (u_c.w * m + u_s.x) - u_time * 0.21 + u_scroll)
    + 0.03 * sin(6.2832 * (2.3 * m + a_r.w) + u_time * 0.33);
  float th = 6.2832 * (u_s.z * m + u_s.w) + u_time * 0.06 + u_scroll * 0.5 + (a_r.z - 0.5) * 0.8;
  float s = a_r.x - 0.5;
  float lock = floor(a_r.w * 16.0) / 16.0;
  float off = u_s.y * (s * (0.34 + 0.66 * cos(th))
    + 0.05 * sin(6.2832 * (1.7 * m + lock * 7.0) + u_time * 0.42)
    + (a_r.y - 0.5) * 0.07 * sin(6.2832 * (3.1 * m + a_r.z)));
  float c = cross + off;
  vec2 p = u_vert > 0.5 ? vec2(c * u_res.x, m * u_res.y) : vec2(m * u_res.x, c * u_res.y);
  vec2 d = p - u_ptr;
  float f = exp(-dot(d, d) / (u_rad * u_rad));
  p += u_vel * f + normalize(d + vec2(0.001, 0.002)) * f * u_force * u_rad * 0.2;
  return p;
}
void main() {
  float m = mix(-0.06 - a_r.y * 0.05, u_end - a_r.z * 0.14, a_t);
  vec2 p = curve(m);
  vec2 q = curve(m + 0.012);
  vec2 t2 = normalize(q - p);
  float th = 6.2832 * (u_s.z * m + u_s.w) + u_time * 0.06 + u_scroll * 0.5;
  float z = (a_r.x - 0.5) * sin(th);
  vec3 T = normalize(vec3(t2, z * 0.9));
  float la = (u_vert > 0.5 ? 0.0 : 1.5708) + 0.5 * sin(u_time * 0.27) + 0.22 * sin(u_time * 0.11 + 1.0);
  vec3 H = normalize(vec3(cos(la), sin(la), 0.5));
  float d1 = dot(T, H) + (a_r.y - 0.5) * 0.14;
  float sn = sqrt(max(0.0, 1.0 - d1 * d1));
  v_spec = pow(sn, 42.0);
  v_shade = (0.38 + 0.62 * sn) * (0.82 + 0.5 * z);
  float grow = smoothstep(0.0, 0.2, u_reveal * 1.45 - a_t - a_r.y * 0.22);
  v_a = smoothstep(0.0, 0.05, a_t) * (1.0 - smoothstep(0.86, 1.0, a_t)) * (0.35 + 0.65 * a_r.y) * grow;
  v_r = a_r.z;
  vec2 clip = (p / u_res) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`

const FRAG = `
precision mediump float;
uniform vec3 u_dark;
uniform vec3 u_mid;
uniform vec3 u_specC;
uniform float u_alpha;
varying float v_spec;
varying float v_shade;
varying float v_a;
varying float v_r;
void main() {
  vec3 col = mix(u_dark, u_mid, v_r) * v_shade + u_specC * v_spec * 0.9;
  float a = v_a * u_alpha;
  gl_FragColor = vec4(col * a, a);
}`

function rng(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

class Layer {
  gl: WebGLRenderingContext
  private prog: WebGLProgram
  private uni: Record<string, WebGLUniformLocation | null> = {}
  private count: number
  constructor(
    private canvas: HTMLCanvasElement,
    private cfg: HairLayerCfg,
  ) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' })
    if (!gl) throw new Error('no webgl')
    this.gl = gl
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link')
    this.prog = prog
    gl.useProgram(prog)
    const { strands, segs, seed } = cfg
    const n = strands * segs * 2
    const ts = new Float32Array(n)
    const rs = new Uint8Array(n * 4)
    const r = rng(seed)
    let o = 0
    for (let i = 0; i < strands; i++) {
      // gaussian-ish spread across the sheet so the edges thin out like real hair
      const across = (r() + r() + r()) / 3
      const r0 = Math.round(across * 255)
      const r1 = Math.round(r() * 255)
      const r2 = Math.round(r() * 255)
      const r3 = Math.round(r() * 255)
      for (let k = 0; k < segs; k++) {
        for (let e = 0; e < 2; e++) {
          ts[o] = (k + e) / segs
          rs[o * 4] = r0
          rs[o * 4 + 1] = r1
          rs[o * 4 + 2] = r2
          rs[o * 4 + 3] = r3
          o++
        }
      }
    }
    this.count = n
    const tb = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, tb)
    gl.bufferData(gl.ARRAY_BUFFER, ts, gl.STATIC_DRAW)
    const at = gl.getAttribLocation(prog, 'a_t')
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 1, gl.FLOAT, false, 0, 0)
    const rb = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, rb)
    gl.bufferData(gl.ARRAY_BUFFER, rs, gl.STATIC_DRAW)
    const ar = gl.getAttribLocation(prog, 'a_r')
    gl.enableVertexAttribArray(ar)
    gl.vertexAttribPointer(ar, 4, gl.UNSIGNED_BYTE, true, 0, 0)
    for (const name of ['u_res', 'u_time', 'u_vert', 'u_c', 'u_s', 'u_end', 'u_ptr', 'u_vel', 'u_force', 'u_rad', 'u_scroll', 'u_reveal', 'u_dark', 'u_mid', 'u_specC', 'u_alpha']) {
      this.uni[name] = gl.getUniformLocation(prog, name)
    }
    gl.uniform3fv(this.uni.u_dark, cfg.dark)
    gl.uniform3fv(this.uni.u_mid, cfg.mid)
    gl.uniform3fv(this.uni.u_specC, cfg.spec)
    gl.uniform1f(this.uni.u_alpha, cfg.alpha)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.disable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 0)
  }
  size(w: number, h: number, dpr: number) {
    const cw = Math.max(1, Math.round(w * dpr))
    const ch = Math.max(1, Math.round(h * dpr))
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw
      this.canvas.height = ch
    }
    this.gl.viewport(0, 0, cw, ch)
  }
  draw(w: number, h: number, time: number, st: { px: number; py: number; vx: number; vy: number; force: number; rad: number; scroll: number; reveal: number }) {
    const { gl, uni, cfg } = this
    const vert = h > w * 1.05
    const f = vert ? cfg.portrait : cfg.landscape
    gl.uniform2f(uni.u_res, w, h)
    gl.uniform1f(uni.u_time, time)
    gl.uniform1f(uni.u_vert, vert ? 1 : 0)
    gl.uniform4f(uni.u_c, f.c0, f.c1, f.amp, f.freq)
    gl.uniform4f(uni.u_s, f.phase, f.thick, f.twistF, f.twistP)
    gl.uniform1f(uni.u_end, f.end)
    gl.uniform2f(uni.u_ptr, st.px, st.py)
    gl.uniform2f(uni.u_vel, st.vx, st.vy)
    gl.uniform1f(uni.u_force, st.force)
    gl.uniform1f(uni.u_rad, st.rad)
    gl.uniform1f(uni.u_scroll, st.scroll)
    gl.uniform1f(uni.u_reveal, st.reveal)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.LINES, 0, this.count)
  }
  lose() {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT)
  }
}

export interface HairOptions {
  dpr: number
  animate: boolean
  layers: [HairLayerCfg, HairLayerCfg]
}

export class HairScene {
  private layers: Layer[] = []
  private raf = 0
  private t0 = 0
  private last = 0
  private w = 1
  private h = 1
  private tx = -9999
  private ty = -9999
  private px = -9999
  private py = -9999
  private vx = 0
  private vy = 0
  private force = 0
  private lastMove = -1e6
  private visible = true
  private dead = false
  private io: IntersectionObserver
  private ro: ResizeObserver

  constructor(
    private host: HTMLElement,
    canvases: [HTMLCanvasElement, HTMLCanvasElement],
    private o: HairOptions,
  ) {
    this.layers = [new Layer(canvases[0], o.layers[0]), new Layer(canvases[1], o.layers[1])]
    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(host)
    this.io = new IntersectionObserver((e) => {
      this.visible = e[e.length - 1].isIntersecting
      if (this.visible) this.kick()
    })
    this.io.observe(host)
    host.addEventListener('pointermove', this.onPointer, { passive: true })
    host.addEventListener('touchstart', this.onTouch, { passive: true })
    host.addEventListener('touchmove', this.onTouch, { passive: true })
    document.addEventListener('visibilitychange', this.onVis)
    this.resize()
    this.kick()
  }

  private at(x: number, y: number, jump: boolean) {
    const r = this.host.getBoundingClientRect()
    this.tx = x - r.left
    this.ty = y - r.top
    if (jump || this.px < -9000) {
      this.px = this.tx
      this.py = this.ty
    }
    this.lastMove = performance.now()
    this.kick()
  }
  private onPointer = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    this.at(e.clientX, e.clientY, false)
  }
  private onTouch = (e: TouchEvent) => {
    const t = e.touches[0]
    if (t) this.at(t.clientX, t.clientY, e.type === 'touchstart')
  }
  private onVis = () => {
    if (!document.hidden) this.kick()
  }

  private resize() {
    const r = this.host.getBoundingClientRect()
    this.w = Math.max(1, r.width)
    this.h = Math.max(1, r.height)
    for (const l of this.layers) l.size(this.w, this.h, this.o.dpr)
    if (!this.o.animate) this.frame(performance.now())
  }

  private kick() {
    if (this.dead || this.raf) return
    if (!this.o.animate) {
      this.frame(performance.now())
      return
    }
    this.last = 0
    this.raf = requestAnimationFrame(this.tick)
  }
  private tick = (now: number) => {
    this.raf = 0
    if (this.dead) return
    this.frame(now)
    if (this.visible && !document.hidden) this.raf = requestAnimationFrame(this.tick)
  }

  private frame(now: number) {
    if (!this.t0) this.t0 = now
    const dt = this.last ? Math.min(now - this.last, 50) : 16
    this.last = now
    const k = 1 - Math.exp(-dt / 80)
    const nx = this.px + (this.tx - this.px) * k
    const ny = this.py + (this.ty - this.py) * k
    const decay = Math.exp(-dt / 460)
    this.vx = this.vx * decay + (nx - this.px) * 0.85
    this.vy = this.vy * decay + (ny - this.py) * 0.85
    const sp = Math.hypot(this.vx, this.vy)
    const max = 150
    if (sp > max) {
      this.vx *= max / sp
      this.vy *= max / sp
    }
    this.px = nx
    this.py = ny
    const want = now - this.lastMove < 1100 ? 1 : 0
    this.force += (want - this.force) * (1 - Math.exp(-dt / 520))
    const time = this.o.animate ? (now - this.t0) / 1000 : 7.3
    const reveal = this.o.animate ? Math.min(1, (now - this.t0) / 1900) : 1
    const ease = 1 - Math.pow(1 - reveal, 3)
    const st = {
      px: this.px,
      py: this.py,
      vx: this.vx,
      vy: this.vy,
      force: this.force,
      rad: Math.max(84, Math.min(170, Math.max(this.w, this.h) * 0.11)),
      scroll: window.scrollY * 0.0022,
      reveal: ease,
    }
    for (const l of this.layers) l.draw(this.w, this.h, time, st)
  }

  destroy() {
    this.dead = true
    cancelAnimationFrame(this.raf)
    this.ro.disconnect()
    this.io.disconnect()
    this.host.removeEventListener('pointermove', this.onPointer)
    this.host.removeEventListener('touchstart', this.onTouch)
    this.host.removeEventListener('touchmove', this.onTouch)
    document.removeEventListener('visibilitychange', this.onVis)
    for (const l of this.layers) l.lose()
  }
}
