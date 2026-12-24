'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { frameById, seriesById, srcSet } from '../content/frames'
import { reducedMotion } from '../lib/fit'
import h from './Hero.module.css'

/** Four posters, one from each series. `fg` is the subject of the picture cut out, so the name sits behind it. */
const SLIDES = [
  { id: 'hands-01', tone: 'dark', pos: '58% 50%', posP: '63% 50%', ny: '33.5%', nyP: '30.5%', flat: false },
  { id: 'offseason-05', tone: 'light', pos: '50% 62%', posP: '21% 50%', ny: '25%', nyP: '44%', flat: false },
  { id: 'before-01', tone: 'dark', pos: '50% 46%', posP: '50% 50%', ny: '36%', nyP: '25%', flat: true },
  { id: 'table-01', tone: 'dark', pos: '50% 70%', posP: '26% 50%', ny: '34%', nyP: '37%', flat: false },
] as const
// a phone shows a tall slice of a wide picture; 120vw keeps it to the 1600 px file
const SIZES = '(max-width: 759px) 120vw, (max-aspect-ratio: 3/2) 150vh, 100vw'
const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect

function Name() {
  let i = 0
  const word = (w: string) => (
    <span className={h.word}>
      {w.split('').map((c) => (
        <span key={i} className={h.ch} style={{ '--i': i++ } as CSSProperties}>
          {c}
        </span>
      ))}
    </span>
  )
  return (
    <span className={h.name} aria-hidden="true">
      {word('IRA')} {word('DHANOA')}
    </span>
  )
}

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const slideEls = useRef<(HTMLDivElement | null)[]>([])
  const [cur, setCur] = useState(0)
  const [under, setUnder] = useState<number | null>(null)
  const [all, setAll] = useState(false)
  const curRef = useRef(0)
  const lock = useRef(false)
  const at = useRef<{ x: number; y: number } | null>(null)
  const last = useRef(0)
  const seen = useRef(true)
  /** Once someone steers the pictures themselves (arrows, or keyboard focus inside), they stop changing on their own. */
  const held = useRef(false)

  const go = useCallback(async (to: number, from?: { x: number; y: number }) => {
    if (lock.current) return
    const n = (to + SLIDES.length) % SLIDES.length
    const el = slideEls.current[n]
    if (n === curRef.current || !el) return
    lock.current = true
    // have both layers of the next poster decoded before the mask opens on it
    await Promise.all([...el.querySelectorAll('img')].map((im) => (im.decode ? im.decode().catch(() => {}) : null)))
    at.current = from ?? null
    setUnder(curRef.current)
    curRef.current = n
    setCur(n)
  }, [])

  // The mask: the next poster opens like an aperture, from the pointer if there is one.
  useIso(() => {
    const el = slideEls.current[cur]
    const box = root.current
    if (!el || !box || under === null) return
    last.current = performance.now()
    const done = () => {
      setUnder(null)
      lock.current = false
    }
    if (reducedMotion()) {
      done()
      return
    }
    const r = box.getBoundingClientRect()
    const x = at.current ? at.current.x - r.left : r.width * (r.width < 760 ? 0.5 : 0.62)
    const y = at.current ? at.current.y - r.top : r.height * 0.52
    const R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 4
    const a = el.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], {
      duration: 1150,
      easing: 'cubic-bezier(0.66, 0, 0.2, 1)',
    })
    a.finished.then(done, done)
    return () => a.cancel()
  }, [cur])

  // Fit the name to the full width of the screen, and bring the other posters in once the first has painted.
  useEffect(() => {
    const box = root.current!
    const fit = () => {
      const name = box.querySelector<HTMLElement>(`.${h.name}`)
      if (!name) return
      const W = box.clientWidth
      const fs = parseFloat(getComputedStyle(name).fontSize)
      const words = [...name.querySelectorAll<HTMLElement>(`.${h.word}`)]
      // the same test the stylesheet uses (a classic scrollbar makes clientWidth narrower than the media-query width)
      const stacked = window.matchMedia('(max-width: 759px)').matches
      const a = words[0].getBoundingClientRect()
      const b = words[words.length - 1].getBoundingClientRect()
      const natural = stacked ? Math.max(...words.map((w) => w.getBoundingClientRect().width)) : b.right - a.left
      if (!natural) return
      const target = stacked ? W - 28 : W * 0.972
      box.style.setProperty('--fs', `${((fs * target) / natural).toFixed(2)}px`)
    }
    fit()
    document.fonts?.ready.then(fit).catch(() => {})
    window.addEventListener('resize', fit)
    const t = window.setTimeout(() => setAll(true), 900)
    last.current = performance.now()
    const io = new IntersectionObserver(([e]) => (seen.current = e.isIntersecting), { threshold: 0.35 })
    io.observe(box)
    const tick = window.setInterval(() => {
      if (held.current || reducedMotion() || document.hidden || !seen.current || lock.current) return
      if (performance.now() - last.current > 5200) go(curRef.current + 1)
    }, 400)
    return () => {
      window.removeEventListener('resize', fit)
      window.clearTimeout(t)
      window.clearInterval(tick)
      io.disconnect()
    }
  }, [go])

  // Depth: the name and the picture drift apart a little as the pointer moves.
  useEffect(() => {
    const box = root.current!
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reducedMotion()) return
    let raf = 0
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    const step = () => {
      x += (tx - x) * 0.09
      y += (ty - y) * 0.09
      box.style.setProperty('--px', x.toFixed(4))
      box.style.setProperty('--py', y.toFixed(4))
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(step) : 0
    }
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect()
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2
      if (!raf) raf = requestAnimationFrame(step)
    }
    box.addEventListener('pointermove', move)
    return () => {
      box.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [])

  const onClick = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a,button')) return
    go(curRef.current + 1, { x: e.clientX, y: e.clientY })
  }

  const f = frameById(SLIDES[cur].id)!
  const sr = seriesById(f.series)!
  return (
    <section
      className={h.hero}
      ref={root}
      onClick={onClick}
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) held.current = true
      }}
      aria-label="Ira Dhanoa, photographer"
    >
      <h1 className="vh">Ira Dhanoa: documentary and portrait photographer in Landour, Mussoorie</h1>
      {SLIDES.map((sl, i) => {
        if (i > 0 && !all) return null
        const fr = frameById(sl.id)!
        return (
          <div
            key={sl.id}
            ref={(el) => {
              slideEls.current[i] = el
            }}
            className={h.slide}
            data-on={i === cur ? '' : undefined}
            data-under={i === under ? '' : undefined}
            data-tone={sl.tone}
            data-first={i === 0 ? '' : undefined}
            data-flat={sl.flat ? '' : undefined}
            style={{ '--pos': sl.pos, '--posP': sl.posP, '--ny': sl.ny, '--nyP': sl.nyP, backgroundColor: fr.color } as CSSProperties}
          >
            <div className={h.layer}>
              <picture>
                <source type="image/avif" srcSet={srcSet(fr, 'avif')} sizes={SIZES} />
                <source type="image/webp" srcSet={srcSet(fr, 'webp')} sizes={SIZES} />
                <img src={`${fr.src}-1080.webp`} alt="" width={fr.w} height={fr.h} decoding={i === 0 ? 'sync' : 'async'} fetchPriority={i === 0 ? 'high' : 'low'} draggable={false} />
              </picture>
            </div>
            <Name />
            <div className={`${h.layer} ${h.fg}`}>
              <img
                src={`/hero/${sl.id}-fg-900.webp`}
                srcSet={`/hero/${sl.id}-fg-900.webp 900w, /hero/${sl.id}-fg-1600.webp 1600w`}
                sizes={SIZES}
                alt=""
                width={fr.w}
                height={fr.h}
                decoding="async"
                fetchPriority="low"
                draggable={false}
              />
            </div>
          </div>
        )
      })}

      <div className={h.meta}>
        <p className={h.role}>
          Documentary and portrait photographer
          <span>Landour, Mussoorie</span>
        </p>
        <div className={h.now}>
          <button
            type="button"
            className={h.open}
            key={f.id}
            data-cursor="Open"
            onClick={() => window.dispatchEvent(new CustomEvent('ira:open', { detail: { id: f.id } }))}
          >
            <span className={h.no}>{f.n}</span>
            <span className={h.ttl}>
              {f.title}
              <small>{sr.name}</small>
            </span>
            <span className="vh">. Open this frame full screen</span>
          </button>
          <div className={h.ctrl}>
            <button type="button" className={h.arrow} onClick={() => ((held.current = true), go(cur - 1))} aria-label="Previous picture">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7" /></svg>
            </button>
            <span className={h.count}>
              <span className="vh">Picture </span>
              {cur + 1}
              <span aria-hidden="true"> / </span>
              <span className="vh"> of </span>
              {SLIDES.length}
            </span>
            <button type="button" className={h.arrow} onClick={() => ((held.current = true), go(cur + 1))} aria-label="Next picture">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
