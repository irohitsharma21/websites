'use client'
import { useEffect, useRef, type RefObject } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'
import s from './scenes.module.css'

const IMG = images as unknown as Record<string, ImgEntry>

/** Children with data-speed drift at their own rate as the section crosses the screen. */
function useDrift(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-speed]'))
    let raf = 0
    let near = false
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = (vh - r.top) / (vh + r.height) - 0.5
      for (const it of items) {
        const sp = Number(it.dataset.speed)
        const spin = Number(it.dataset.spin ?? 1)
        it.style.transform = `translate3d(0, ${(-p * sp * vh * 0.42).toFixed(1)}px, 0) rotate(${(p * sp * spin * 24).toFixed(2)}deg)`
      }
    }
    const on = () => {
      if (near && !raf) raf = requestAnimationFrame(update)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting
        on()
      },
      { rootMargin: '25% 0px' },
    )
    io.observe(el)
    update()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [ref])
}

const PIECES = [
  { id: 'puff', cls: 'a', speed: 0.9, spin: 1, front: true },
  { id: 'milk-bread', cls: 'b', speed: 0.45, spin: -1, front: false },
  { id: 'fruit-cake', cls: 'c', speed: 1.25, spin: 1, front: true },
  { id: 'bun', cls: 'd', speed: 0.55, spin: -1, front: false },
  { id: 'nankhatai', cls: 'e', speed: 1.4, spin: 1, front: true },
  { id: 'patties', cls: 'f', speed: 0.8, spin: -1, front: true },
]

export function Drift() {
  const ref = useRef<HTMLElement>(null)
  useDrift(ref)
  return (
    <section ref={ref} className={s.drift} aria-labelledby="drift-h">
      <h2 id="drift-h" className={`${s.driftHead} display`}>
        <span>Small</span>
        <span>batches,</span>
        <span>eleven</span>
        <span>a day.</span>
      </h2>
      {PIECES.map((p) => (
        <div key={p.id} className={`${s.piece} ${s[p.cls]}`} data-speed={p.speed} data-spin={p.spin} data-front={p.front} aria-hidden="true">
          <Picture img={IMG[`cut/${p.id}`]} alt="" sizes="(min-width: 900px) 30vw, 62vw" placeholder="none" imgClassName={s.pieceImg} draggable={false} />
        </div>
      ))}
      <p className={s.driftNote}>
        Bread baked once before dawn is old by evening. So we bake four trays at a time and light the oven again when the counter runs low. That is why your puff is hot.
      </p>
    </section>
  )
}

export function Film() {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = video.current
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let loaded = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!loaded) {
            loaded = true
            v.innerHTML = '<source src="/film/dough.webm" type="video/webm"><source src="/film/dough.mp4" type="video/mp4">'
            v.load()
          }
          v.play().catch(() => {})
        } else v.pause()
      },
      { rootMargin: '30% 0px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <section className={s.film} aria-labelledby="film-h">
      <video ref={video} className={s.video} muted loop playsInline preload="none" poster="/film/dough-poster.avif" aria-hidden="true" tabIndex={-1} />
      <div className={s.filmText}>
        <h2 id="film-h" className="display">
          It starts
          <br />
          at 4:30 am.
        </h2>
        <p>Dough that proved all night is shaped by hand. The first trays go in at 5:42.</p>
      </div>
    </section>
  )
}
