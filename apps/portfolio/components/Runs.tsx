'use client'
import { useEffect, useRef, type CSSProperties, type FocusEvent, type MouseEvent } from 'react'
import { frameById, frames, srcSet, type SeriesId } from '../content/frames'
import { reducedMotion } from '../lib/fit'
import r from './Runs.module.css'

/** Each series is one pinned run: big pictures travel one way as you scroll, the title in giant type travels the other. */
const RUNS: { id: SeriesId; lines: string[]; years: string; line: string; pics: string[] }[] = [
  { id: 'offseason', lines: ['Off-', 'season'], years: '2021–2026', line: 'Hill towns between the last tourist and the first snow.', pics: ['offseason-05', 'offseason-01', 'offseason-03', 'offseason-02', 'offseason-08'] },
  { id: 'hands', lines: ['Hands', 'at work'], years: '2022–2026', line: 'Workshops where things are still made by hand. No faces, by agreement.', pics: ['hands-06', 'hands-01', 'hands-03', 'hands-02', 'hands-05'] },
  { id: 'before', lines: ['Before the', 'ceremony'], years: '2023–2026', line: 'The hours of a wedding that nobody poses for.', pics: ['before-06', 'before-05', 'before-04', 'before-01', 'before-07'] },
  { id: 'table', lines: ['On the', 'table'], years: '2020–2026', line: 'Still lifes from the kitchen and the east window.', pics: ['table-01', 'table-08', 'table-07', 'table-03', 'table-05'] },
]

export default function Runs() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = root.current!
    if (reducedMotion()) {
      // Still rows you scroll sideways. Only fit each title to the width of the screen.
      const fitOnly = () => {
        for (const t of box.querySelectorAll<HTMLElement>('[data-title]')) {
          t.style.fontSize = ''
          const fs = parseFloat(getComputedStyle(t).fontSize)
          const w = t.scrollWidth
          const room = box.clientWidth - 2 * (parseFloat(getComputedStyle(t).marginLeft) || 0)
          if (w) t.style.fontSize = `${Math.min((fs * room) / w, box.clientWidth * 0.235).toFixed(1)}px`
        }
      }
      fitOnly()
      document.fonts?.ready.then(fitOnly).catch(() => {})
      window.addEventListener('resize', fitOnly)
      return () => window.removeEventListener('resize', fitOnly)
    }
    const runs = [...box.querySelectorAll<HTMLElement>('[data-run]')].map((el) => ({
      el,
      track: el.querySelector<HTMLElement>('[data-track]')!,
      title: el.querySelector<HTMLElement>('[data-title]')!,
      travel: 0,
      slide: 0,
      x: 0,
      p: 0,
      first: true,
    }))
    let raf = 0
    let vh = window.innerHeight
    const measure = () => {
      vh = window.innerHeight
      const vw = box.clientWidth
      for (const o of runs) {
        o.el.dataset.live = ''
        // the title fills the width: set its size from its own measured width
        const fs = parseFloat(getComputedStyle(o.title).fontSize)
        const w = o.title.scrollWidth
        if (w) o.title.style.fontSize = `${Math.min((fs * vw * 0.95) / w, vw * 0.235).toFixed(1)}px`
        o.travel = Math.max(0, o.track.scrollWidth - vw)
        o.slide = vw * 0.78
        o.el.style.setProperty('--travel', `${Math.round(o.travel)}px`)
      }
      kick()
    }
    const step = () => {
      raf = 0
      let moving = false
      for (const o of runs) {
        const rect = o.el.getBoundingClientRect()
        if (rect.bottom < -vh || rect.top > vh * 2) continue
        const total = Math.max(1, rect.height - vh)
        const t = Math.min(1, Math.max(0, -rect.top / total))
        // a little of the run already plays while the section rises into view
        const lead = Math.min(1, Math.max(0, 1 - rect.top / vh)) * 0.08
        const target = Math.min(1, t * 0.92 + lead)
        o.p = o.first ? target : o.p + (target - o.p) * 0.12
        o.first = false
        if (Math.abs(target - o.p) > 0.0004) moving = true
        else o.p = target
        o.track.style.transform = `translate3d(${(-o.p * o.travel).toFixed(1)}px,0,0)`
        // the title is whole as the run begins, then leaves to the right while the pictures cross it to the left
        o.title.style.transform = `translate3d(${((o.p - 0.1) * o.slide).toFixed(1)}px,0,0)`
      }
      if (moving) raf = requestAnimationFrame(step)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step)
    }
    measure()
    document.fonts?.ready.then(measure).catch(() => {})
    const ro = new ResizeObserver(measure)
    ro.observe(box)
    window.addEventListener('scroll', kick, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', kick)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Keyboard: tabbing to a tile that is still off to the side moves the page to the point in the run where it is centred.
  const onFocus = (e: FocusEvent<HTMLAnchorElement>) => {
    const tile = e.currentTarget
    const run = tile.closest<HTMLElement>('[data-run]')
    const track = tile.parentElement
    if (!run || !track || run.dataset.live === undefined) return
    const pin = track.parentElement
    if (pin) pin.scrollLeft = 0
    const vw = run.clientWidth
    const now = tile.getBoundingClientRect()
    if (now.right > 96 && now.left < vw - 96) return // already in view (a click, or the next tile along)
    const travel = Math.max(1, track.scrollWidth - vw)
    const p = Math.min(1, Math.max(0, (tile.offsetLeft + tile.offsetWidth / 2 - vw / 2) / travel))
    const t = Math.min(1, Math.max(0, (p - 0.08) / 0.92))
    // after the browser has done its own scrolling for the focus
    window.setTimeout(() => {
      const top = run.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: top + t * (run.offsetHeight - window.innerHeight), behavior: 'instant' as ScrollBehavior })
    }, 0)
  }

  const open = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    window.dispatchEvent(new CustomEvent('ira:open', { detail: { id, el: e.currentTarget.querySelector('img') } }))
  }

  return (
    <div className={r.runs} ref={root}>
      {RUNS.map((run) => {
        const count = frames.filter((f) => f.series === run.id).length
        return (
          <section key={run.id} className={r.run} data-run aria-labelledby={`run-${run.id}`}>
            <div className={r.pin}>
              <h2 className={r.giant} id={`run-${run.id}`} data-title>
                {run.lines.map((l, i) => (
                  <span key={l}>
                    {l}
                    {i < run.lines.length - 1 && !l.endsWith('-') ? ' ' : ''}
                  </span>
                ))}
              </h2>
              <div className={r.track} data-track>
                {run.pics.map((id, i) => {
                  const f = frameById(id)!
                  const ar = f.w / f.h
                  const sizes = `(max-width: 759px) ${Math.round(46 * ar)}vh, ${Math.round(56 * ar)}vh`
                  return (
                    <a
                      key={id}
                      href={`/?f=${id}`}
                      className={r.tile}
                      style={{ '--ar': ar.toFixed(4), backgroundColor: f.color } as CSSProperties}
                      data-cursor="Open"
                      aria-label={`Frame ${f.n}, ${f.title}. Open full screen.`}
                      onClick={(e) => open(e, id)}
                      onFocus={onFocus}
                    >
                      <picture>
                        <source type="image/avif" srcSet={srcSet(f, 'avif')} sizes={sizes} />
                        <source type="image/webp" srcSet={srcSet(f, 'webp')} sizes={sizes} />
                        <img src={`${f.src}-640.webp`} alt={f.alt} width={f.w} height={f.h} loading="lazy" decoding="async" draggable={false} />
                      </picture>
                      <span className={r.no} aria-hidden="true">
                        {f.n}
                      </span>
                      {i === run.pics.length - 1 && <span className="vh"> Last of this run.</span>}
                    </a>
                  )
                })}
              </div>
              <p className={r.info}>
                <span>{run.line}</span>
                <span className={r.years}>
                  {run.years} · {count} frames
                </span>
              </p>
            </div>
          </section>
        )
      })}
    </div>
  )
}
