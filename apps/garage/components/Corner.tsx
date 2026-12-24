'use client'
// The signature scene: one wheel corner, 32 rendered frames from one camera, scrubbed by scroll.
// Hotspots ride on the parts using the per-frame screen positions exported from the same Blender scene.
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { useLenis } from '@rohit/kit/smooth-scroll'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import corner from '@/content/corner.json'
import { parts, sizes, totals, type SizeId } from '@/content/services'
import { estimate, useEstimate } from '@/lib/estimate'
import { JobRow } from './JobRow'
import { Arrow, Down } from './icons'
import s from './Corner.module.css'

const NF = corner.frames
const LAST = NF - 1
const T = { hero: 0.045, apart: 0.36, parts: 0.86, back: 0.965 }
const AT = parts.map((p) => (corner.parts as Record<string, { at: number[][] }>)[p.id].at)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t: number) => t * t * (3 - 2 * t)
const src = (set: string, i: number) => `/seq/${set}/f_${String(i).padStart(3, '0')}.webp`

function frameAt(p: number) {
  if (p <= T.hero) return 0
  if (p < T.apart) return ((p - T.hero) / (T.apart - T.hero)) * LAST
  if (p < T.parts) return LAST
  if (p < T.back) return LAST * (1 - ease((p - T.parts) / (T.back - T.parts)))
  return 0
}

export function Corner() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const rig = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const poster = useRef<HTMLImageElement>(null)
  const spotsWrap = useRef<HTMLDivElement>(null)
  const spots = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(-1)
  const activeRef = useRef(-1)
  const lenis = useLenis()
  const est = useEstimate()
  const sum = totals(est.jobs, est.size, est.pickup)

  useEffect(() => {
    const rootEl = root.current, stageEl = stage.current, heroEl = hero.current, rigEl = rig.current, cv = canvas.current
    if (!rootEl || !stageEl || !heroEl || !rigEl || !cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const reduced = prefersReducedMotion()
    const set = window.innerWidth < 760 ? 's' : 'l'
    const imgs: (HTMLImageElement | null)[] = Array.from({ length: NF }, () => null)
    let S = 0, stageH = 0, wide = false, y0 = 0, hs = 1
    let raf = 0, visible = true, lastP = -1, dirty = true, alive = true, shown = -1

    const measure = () => {
      stageH = stageEl.clientHeight
      wide = window.matchMedia('(min-width: 1000px) and (min-aspect-ratio: 5/4)').matches
      S = rigEl.offsetWidth
      const px = Math.round(S * Math.min(window.devicePixelRatio || 1, 2))
      if (cv.width !== px) {
        cv.width = px
        cv.height = px
      }
      if (wide) {
        hs = 1
        y0 = 0
      } else {
        // the assembled wheel stands on the bottom of the first screen, as large as the copy allows
        const header = rigEl.offsetTop
        const heroBottom = heroEl.offsetTop + heroEl.offsetHeight
        hs = clamp((stageH - heroBottom) / (0.9 * S), 0.72, (window.innerWidth / S) * 1.1)
        y0 = stageH - header - 0.965 * S * hs
      }
      dirty = true
      lastP = -1
    }

    const nearest = (i: number) => {
      for (let d = 0; d < NF; d++) {
        const a = imgs[i - d] ?? imgs[i + d]
        if (a) return a
      }
      return null
    }
    const draw = (f: number) => {
      const i0 = Math.floor(f)
      const a = nearest(i0)
      if (!a) return
      ctx.clearRect(0, 0, cv.width, cv.height)
      ctx.globalAlpha = 1
      ctx.drawImage(a, 0, 0, cv.width, cv.height)
      const frac = f - i0
      const b = imgs[i0 + 1]
      if (frac > 0.04 && b && a === imgs[i0]) {
        ctx.globalAlpha = frac
        ctx.drawImage(b, 0, 0, cv.width, cv.height)
        ctx.globalAlpha = 1
      }
      if (shown < 0 && poster.current) poster.current.style.visibility = 'hidden'
      shown = f
    }

    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const r = rootEl.getBoundingClientRect()
      const p = clamp(-r.top / Math.max(1, r.height - stageH))
      if (p === lastP && !dirty) return
      lastP = p
      dirty = false
      let f = frameAt(p)
      if (reduced) f = p > 0.2 && p < T.parts + 0.03 ? LAST : 0
      draw(f)

      const e = ease(clamp(p / 0.13))
      const ho = 1 - clamp(p / 0.06)
      heroEl.style.opacity = String(ho)
      heroEl.style.transform = `translate3d(0, ${(-p * stageH * 1.6).toFixed(1)}px, 0)`
      heroEl.style.visibility = ho <= 0 ? 'hidden' : 'visible'
      rigEl.style.transform = wide
        ? `translate3d(${((1 - e) * -S * 0.03).toFixed(1)}px, 0, 0)`
        : `translate3d(0, ${(y0 * (1 - e)).toFixed(1)}px, 0) scale(${(hs + (1 - hs) * e).toFixed(4)})`

      const fi = Math.min(NF - 2, Math.floor(f))
      const ft = f - fi
      for (let k = 0; k < AT.length; k++) {
        const el = spots.current[k]
        if (!el) continue
        const a = AT[k][fi], b = AT[k][fi + 1]
        el.style.transform = `translate3d(${((a[0] + (b[0] - a[0]) * ft) * S).toFixed(1)}px, ${((a[1] + (b[1] - a[1]) * ft) * S).toFixed(1)}px, 0)`
      }
      const so = clamp((f - (LAST - 7)) / 5)
      if (spotsWrap.current) {
        spotsWrap.current.style.opacity = String(so)
        spotsWrap.current.style.visibility = so < 0.02 ? 'hidden' : 'visible'
      }
      const ph = p < T.apart - 0.07 ? -1 : p >= T.parts ? 8 : clamp(Math.floor(((p - T.apart) / (T.parts - T.apart)) * 8), 0, 7)
      if (ph !== activeRef.current) {
        activeRef.current = ph
        setActive(ph)
      }
    }

    const load = (i: number) =>
      new Promise<void>((res) => {
        const im = new Image()
        im.decoding = 'async'
        im.onload = () => {
          const done = () => {
            if (!alive) return res()
            imgs[i] = im
            dirty = true
            res()
          }
          if (im.decode) im.decode().then(done, done)
          else done()
        }
        im.onerror = () => res()
        im.src = src(set, i)
      })
    const loadAll = async () => {
      await load(0)
      await load(LAST)
      const rest = Array.from({ length: NF - 2 }, (_, i) => i + 1)
      const workers = Array.from({ length: 3 }, async () => {
        while (rest.length && alive) await load(rest.shift() as number)
      })
      await Promise.all(workers)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stageEl)
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
    })
    io.observe(rootEl)
    raf = requestAnimationFrame(tick)
    void loadAll()
    document.fonts?.ready.then(measure).catch(() => {})
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  const go = useCallback(
    (index: number) => {
      const el = root.current
      const st = stage.current
      if (!el || !st) return
      const p = index >= 8 ? T.back + 0.01 : T.apart + ((index + 0.5) / 8) * (T.parts - T.apart)
      const top = el.getBoundingClientRect().top + window.scrollY + p * (el.offsetHeight - st.clientHeight)
      if (lenis) lenis.scrollTo(top, { duration: 1.1 })
      else window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    },
    [lenis],
  )

  const part = active >= 0 && active < 8 ? parts[active] : null

  return (
    <section ref={root} className={s.scene} aria-label="One wheel corner, part by part">
      <div ref={stage} className={s.stage}>
        <div ref={hero} className={s.hero}>
          <h1 className={`display ${s.h1}`}>
            Every
            <br className={s.brWide} /> part
            <br className={s.brNarrow} /> has
            <br className={s.brWide} /> a price.
          </h1>
          <p className={s.lede}>
            Girari Garage, Sector 63, Noida. Scroll, and this wheel corner comes apart on the workshop floor. Every part shows the job and what it costs for your car.
          </p>
          <div className={s.heroRow}>
            <Link href="/estimate/" className="btn">
              Build an estimate <Arrow />
            </Link>
            <span className={s.cue}>
              <Down /> Scroll to take it apart
            </span>
          </div>
        </div>

        <div ref={rig} className={s.rig}>
          <img
            ref={poster}
            className={s.poster}
            src="/seq/s/f_000.webp"
            srcSet="/seq/s/f_000.webp 640w, /seq/l/f_000.webp 1000w"
            sizes="(min-width: 1000px) 56vw, 100vw"
            width={1000}
            height={1000}
            alt="A car's front wheel corner standing on a concrete floor: tyre, alloy wheel, a red brake caliper behind the spokes and a red coil spring above"
            fetchPriority="high"
            decoding="async"
          />
          <canvas ref={canvas} className={s.canvas} aria-hidden />
          <div ref={spotsWrap} className={s.spots}>
            {parts.map((p, k) => (
              <button
                key={p.id}
                ref={(el) => {
                  spots.current[k] = el
                }}
                type="button"
                className={s.spot}
                data-on={active === k}
                data-flip={k >= 5}
                onClick={() => go(k)}
                aria-label={`${p.name}: ${p.service}`}
                aria-current={active === k ? 'true' : undefined}
              >
                <span className={s.dot} />
                <span className={s.tag}>{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={s.panel} data-on={active >= 0} aria-live="polite">
          <div className={s.rail} role="group" aria-label="Parts">
            {parts.map((p, k) => (
              <button key={p.id} type="button" className={s.tick} data-state={k === active ? 'on' : k < active ? 'done' : 'todo'} onClick={() => go(k)} aria-label={p.name} aria-current={k === active ? 'true' : undefined} />
            ))}
          </div>
          {part ? (
            <div className={s.card} key={part.id}>
              <div className={s.head}>
                <h2 className={`display ${s.name}`}>{part.name}</h2>
                <label className={s.size}>
                  <span className={s.sizeLabel}>Car</span>
                  <select value={est.size} onChange={(e) => estimate.setSize(e.target.value as SizeId)} aria-label="Car size">
                    {sizes.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.short}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <p className={s.symptom}>{part.symptom}</p>
              <ul className={s.jobs}>
                {part.jobs.map((j) => (
                  <li key={j.id}>
                    <JobRow job={j} size={est.size} on={est.jobs.includes(j.id)} dense />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className={s.card} key="back">
              <div className={s.head}>
                <h2 className={`display ${s.name}`}>Back together</h2>
              </div>
              <p className={s.symptom} data-keep>
                Every bolt torqued to the maker&rsquo;s figure, a 3 km test drive, a wash. Then, if you want it, the part of the job you can see: detailing.
              </p>
              <a href="#detailing" className={s.onward}>
                Detailing prices <Down />
              </a>
            </div>
          )}
          <Link href="/estimate/" className={s.bar} data-on={sum.lines.length > 0}>
            <span className={s.barText}>
              {sum.lines.length > 0 ? (
                <>
                  <b>
                    {sum.lines.length} {sum.lines.length === 1 ? 'job' : 'jobs'}
                  </b>{' '}
                  in your estimate
                </>
              ) : (
                <>Tap a job to start an estimate</>
              )}
            </span>
            <span className={s.barSum}>
              {sum.lines.length > 0 ? <span className="num">{formatINR(sum.total)}</span> : 'Open'}
              <Arrow />
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
