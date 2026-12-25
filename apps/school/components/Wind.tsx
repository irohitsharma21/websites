'use client'
import { useEffect, useRef } from 'react'
import { useMounted } from '@/lib/mounted'

/**
 * Wind in the leaves. The tree picture beside it is drawn again on a small WebGL canvas that bends the crown and lets the
 * leaves flutter; trunks, children and bicycles below `from` stay still. The plain picture stays until the first frame is
 * ready, and is all there is without WebGL or with reduced motion.
 */
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'
const FRAG = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform float s,a,lo,hi;
float n(vec2 q){return sin(q.x)*sin(q.y);}
void main(){vec2 u=vec2(v.x,1.-v.y);float k=smoothstep(lo,hi,u.y);
float gust=.55+.45*sin(s*.43+u.x*3.);
vec2 d=vec2(sin(s*1.05+u.x*7.+u.y*5.)*.9+sin(s*2.1+u.y*17.+u.x*11.)*.35,sin(s*1.35+u.x*13.)*.35)*k;
vec2 f=vec2(n(vec2(u.x*150.*a+s*2.9,u.y*150.-s*1.7)),n(vec2(u.y*131.+s*2.3,u.x*139.*a-s*3.1)))*.62*k;
d=(d*1.05+f)*gust*.00165;d.x/=a;gl_FragColor=texture2D(t,u+d);}`

export function Wind({ from = 0.7, to = 0.52 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const on = useMounted()
  useEffect(() => {
    const cv = ref.current
    const img = cv?.parentElement?.querySelector('img')
    if (!cv || !img || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let last = 0
    let seen = true
    let gl: WebGLRenderingContext | null = null
    let dead = false
    let time: WebGLUniformLocation | null = null
    const draw = (now: number) => {
      raf = seen && !document.hidden && !dead ? requestAnimationFrame(draw) : 0
      if (!gl || now - last < 30) return
      last = now
      gl.uniform1f(time, now / 1000)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const wake = () => {
      if (!raf && gl && seen && !document.hidden) raf = requestAnimationFrame(draw)
    }
    const start = async () => {
      try {
        await img.decode()
      } catch {
        return
      }
      if (dead || !img.naturalWidth) return
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
      if (!gl) return
      const g = gl
      const w = Math.min(img.naturalWidth, Math.round(cv.clientWidth * Math.min(devicePixelRatio, 1.5)))
      cv.width = w
      cv.height = Math.round((w * img.naturalHeight) / img.naturalWidth)
      g.viewport(0, 0, cv.width, cv.height)
      const prog = g.createProgram()!
      for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) {
        const sh = g.createShader(type)!
        g.shaderSource(sh, src)
        g.compileShader(sh)
        g.attachShader(prog, sh)
      }
      g.linkProgram(prog)
      if (!g.getProgramParameter(prog, g.LINK_STATUS)) return
      g.useProgram(prog)
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
      g.enableVertexAttribArray(0)
      g.bindAttribLocation(prog, 0, 'p')
      g.vertexAttribPointer(g.getAttribLocation(prog, 'p'), 2, g.FLOAT, false, 0, 0)
      g.bindTexture(g.TEXTURE_2D, g.createTexture())
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]] as const) g.texParameteri(g.TEXTURE_2D, k, v)
      try {
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img)
      } catch {
        return
      }
      time = g.getUniformLocation(prog, 's')
      g.uniform1f(g.getUniformLocation(prog, 'a'), img.naturalWidth / img.naturalHeight)
      g.uniform1f(g.getUniformLocation(prog, 'lo'), from)
      g.uniform1f(g.getUniformLocation(prog, 'hi'), to)
      last = 0
      draw(performance.now())
      cv.dataset.on = ''
      cv.parentElement?.setAttribute('data-wind', '')
    }
    const lost = (e: Event) => {
      e.preventDefault()
      dead = true
      cv.parentElement?.removeAttribute('data-wind')
      delete cv.dataset.on
    }
    cv.addEventListener('webglcontextlost', lost)
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      wake()
    })
    io.observe(cv)
    document.addEventListener('visibilitychange', wake)
    // After the page has settled: the still picture is complete on its own.
    const idle = window.setTimeout(start, 1700)
    return () => {
      dead = true
      clearTimeout(idle)
      io.disconnect()
      document.removeEventListener('visibilitychange', wake)
      cv.removeEventListener('webglcontextlost', lost)
      if (raf) cancelAnimationFrame(raf)
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [on, from, to])
  return on ? <canvas ref={ref} aria-hidden="true" /> : null
}
