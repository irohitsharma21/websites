'use client'
// The first screen: four pendants hang from the top edge, swaying, in front of the name painted on the wall.
// Tap a lamp (or pull it with the pointer) and it clicks on: a pool of light finds the letters behind it.
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { usePrefersReducedMotion } from '@rohit/kit/reduced-motion'
import imagesJson from '@/content/images.json'
import { bySlug } from '@/content/lamps'
import { useShop } from '@/lib/shop'
import { Arrow } from './icons'
import s from './poster.module.css'

const images = imagesJson as unknown as Record<string, ImgEntry>
const HANG = [
  { slug: 'ghanti', sizes: '(min-width: 900px) 13vw, 34vw' },
  { slug: 'chatai', sizes: '(min-width: 900px) 27vw, 66vw' },
  { slug: 'teen', sizes: '(min-width: 900px) 21vw, 50vw' },
  { slug: 'jharokha', sizes: '(min-width: 900px) 11vw, 26vw' },
]
const WORDS = ['PEELI', 'BATTI']
const ORDER = [2, 0, 3, 1] // globes, bell, lantern, then the big cane dome
let opened = false // the opening show plays once per page load

export function Poster() {
  const { isLit: isOn, toggle, lit, allOff, turnOn, ready } = useShop()
  const reduced = usePrefersReducedMotion()
  const [arrived, setArrived] = useState(() => HANG.map(() => false))
  const isLit = (slug: string) => isOn(slug) && arrived[HANG.findIndex((h) => h.slug === slug)]
  const root = useRef<HTMLElement>(null)
  const arms = useRef<(HTMLDivElement | null)[]>([])
  const sim = useRef(HANG.map((_, i) => ({ a: (i % 2 ? 1 : -1) * (2.4 + (3 - i) * 0.5), v: 0, push: 0 })))

  // The opening: the shop's four hanging lamps come on by themselves, one after another.
  useEffect(() => {
    if (!ready) return
    if (opened || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (!opened) turnOn(HANG.map((h) => h.slug))
      opened = true
      setArrived(HANG.map(() => true))
      return
    }
    opened = true
    turnOn(HANG.map((h) => h.slug))
    const timers = ORDER.map((lamp, k) =>
      window.setTimeout(() => {
        setArrived((p) => p.map((v, i) => v || i === lamp))
        sim.current[lamp].v += (lamp % 2 ? 1 : -1) * 9
      }, 120 + k * 210),
    )
    return () => timers.forEach(clearTimeout)
  }, [ready, turnOn])
  useEffect(() => {
    const el = root.current
    if (!el || reduced) return
    let raf = 0
    let last = performance.now()
    let t = 0
    let visible = true
    const step = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000)
      last = now
      t += dt
      sim.current.forEach((p, i) => {
        const arm = arms.current[i]
        if (!arm) return
        const len = arm.offsetHeight || 400
        const k = 11 / (0.55 + len / 620)
        const rest = 0.95 * Math.sin(t * 0.55 + i * 1.9) + 0.45 * Math.sin(t * 0.21 + i * 0.7)
        const acc = -k * (p.a - rest) - 0.42 * p.v + p.push
        p.push = 0
        p.v += acc * dt
        p.a += p.v * dt
        if (p.a > 16) p.a = 16
        if (p.a < -16) p.a = -16
        arm.style.transform = `rotate(${p.a.toFixed(3)}deg)`
      })
      if (visible) raf = requestAnimationFrame(step)
    }
    const io = new IntersectionObserver(([e]) => {
      const was = visible
      visible = e.isIntersecting && !document.hidden
      if (visible && !was) {
        last = performance.now()
        raf = requestAnimationFrame(step)
      }
    })
    io.observe(el)
    raf = requestAnimationFrame(step)
    // a passing pointer nudges the lamps it brushes
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      arms.current.forEach((arm, i) => {
        const bob = arm?.lastElementChild as HTMLElement | null
        if (!bob) return
        const r = bob.getBoundingClientRect()
        if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) {
          sim.current[i].push += Math.max(-420, Math.min(420, e.movementX * 26))
        }
      })
    }
    el.addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      el.removeEventListener('pointermove', onMove)
    }
  }, [reduced])

  const flick = (i: number, slug: string) => {
    toggle(slug)
    sim.current[i].v += (sim.current[i].a >= 0 ? -1 : 1) * 15
  }
  const n = lit.length
  const here = HANG.filter((h) => isLit(h.slug)).length
  const line = here === 0 ? 'All dark. Tap a lamp.' : here < 4 ? `${here} of 4 on. Tap a lamp or its cord.` : 'Lit. Tap a lamp to switch it off.'

  return (
    <section ref={root} className={s.poster} data-poster data-glow={HANG.filter((h) => isLit(h.slug)).length} aria-label="Peeli Batti">
      <div className={s.wall} aria-hidden="true" />
      {HANG.map((h, i) => (
        <div key={h.slug} className={`${s.reveal} ${s[`i${i}`]}`} data-on={isLit(h.slug)} aria-hidden="true">
          <span className={s.pool} />
          {(i === 1 || i === 3) && <span className={s.rays} />}
          <span className={`${s.title} ${s.lit}`}>
            {WORDS.map((w) => (
              <span key={w}>{w.split('').map((c, ci) => <i key={ci}>{c}</i>)}</span>
            ))}
          </span>
        </div>
      ))}
      <div className={s.shade} aria-hidden="true" />
      <h1 className={`${s.title} ${s.paint}`}>
        {WORDS.map((w, wi) => (
          <span key={w} aria-hidden="true">
            {w.split('').map((c, ci) => (
              <i key={ci} style={{ animationDelay: `${120 + (wi * 5 + ci) * 55}ms` }}>{c}</i>
            ))}
          </span>
        ))}
        <span className="vh">Peeli Batti: lamps in brass, cane and glass from Moradabad</span>
      </h1>
      {HANG.map((h, i) => {
        const lamp = bySlug(h.slug)!
        const on = isLit(h.slug)
        const off = images[`hero/${h.slug}-off`]
        const lit = images[`hero/${h.slug}-on`]
        if (!off || !lit) return null
        return (
          <div key={h.slug} className={`${s.drop} ${s[`i${i}`]}`} style={{ animationDelay: `${i * 110}ms` }}>
            <div className={s.arm} ref={(el) => { arms.current[i] = el }}>
              <span className={s.cord} aria-hidden="true" />
              <button type="button" role="switch" aria-checked={on} aria-label={`${lamp.name}, ${lamp.kind.toLowerCase()}: light`} className={s.bob} data-on={on} onClick={() => flick(i, h.slug)}>
                <span className={s.pull} aria-hidden="true" />
                <span className={s.halo} aria-hidden="true" />
                {h.slug === 'ghanti' && <span className={s.beam} aria-hidden="true" />}
                <Picture img={off} alt="" sizes={h.sizes} priority={i === 1 || i === 2} placeholder="none" imgClassName={s.cut} draggable={false} />
                <Picture img={lit} alt="" sizes={h.sizes} placeholder="none" className={s.onCut} imgClassName={s.cut} draggable={false} />
              </button>
            </div>
          </div>
        )
      })}
      <div className={s.foot}>
        <p className={s.say}>Brass, cane and glass lamps from Moradabad. <span>Every lamp here has a switch.</span></p>
        <p className={s.state} aria-live="polite">
          <span className={s.meter} aria-hidden="true">
            {HANG.map((h) => <i key={h.slug} data-on={isLit(h.slug)} />)}
          </span>
          <span>{line}</span>
          {ready && n > 0 && <button type="button" onClick={allOff}>All off</button>}
        </p>
        <Link href="/shop/" className={s.go}>Shop the twelve <Arrow /></Link>
      </div>
    </section>
  )
}

/** One hanging cut-out with a CSS sway, for page headers. */
export function HangLamp({ slug, className = '', sizes }: { slug: string; className?: string; sizes: string }) {
  const { isLit, toggle } = useShop()
  const lamp = bySlug(slug)
  const off = images[`hero/${slug}-off`]
  const lit = images[`hero/${slug}-on`]
  if (!lamp || !off || !lit) return null
  const on = isLit(slug)
  return (
    <div className={`${s.drop} ${className}`}>
      <div className={`${s.arm} ${s.sway}`}>
        <span className={s.cord} aria-hidden="true" />
        <button type="button" role="switch" aria-checked={on} aria-label={`${lamp.name}, ${lamp.kind.toLowerCase()}: light`} className={s.bob} data-on={on} onClick={() => toggle(slug)}>
          <span className={s.halo} aria-hidden="true" />
          <Picture img={off} alt="" sizes={sizes} placeholder="none" imgClassName={s.cut} draggable={false} />
          <Picture img={lit} alt="" sizes={sizes} placeholder="none" className={s.onCut} imgClassName={s.cut} draggable={false} />
        </button>
      </div>
    </div>
  )
}
