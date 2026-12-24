// The opening hours as seven locks of hair on a rail. Tuesday, the day the salon is shut, is cut short.
// Drawn as GL lines like the hero: all motion (sway, comb, light) is in the vertex shader.
const DAYS = 7

const VERT = `
attribute float a_t;
attribute vec4 a_r;
attribute float a_d;
uniform vec2 u_res;
uniform float u_time;
uniform float u_shut;
uniform float u_today;
uniform float u_swing;
uniform float u_grow;
uniform vec2 u_ptr;
uniform vec2 u_vel;
uniform float u_force;
varying vec3 v_col;
varying float v_a;
void main() {
  float shut = step(abs(a_d - u_shut), 0.5);
  float today = step(abs(a_d - u_today), 0.5);
  float cell = u_res.x / 7.0;
  float s = a_r.x - 0.5;
  // a clean blunt cut on Tuesday, a soft tapered end on the open days
  float len = mix(0.93 - a_r.y * a_r.y * 0.16 + 0.03 * sin(a_d * 2.7), 0.26 - a_r.y * 0.008, shut);
  float m = a_t * len;
  float full = min(1.0, m / mix(0.16, 0.10, shut));
  float w = cell * (0.13 + 0.50 * smoothstep(0.0, 1.0, full) - 0.22 * smoothstep(0.55, 0.95, m));
  float th = 5.6 * m + a_d * 1.9 + (a_r.z - 0.5) * 0.9 + u_time * 0.05;
  float lock = floor(a_r.w * 9.0) / 9.0;
  float x = s * w * (0.7 + 0.3 * cos(th))
    + cell * 0.035 * sin(9.0 * m + lock * 6.2832 + a_d) * full
    + cell * 0.05 * sin(6.2 * m + a_d * 1.3) * m;
  float hang = m * m;
  x += hang * cell * (0.10 * sin(u_time * 0.9 + a_d * 0.8) + 0.03 * sin(u_time * 2.1 + a_r.y * 5.0));
  x += hang * u_swing * (0.75 + 0.5 * a_r.y);
  vec2 p = vec2((a_d + 0.5) * cell + x, m * u_res.y);
  p.y -= abs(hang * u_swing) * 0.08;
  vec2 d = p - u_ptr;
  float rad = max(52.0, cell * 0.5);
  float f = exp(-dot(d, d) / (rad * rad)) * smoothstep(0.03, 0.3, m);
  p += u_vel * f * 0.8 + normalize(d + vec2(0.001, 0.002)) * f * u_force * rad * 0.2;
  float slope = cos(th) * 0.5 + 0.10 * sin(u_time * 0.5 + a_d);
  float gloss = exp(-pow((m - 0.30 - 0.05 * sin(u_time * 0.4 + a_d * 0.9) - (a_r.y - 0.5) * 0.10 + s * 0.12) / 0.055, 2.0));
  float gloss2 = exp(-pow((m - 0.66 - (a_r.z - 0.5) * 0.12 - s * 0.16) / 0.07, 2.0)) * 0.6;
  float edge = 1.0 - pow(abs(s) * 1.9, 2.0) * 0.55;
  vec3 dark = vec3(0.36, 0.05, 0.05);
  vec3 mid = mix(vec3(0.86, 0.25, 0.12), vec3(1.0, 0.42, 0.22), today);
  v_col = mix(dark, mid, 0.18 + 0.82 * a_r.z) * (0.78 + 0.34 * slope) * edge + vec3(1.0, 0.74, 0.56) * (gloss + gloss2) * (0.42 + 0.5 * a_r.y) * (1.0 - shut * 0.4);
  float grow = smoothstep(0.0, 0.18, u_grow * 1.7 - a_t - a_d * 0.05);
  float tip = mix(1.0 - smoothstep(0.9, 1.0, a_t), 1.0, shut);
  v_a = (0.5 + 0.42 * a_r.y) * grow * tip;
  vec2 c = p / u_res * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`
const FRAG = `
precision mediump float;
varying vec3 v_col;
varying float v_a;
void main() { gl_FragColor = vec4(v_col * v_a, v_a); }`

export interface WeekOptions {
  dpr: number
  animate: boolean
  strands: number
  segs: number
  shut: number
  today: number
}

export class WeekHair {
  private gl: WebGLRenderingContext
  private uni: Record<string, WebGLUniformLocation | null> = {}
  private count: number
  private raf = 0
  private t0 = 0
  private last = 0
  private w = 1
  private h = 1
  private p = { tx: -9999, ty: -9999, x: -9999, y: -9999, vx: 0, vy: 0, force: 0, at: -1e6 }
  private swing = 0
  private vs = 0
  private sy = 0
  private visible = false
  private dead = false
  private io: IntersectionObserver
  private ro: ResizeObserver

  constructor(
    private canvas: HTMLCanvasElement,
    private o: WeekOptions,
  ) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true })
    if (!gl) throw new Error('no webgl')
    this.gl = gl
    const prog = gl.createProgram()!
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader')
      gl.attachShader(prog, sh)
    }
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link')
    gl.useProgram(prog)
    const { strands, segs } = o
    const n = DAYS * strands * segs * 2
    const f = new Float32Array(n * 6)
    let a = 91
    const r = () => {
      a = (a + 0x6d2b79f5) | 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    let q = 0
    for (let i = 0; i < strands; i++) {
      for (let d = 0; d < DAYS; d++) {
        const v = [(r() + r()) / 2, r(), r(), r()]
        for (let k = 0; k < segs; k++)
          for (let e = 0; e < 2; e++) {
            f[q++] = (k + e) / segs
            f[q++] = v[0]
            f[q++] = v[1]
            f[q++] = v[2]
            f[q++] = v[3]
            f[q++] = d
          }
      }
    }
    this.count = n
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW)
    for (const [name, size, off] of [
      ['a_t', 1, 0],
      ['a_r', 4, 4],
      ['a_d', 1, 20],
    ] as const) {
      const at = gl.getAttribLocation(prog, name)
      gl.enableVertexAttribArray(at)
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 24, off)
    }
    for (const u of ['u_res', 'u_time', 'u_shut', 'u_today', 'u_swing', 'u_grow', 'u_ptr', 'u_vel', 'u_force']) this.uni[u] = gl.getUniformLocation(prog, u)
    gl.uniform1f(this.uni.u_shut, o.shut)
    gl.uniform1f(this.uni.u_today, o.today)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(canvas)
    this.io = new IntersectionObserver(
      (e) => {
        this.visible = e[e.length - 1].isIntersecting
        if (this.visible) this.kick()
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    this.io.observe(canvas)
    if (o.animate) {
      canvas.addEventListener('pointermove', this.move, { passive: true })
      canvas.addEventListener('touchmove', this.touch, { passive: true })
      canvas.addEventListener('touchstart', this.touch, { passive: true })
    }
    document.addEventListener('visibilitychange', this.kick)
    this.resize()
  }
  private put(x: number, y: number) {
    const b = this.canvas.getBoundingClientRect()
    const p = this.p
    p.tx = x - b.left
    p.ty = y - b.top
    if (p.x < -9000 || performance.now() - p.at > 1500) {
      p.x = p.tx
      p.y = p.ty
    }
    p.at = performance.now()
    this.kick()
  }
  private move = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') this.put(e.clientX, e.clientY)
  }
  private touch = (e: TouchEvent) => {
    const t = e.touches[0]
    if (t) this.put(t.clientX, t.clientY)
  }
  private resize() {
    this.w = Math.max(1, this.canvas.clientWidth)
    this.h = Math.max(1, this.canvas.clientHeight)
    this.canvas.width = Math.round(this.w * this.o.dpr)
    this.canvas.height = Math.round(this.h * this.o.dpr)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    if (!this.o.animate || this.t0) this.frame(performance.now())
  }
  private kick = () => {
    if (this.dead || this.raf || !this.visible || document.hidden || !this.o.animate) return
    this.last = 0
    this.sy = window.scrollY
    this.raf = requestAnimationFrame(this.tick)
  }
  private tick = (now: number) => {
    this.raf = 0
    if (this.dead) return
    this.frame(now)
    if (this.visible && !document.hidden) this.raf = requestAnimationFrame(this.tick)
  }
  private frame(now: number) {
    const { gl, uni, p, o } = this
    if (!this.t0) this.t0 = now
    const dt = this.last ? Math.min(50, now - this.last) : 16
    this.last = now
    // the page's own movement sets the locks swinging: a damped pendulum pushed by scroll speed
    const dy = window.scrollY - this.sy
    this.sy = window.scrollY
    const s = dt / 1000
    this.vs += (-26 * this.swing - 3.1 * this.vs) * s + Math.max(-60, Math.min(60, dy)) * 1.5 * Math.min(1, this.w / 1100)
    this.swing += this.vs * s
    const k = 1 - Math.exp(-dt / 80)
    const nx = p.x + (p.tx - p.x) * k
    const ny = p.y + (p.ty - p.y) * k
    const decay = Math.exp(-dt / 460)
    p.vx = Math.max(-110, Math.min(110, p.vx * decay + (nx - p.x) * 0.85))
    p.vy = Math.max(-60, Math.min(60, p.vy * decay + (ny - p.y) * 0.4))
    p.x = nx
    p.y = ny
    p.force += ((now - p.at < 1100 ? 1 : 0) - p.force) * (1 - Math.exp(-dt / 520))
    const t = o.animate ? (now - this.t0) / 1000 : 5.2
    const g = o.animate ? Math.min(1, t / 2) : 1
    gl.uniform2f(uni.u_res, this.w, this.h)
    gl.uniform1f(uni.u_time, t)
    gl.uniform1f(uni.u_swing, o.animate ? this.swing : 0)
    gl.uniform1f(uni.u_grow, 1 - Math.pow(1 - g, 3))
    gl.uniform2f(uni.u_ptr, p.x, p.y)
    gl.uniform2f(uni.u_vel, p.vx, p.vy)
    gl.uniform1f(uni.u_force, p.force)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.LINES, 0, this.count)
  }
  destroy() {
    this.dead = true
    cancelAnimationFrame(this.raf)
    this.ro.disconnect()
    this.io.disconnect()
    this.canvas.removeEventListener('pointermove', this.move)
    this.canvas.removeEventListener('touchmove', this.touch)
    this.canvas.removeEventListener('touchstart', this.touch)
    document.removeEventListener('visibilitychange', this.kick)
  }
}

/** Without WebGL: the same seven locks, once, in 2D. */
export function stillWeek(canvas: HTMLCanvasElement, shut: number) {
  const x = canvas.getContext('2d')
  if (!x) return
  const w = (canvas.width = canvas.clientWidth * 2)
  const h = (canvas.height = canvas.clientHeight * 2)
  const cell = w / DAYS
  const cols = ['#7E1B14', '#C7321C', '#F04A32', '#FF6344', '#FFB08F']
  for (let d = 0; d < DAYS; d++)
    for (let i = 0; i < 70; i++) {
      const s = (i + 0.5) / 70 - 0.5
      const cx = (d + 0.5) * cell
      const end = d === shut ? 0.235 : 0.93 - ((i * 7) % 10) * 0.013
      x.strokeStyle = cols[(i * 3 + d) % cols.length]
      x.globalAlpha = 0.85
      x.lineWidth = 1.6
      x.beginPath()
      x.moveTo(cx + s * cell * 0.13, 0)
      x.bezierCurveTo(cx + s * cell * 0.7, h * 0.16, cx + s * cell * 0.5, h * end * 0.7, cx + s * cell * (d === shut ? 0.52 : 0.26) + cell * 0.04, h * end)
      x.stroke()
    }
}
