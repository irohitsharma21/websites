'use client'
// The signature moment: one valley, eight stills from one camera, blended by scroll.
// WebGL does the blend (plus drifting mist, star twinkle, grain); a CSS cross-fade stack is the fallback.
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { useLenis } from '@rohit/kit/smooth-scroll'
import { detectQuality, webglInfo } from '@rohit/kit/quality'
import { pehars, clockLabel } from '../../content/pehars'
import SiteHeader from '../SiteHeader'
import s from './DayScene.module.css'

const N = pehars.length
const INTRO = 0.9 // scroll units before the first note is centred
const END = N - 1 + INTRO + 0.5

// Live extras per still: mist amount/colour, star amount, moon position (uv) for landscape and portrait files.
const LIVE = [
  { mist: 0.95, col: [0.953, 0.863, 0.847], night: 0, moonL: [-1, -1], moonP: [-1, -1] },
  { mist: 1.0, col: [0.953, 0.969, 0.976], night: 0, moonL: [-1, -1], moonP: [-1, -1] },
  { mist: 0.32, col: [0.902, 0.941, 0.961], night: 0, moonL: [-1, -1], moonP: [-1, -1] },
  { mist: 0.26, col: [0.937, 0.906, 0.839], night: 0, moonL: [-1, -1], moonP: [-1, -1] },
  { mist: 0.5, col: [0.906, 0.647, 0.557], night: 0.05, moonL: [-1, -1], moonP: [-1, -1] },
  { mist: 0.55, col: [0.204, 0.278, 0.486], night: 0.8, moonL: [0.775, 0.615], moonP: [0.849, 0.544] },
  { mist: 0.4, col: [0.114, 0.169, 0.329], night: 1, moonL: [-1, -1], moonP: [-1, -1] },
  { mist: 1.0, col: [0.169, 0.235, 0.408], night: 0.85, moonL: [0.2125, 0.505], moonP: [0.135, 0.513] },
]

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const INKS = pehars.map((p) => hexRgb(p.ink))

/** Which still (0–7, fractional while blending) shows at scroll position u. */
function stillAt(u: number) {
  const v = u - INTRO + 0.5
  if (v <= 0) return 0
  const k = Math.floor(v)
  if (k >= N - 1) return N - 1
  return k + smooth(0.62, 1, v - k)
}
const hourAt = (u: number) => (u < INTRO ? 5.5 + 0.5 * (u / INTRO) : 6 + 3 * (u - INTRO))

const VERT = 'attribute vec2 a; varying vec2 vUv; void main(){ vUv = a*0.5+0.5; gl_Position = vec4(a,0.,1.); }'
const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA, uB;
uniform float uMix, uTime, uZoom, uMist, uNight, uHorizon, uGrain, uTexAspect, uPx;
uniform vec2 uCover, uMoonA, uMoonB;
uniform vec3 uMistCol;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y); }
void main(){
  vec2 uv = (vUv-0.5)*uCover + 0.5;
  uv = (uv - vec2(0.5,uHorizon))/uZoom + vec2(0.5,uHorizon);
  vec3 A = texture2D(uA, uv).rgb; vec3 B = texture2D(uB, uv).rgb;
  vec3 c = sqrt(mix(A*A, B*B, uMix));
  float below = uHorizon - uv.y;
  float band = smoothstep(-0.005, 0.04, below) * smoothstep(0.22, 0.09, below) * smoothstep(0.0, 0.28, uv.x) * smoothstep(1.0, 0.72, uv.x);
  vec2 q = vec2(uv.x*uTexAspect*2.6 + uTime*0.011, uv.y*11.0 - uTime*0.002);
  float n = vn(q)*0.6 + vn(q*2.3+7.1)*0.3 + vn(q*5.1+3.7)*0.1;
  c = mix(c, uMistCol, smoothstep(0.46, 0.80, n) * band * uMist * 0.36);
  if (uNight > 0.01) {
    float lum = dot(c, vec3(0.3,0.59,0.11));
    vec2 cell = floor(gl_FragCoord.xy/uPx);
    float tw = 0.5 + 0.5*sin(uTime*(1.2+3.6*hash(cell)) + 6.2832*hash(cell+3.7));
    vec2 asp = vec2(uTexAspect, 1.0);
    float moon = smoothstep(0.035, 0.07, min(distance(uv*asp, uMoonA*asp), distance(uv*asp, uMoonB*asp)));
    c *= 1.0 - uNight * smoothstep(0.03, 0.10, -below) * moon * smoothstep(0.10, 0.34, lum) * tw * 0.7;
  }
  c += (hash(gl_FragCoord.xy + fract(uTime)*91.7) - 0.5) * uGrain;
  gl_FragColor = vec4(c, 1.0);
}`

export default function DayScene() {
  const root = useRef<HTMLElement>(null)
  const lenis = useLenis()
  const lenisRef = useRef(lenis)
  lenisRef.current = lenis

  useEffect(() => {
    const el = root.current
    if (!el) return
    const q = <T extends HTMLElement>(sel: string) => el.querySelector<T>(sel)!
    const stage = q<HTMLElement>('[data-stage]')
    const canvas = q<HTMLCanvasElement>('canvas')
    const stills = Array.from(el.querySelectorAll<HTMLImageElement>('[data-still]'))
    const notes = Array.from(el.querySelectorAll<HTMLElement>('[data-note]'))
    const stops = Array.from(el.querySelectorAll<HTMLButtonElement>('[data-stop]'))
    const intro = q<HTMLElement>('[data-intro]')
    const clock = q<HTMLElement>('[data-clock]')
    const watch = q<HTMLElement>('[data-watch]')
    const bar = q<HTMLElement>('[data-bar]')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const quality = detectQuality()
    const info = webglInfo()
    let glMode = !reduced && quality !== 'low' && info.supported && !info.software
    let portrait = false
    let width = 1280
    let stepPx = 1
    let target = 0
    let cur = 0
    let raf = 0
    let running = false
    let visible = true
    let alive = true
    let lastClock = ''
    let lastIdx = -1
    let frameNo = 0
    el.dataset.ready = '1'

    const pick = () => {
      const src = stills[0].currentSrc || stills[0].src
      const m = /\/(p|l)-0-(\d+)\.webp/.exec(src)
      portrait = m ? m[1] === 'p' : window.innerHeight > window.innerWidth
      width = m ? Number(m[2]) : portrait ? 720 : 1280
    }
    const url = (n: number) => `/valley/${portrait ? 'p' : 'l'}-${n}-${width}.webp`

    // ---------- WebGL
    let gl: WebGLRenderingContext | null = null
    let uni: Record<string, WebGLUniformLocation | null> = {}
    const tex: (WebGLTexture | null)[] = new Array(N).fill(null)
    let loadToken = 0
    const dprCap = quality === 'high' ? 2 : 1.5
    let dpr = 1

    const initGl = () => {
      try {
        gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
        if (!gl) return false
        const mk = (type: number, src: string) => {
          const sh = gl!.createShader(type)!
          gl!.shaderSource(sh, src)
          gl!.compileShader(sh)
          if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(sh) || 'shader')
          return sh
        }
        const p = gl.createProgram()!
        gl.attachShader(p, mk(gl.VERTEX_SHADER, VERT))
        gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FRAG))
        gl.linkProgram(p)
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link')
        gl.useProgram(p)
        const b = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, b)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        const loc = gl.getAttribLocation(p, 'a')
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
        for (const k of ['uA', 'uB', 'uMix', 'uTime', 'uZoom', 'uMist', 'uNight', 'uHorizon', 'uGrain', 'uTexAspect', 'uPx', 'uCover', 'uMoonA', 'uMoonB', 'uMistCol']) uni[k] = gl.getUniformLocation(p, k)
        gl.uniform1i(uni.uA, 0)
        gl.uniform1i(uni.uB, 1)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
        return true
      } catch {
        gl = null
        return false
      }
    }
    const upload = (n: number, img: HTMLImageElement) => {
      if (!gl) return
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (tex[n]) gl.deleteTexture(tex[n])
      tex[n] = t
    }
    const loadImage = (n: number) =>
      new Promise<HTMLImageElement | null>((res) => {
        const img = new Image()
        img.decoding = 'async'
        img.onload = () => res(img)
        img.onerror = () => res(null)
        img.src = url(n)
      })
    const loadAll = async () => {
      const token = ++loadToken
      // nearest to the current position first
      const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => Math.abs(a - stillAt(cur)) - Math.abs(b - stillAt(cur)))
      for (const n of order) {
        if (!alive || token !== loadToken) return
        if (glMode) {
          const img = await loadImage(n)
          if (!alive || token !== loadToken) return
          if (img) upload(n, img)
          if (n === order[0]) canvas.dataset.on = '1'
        } else if (n > 0) {
          const im = stills[n]
          if (im.getAttribute('src') !== url(n)) im.src = url(n)
          await new Promise((r) => setTimeout(r, 60))
        }
      }
    }
    const resizeCanvas = () => {
      if (!gl) return
      dpr = Math.min(window.devicePixelRatio || 1, dprCap)
      const w = Math.round(stage.clientWidth * dpr)
      const h = Math.round(stage.clientHeight * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }
    const draw = (u: number, time: number) => {
      if (!gl) return
      const st = stillAt(u)
      let a = Math.floor(st)
      let b = Math.min(N - 1, a + 1)
      let m = st - a
      if (!tex[a] && tex[b]) { a = b; m = 0 }
      if (!tex[b]) { b = a; m = 0 }
      if (!tex[a]) return
      const ta = portrait ? 1080 / 1920 : 1920 / 1200
      const ca = canvas.width / canvas.height
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex[a])
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, tex[b])
      const A = LIVE[a], B = LIVE[b]
      const mix = (x: number, y: number) => x + (y - x) * m
      gl.uniform1f(uni.uMix, m)
      gl.uniform1f(uni.uTime, time)
      gl.uniform1f(uni.uZoom, 1 + 0.05 * (u / END))
      gl.uniform1f(uni.uMist, mix(A.mist, B.mist))
      gl.uniform1f(uni.uNight, mix(A.night, B.night))
      gl.uniform1f(uni.uHorizon, portrait ? 0.41 : 0.4)
      gl.uniform1f(uni.uGrain, 0.04)
      gl.uniform1f(uni.uTexAspect, ta)
      gl.uniform1f(uni.uPx, Math.max(2, Math.round(2 * dpr)))
      if (ca > ta) gl.uniform2f(uni.uCover, 1, ta / ca)
      else gl.uniform2f(uni.uCover, ca / ta, 1)
      const ma = portrait ? A.moonP : A.moonL, mb = portrait ? B.moonP : B.moonL
      gl.uniform2f(uni.uMoonA, ma[0], ma[1])
      gl.uniform2f(uni.uMoonB, mb[0], mb[1])
      gl.uniform3f(uni.uMistCol, mix(A.col[0], B.col[0]), mix(A.col[1], B.col[1]), mix(A.col[2], B.col[2]))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    // ---------- DOM that follows the clock
    const noteState = new Array(N).fill(-1)
    let introState = -1
    const apply = (u: number) => {
      const st = stillAt(u)
      if (!glMode) {
        const a = Math.floor(st)
        const m = st - a
        for (let i = 0; i < N; i++) {
          const o = i <= a ? 1 : i === a + 1 ? m : 0
          const im = stills[i]
          const vis = i === a || (i === a + 1 && m > 0)
          im.style.opacity = String(o)
          im.style.visibility = vis ? 'visible' : 'hidden'
        }
      }
      for (let k = 0; k < N; k++) {
        const d = u - (INTRO + k)
        const o = Math.round((1 - smooth(0.31, 0.48, Math.abs(d))) * 100) / 100
        const key = o === 0 ? 0 : o * 1000 + Math.round(d * 200)
        if (key === noteState[k]) continue
        noteState[k] = key
        const n = notes[k]
        n.style.opacity = String(o)
        n.style.visibility = o === 0 ? 'hidden' : 'visible'
        n.style.transform = reduced ? 'none' : `translate3d(0,${(-d * 34).toFixed(1)}px,0)`
      }
      const io = Math.round((1 - smooth(0.2, 0.46, u)) * 100) / 100
      if (io !== introState) {
        introState = io
        intro.style.opacity = String(io)
        intro.style.visibility = io === 0 ? 'hidden' : 'visible'
        if (!reduced) intro.style.transform = `translate3d(0,${(-u * 46).toFixed(1)}px,0)`
      }
      const label = clockLabel(hourAt(u))
      if (label !== lastClock) {
        lastClock = label
        clock.textContent = label
      }
      const idx = clamp(Math.round(u - INTRO), 0, N - 1)
      if (idx !== lastIdx) {
        lastIdx = idx
        stops.forEach((b, i) => (i === idx ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')))
      }
      watch.textContent = u < 0.22 ? 'Scroll to move the clock' : pehars[idx].watch
      bar.style.transform = `scaleX(${(clamp((u - INTRO) / (N - 1), 0, 1)).toFixed(4)})`
      const a = Math.floor(st), b2 = Math.min(N - 1, a + 1), t = smooth(0.35, 0.65, st - a)
      const ink = INKS[a].map((c, i) => Math.round(c + (INKS[b2][i] - c) * t))
      stage.style.setProperty('--scene-ink', `rgb(${ink[0]},${ink[1]},${ink[2]})`)
    }

    const measure = () => {
      const total = el.offsetHeight - window.innerHeight
      stepPx = Math.max(1, total / END)
      const top = el.getBoundingClientRect().top
      target = clamp(-top / stepPx, 0, END)
    }
    const onScroll = () => {
      measure()
      if (!glMode) {
        cur = target
        apply(cur)
      } else if (!running) start()
    }
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      frameNo++
      const diff = target - cur
      const moving = Math.abs(diff) > 0.0006
      if (moving) cur += diff * 0.16
      else cur = target
      if (!moving && quality !== 'high' && frameNo % 2) return
      if (moving || frameNo < 3 || lastIdx < 0) apply(cur)
      draw(cur, t / 1000)
    }
    const start = () => {
      if (running || !glMode || !visible || document.hidden) return
      running = true
      raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    const boot = () => {
      pick()
      if (glMode && !gl) glMode = initGl()
      if (glMode) resizeCanvas()
      measure()
      cur = target
      apply(cur)
      loadAll()
      start()
    }
    if (stills[0].complete) boot()
    else stills[0].addEventListener('load', boot, { once: true })

    let wasPortrait: boolean | null = null
    const onResize = () => {
      const before = `${portrait}-${width}`
      pick()
      if (glMode) resizeCanvas()
      if (wasPortrait !== null && before !== `${portrait}-${width}`) loadAll()
      wasPortrait = portrait
      onScroll()
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(stage)
    const onVis = () => (document.hidden ? stop() : start())
    const onLost = (e: Event) => {
      e.preventDefault()
      stop()
      glMode = false
      canvas.removeAttribute('data-on')
      loadAll()
      apply(target)
    }
    canvas.addEventListener('webglcontextlost', onLost)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVis)

    const go = (e: Event) => {
      const k = Number((e.currentTarget as HTMLElement).dataset.stop)
      const y = el.getBoundingClientRect().top + window.scrollY + (INTRO + k) * stepPx
      const l = lenisRef.current
      const screens = Math.abs(y - window.scrollY) / window.innerHeight
      if (l) l.scrollTo(y, { duration: Math.min(4.5, 1.1 + 0.5 * Math.sqrt(screens)), easing: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) })
      else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
    }
    stops.forEach((b) => b.addEventListener('click', go))

    return () => {
      alive = false
      stop()
      io.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      stops.forEach((b) => b.removeEventListener('click', go))
    }
  }, [])

  return (
    <section ref={root} className={s.day} aria-label="A day at Aath Pehar, from dawn to the small hours">
      <link rel="preload" as="image" href="/valley/p-0-720.webp" imageSrcSet="/valley/p-0-720.webp 720w, /valley/p-0-1080.webp 1080w" imageSizes="(max-width: 600px) 68vw, 100vw" media="(orientation: portrait)" fetchPriority="high" />
      <link rel="preload" as="image" href="/valley/l-0-1280.webp" imageSrcSet="/valley/l-0-1280.webp 1280w, /valley/l-0-1920.webp 1920w" imageSizes="100vw" media="(orientation: landscape)" fetchPriority="high" />
      <div className={s.stage} data-stage>
        <div className={s.stills} aria-hidden="true">
          <picture>
            <source media="(orientation: portrait)" srcSet="/valley/p-0-720.webp 720w, /valley/p-0-1080.webp 1080w" sizes="(max-width: 600px) 68vw, 100vw" />
            <img data-still className={s.still} src="/valley/l-0-1280.webp" srcSet="/valley/l-0-1280.webp 1280w, /valley/l-0-1920.webp 1920w" sizes="100vw" alt="" width={1920} height={1200} fetchPriority="high" decoding="sync" />
          </picture>
          {pehars.slice(1).map((p) => (
            <img key={p.id} data-still className={s.still} alt="" decoding="async" style={{ opacity: 0, visibility: 'hidden' }} />
          ))}
        </div>
        <canvas className={s.gl} aria-hidden="true" />
        <SiteHeader variant="scene" />

        <div className={s.copy}>
          <div className={s.intro} data-intro style={{ color: pehars[0].ink }}>
            <h1>One valley, eight watches of the day.</h1>
            <p>
              A fifteen-room hill resort at Sitla, near Mukteshwar, facing the snow line from Trishul to Panchachuli. Scroll, and spend a day here.
            </p>
            <p className={s.introLinks}>
              <Link href="/book/" className={s.primary}>Book a stay</Link>
              <a href="#rooms" className={s.textLink}>Skip the day, see the rooms</a>
            </p>
          </div>
          <ol className={s.notes}>
            {pehars.map((p) => (
              <li key={p.id} className={s.note} data-note style={{ color: p.ink, opacity: 0, visibility: 'hidden' }}>
                <p className={s.when}>{p.name}, {p.watch.toLowerCase()}</p>
                <h2>{p.title}</h2>
                <p className={s.body}>{p.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className={s.foot}>
          <div className={s.time}>
            <p className={s.clock} data-clock aria-hidden="true">5:30 am</p>
            <p className={s.watch} data-watch>Scroll to move the clock</p>
          </div>
          <nav className={s.rail} aria-label="Jump to a time of day">
            <span className={s.track} aria-hidden="true"><span className={s.bar} data-bar /></span>
            <ol>
              {pehars.map((p, i) => (
                <li key={p.id}>
                  <button type="button" data-stop={i} className={s.stop} aria-label={`${p.name}, ${clockLabel(p.hour)}: ${p.title}`}>
                    <span className={s.tick} aria-hidden="true" />
                    <span className={s.stopName} aria-hidden="true">{p.name}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>
    </section>
  )
}
