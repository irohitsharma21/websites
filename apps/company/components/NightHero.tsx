'use client'
import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { cities, cityById, formatHours, points, route, serviceNames } from '@/content/network'
import { drawNight, fitView, pathLengths, type View } from '@/lib/nightmap'
import ui from './ui.module.css'
import s from './NightHero.module.css'

const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`)

const via = (names: string[]) => (names.length > 4 ? `${names.slice(0, 3).join(', ')} and ${names.length - 3} more cities` : list(names))

/** A number that runs to its new value instead of jumping. */
function useCount(target: number, ms = 800) {
  const [v, setV] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setV(target)
      from.current = target
      return
    }
    const a = from.current
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms)
      const e = 1 - Math.pow(1 - p, 3)
      const val = a + (target - a) * e
      from.current = val
      setV(val)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return v
}

function Word({ text, size, height }: { text: string; size: number; height: number }) {
  return (
    <svg viewBox={`0 0 1000 ${height}`} preserveAspectRatio="none" focusable="false">
      <text x="0" y={height - 2} fontSize={size} textLength="1000" lengthAdjust="spacingAndGlyphs">
        {text}
      </text>
    </svg>
  )
}

export default function NightHero({ children, after }: { children: ReactNode; after?: ReactNode }) {
  const [from, setFrom] = useState('faridabad')
  const [to, setTo] = useState('kanpur')
  const r = useMemo(() => route(from, to), [from, to])
  const heroRef = useRef<HTMLElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const geo = useRef<{ view: View; w: number; h: number }>({ view: { cx: 0, cy: 0, k: 1 }, w: 0, h: 0 })
  const live = useRef<{ route: string[] | null; from: string; to: string; launch: number; first: boolean; hover: string | null }>({ route: r ? r.path : null, from, to, launch: 0, first: true, hover: null })

  useEffect(() => {
    const l = live.current
    l.route = r ? r.path : null
    l.from = from
    l.to = to
    // The first consignment leaves once the network has come on; later ones leave at once.
    l.launch = performance.now() + (l.first ? 1700 : 0)
    l.first = false
  }, [r, from, to])

  useEffect(() => {
    const hero = heroRef.current!
    const stage = stageRef.current!
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const font = getComputedStyle(canvas).fontFamily
    const start = performance.now()
    let raf = 0
    let visible = true
    let w = 0
    let h = 0
    let dpr = 1

    function frame(now: number) {
      raf = 0
      const l = live.current
      const t = (now - start) / 1000
      let lit = 1
      let head: number | null = null
      if (l.route && !reduce) {
        const acc = pathLengths(l.route)
        const total = acc[acc.length - 1]
        const dur = 900 + total * 2.4
        const e = (now - l.launch) / dur
        if (e < 0) lit = 0
        else if (e < 1) {
          lit = 1 - Math.pow(1 - e, 3)
          head = lit
        } else {
          const loop = 2600 + total * 9
          const u = ((now - l.launch - dur) % loop) / (loop - 900)
          head = u <= 1 ? u : null
        }
      }
      drawNight({
        ctx: ctx!,
        w,
        h,
        dpr,
        view: geo.current.view,
        t: reduce ? 7.3 : t,
        intro: reduce ? 1 : Math.min(1, t / 1.9),
        route: l.route,
        lit,
        head,
        from: l.from,
        to: l.to,
        hover: l.hover,
        labels: w < 700 ? 'hubs' : 'all',
        font,
        labelPx: w < 700 ? 11.5 : 13,
        movers: true,
      })
      if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(frame)
    }
    function size() {
      const hr = hero.getBoundingClientRect()
      const sr = stage.getBoundingClientRect()
      w = Math.round(hr.width)
      h = Math.round(hr.height)
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      geo.current = { view: fitView({ x: sr.left - hr.left, y: sr.top - hr.top, w: sr.width, h: sr.height }, w, h), w, h }
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const ro = new ResizeObserver(size)
    ro.observe(hero)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(frame)
    })
    io.observe(hero)
    const onVis = () => {
      if (!document.hidden && !raf) raf = requestAnimationFrame(frame)
    }
    document.addEventListener('visibilitychange', onVis)
    // Reduced motion: no loop, so redraw when the choice changes.
    const again = window.setInterval(() => {
      if (reduce && !raf) raf = requestAnimationFrame(frame)
    }, 400)
    return () => {
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.clearInterval(again)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  function nearest(e: MouseEvent<HTMLCanvasElement>): string | null {
    const rect = e.currentTarget.getBoundingClientRect()
    const { view, w, h } = geo.current
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    let best: string | null = null
    let bd = 30 * 30
    for (const c of cities) {
      const px = (points[c.id][0] - view.cx) * view.k + w / 2
      const py = (points[c.id][1] - view.cy) * view.k + h / 2
      const d = (px - x) ** 2 + (py - y) ** 2
      if (d < bd) {
        bd = d
        best = c.id
      }
    }
    return best
  }

  const km = useCount(r ? r.km : 0)
  const hours = useCount(r ? r.driving : 0)
  const dest = cityById[to]
  const origin = cityById[from]

  return (
    <section className={s.hero} ref={heroRef}>
      <canvas
        ref={canvasRef}
        className={s.canvas}
        role="img"
        aria-label={`The Uttarpath network at night: ${cities.length} cities from Amritsar to Varanasi. The lane from ${origin.name} to ${dest.name} is lit.`}
        onClick={(e) => {
          const id = nearest(e)
          if (id && id !== from) setTo(id)
        }}
        onMouseMove={(e) => {
          const id = nearest(e)
          live.current.hover = id
          e.currentTarget.style.cursor = id ? 'pointer' : ''
        }}
        onMouseLeave={() => {
          live.current.hover = null
        }}
      />
      <div className={`${ui.frame} ${s.grid}`}>
        <div className={s.intro}>{children}</div>
        <div className={s.word} aria-hidden="true">
          <span className={s.wordOne}>
            <Word text="UTTARPATH" size={172} height={124} />
          </span>
          <span className={s.wordTwo}>
            <Word text="UTTAR" size={308} height={220} />
            <Word text="PATH" size={378} height={270} />
          </span>
        </div>
        <div className={s.stage} ref={stageRef} />
        <div className={s.plan}>
          <div className={s.pickers}>
            <div className={ui.field}>
              <label htmlFor="hero-from">From</label>
              <select id="hero-from" className={ui.input} value={from} onChange={(e) => setFrom(e.target.value)}>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className={s.swap}
              onClick={() => {
                setFrom(to)
                setTo(from)
              }}
              aria-label="Swap From and To"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M2 6h13M11 2l4 4-4 4M16 12H3M7 8l-4 4 4 4" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </button>
            <div className={ui.field}>
              <label htmlFor="hero-to">To</label>
              <select id="hero-to" className={ui.input} value={to} onChange={(e) => setTo(e.target.value)}>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={s.readout}>
            {r ? (
              <>
                <dl className={s.facts}>
                  <div>
                    <dt>Typical transit</dt>
                    <dd className={s.hot}>{r.transit}</dd>
                  </div>
                  <div>
                    <dt>By road</dt>
                    <dd>
                      {Math.round(km).toLocaleString('en-IN')}
                      <small> km</small>
                    </dd>
                  </div>
                  <div>
                    <dt>Driving</dt>
                    <dd>
                      {formatHours(Math.round(hours * 2) / 2).replace('about ', '')}
                    </dd>
                  </div>
                </dl>
                <p className={s.via} aria-live="polite">
                  {origin.name} to {dest.name}
                  {r.path.length > 2 ? <>, via {via(r.path.slice(1, -1).map((id) => cityById[id].name))}</> : <>, a direct lane</>}. {dest.name} is a{' '}
                  {dest.hub ? 'hub' : 'depot'} for {list(dest.services.map((v) => serviceNames[v].toLowerCase()))}.
                </p>
              </>
            ) : (
              <p className={s.via} aria-live="polite">
                Choose two different cities to light the lane.
              </p>
            )}
          </div>
          {after}
        </div>
      </div>
      <p className={s.hint}>Tap any city on the map to send a consignment there.</p>
    </section>
  )
}
