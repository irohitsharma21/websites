'use client'
// How a job runs, drawn as the street continuing: one lamp per step, and each lamp comes on as you reach it.
// Wide screens: the row is pinned and moves sideways with the page. Phones: a plain run downwards.
// Without JavaScript or with reduced motion every lamp is on and the row scrolls by hand.
import { useEffect, useRef, useState } from 'react'
import { steps } from '@/content/site'
import s from './HowIWork.module.css'

function Lamp() {
  return (
    <svg className={s.lamp} viewBox="0 0 140 360" aria-hidden="true" focusable="false">
      <polygon className={s.cone} points="76,40 126,40 236,356 -24,356" />
      <ellipse className={s.pool} cx="106" cy="354" rx="128" ry="9" />
      <rect className={s.ink} x="22" y="50" width="7" height="310" />
      <rect className={s.ink} x="15" y="328" width="21" height="32" />
      <path className={s.arm} d="M25.5 54 C25.5 22 40 14 70 14 L100 14" />
      <path className={s.ink} d="M84 12 h34 l10 24 h-54 z" />
      <ellipse className={s.bulb} cx="101" cy="38" rx="19" ry="6" />
    </svg>
  )
}

export function HowIWork() {
  const sec = useRef<HTMLElement>(null)
  const track = useRef<HTMLOListElement>(null)
  const [pin, setPin] = useState(false)
  const [lit, setLit] = useState<boolean[]>(() => steps.map(() => true))

  useEffect(() => {
    const el = sec.current
    const tr = track.current
    if (!el || !tr || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const mq = window.matchMedia('(min-width: 900px) and (min-height: 600px)')
    let cleanup = () => {}
    const start = () => {
      cleanup()
      const items = Array.from(tr.children) as HTMLElement[]
      if (mq.matches) {
        setPin(true)
        let travel = 0
        let vw = 0
        let lefts: number[] = []
        let raf = 0
        let last = -1
        const apply = () => {
          raf = 0
          const y = -el.getBoundingClientRect().top
          const p = travel > 0 ? Math.min(1, Math.max(0, y / travel)) : 0
          const x = p * travel
          tr.style.transform = `translate3d(${-x}px,0,0)`
          let n = 0
          if (y > -window.innerHeight * 0.4) for (const l of lefts) if (l - x < vw * 0.7) n++
          if (n !== last) {
            last = n
            setLit(items.map((_, i) => i < n))
          }
        }
        const measure = () => {
          vw = window.innerWidth
          travel = Math.max(0, tr.scrollWidth - vw)
          el.style.setProperty('--travel', `${travel}px`)
          lefts = items.map((i) => i.offsetLeft)
          apply()
        }
        const onScroll = () => {
          if (!raf) raf = requestAnimationFrame(apply)
        }
        const raf0 = requestAnimationFrame(measure)
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', measure)
        cleanup = () => {
          cancelAnimationFrame(raf0)
          if (raf) cancelAnimationFrame(raf)
          window.removeEventListener('scroll', onScroll)
          window.removeEventListener('resize', measure)
          tr.style.transform = ''
          el.style.removeProperty('--travel')
        }
      } else {
        setPin(false)
        setLit(items.map(() => false))
        const io = new IntersectionObserver(
          (entries) =>
            setLit((prev) => {
              const next = [...prev]
              for (const e of entries) if (e.isIntersecting) next[items.indexOf(e.target as HTMLElement)] = true
              return next
            }),
          { rootMargin: '0px 0px -18% 0px', threshold: 0.4 },
        )
        items.forEach((i) => io.observe(i))
        cleanup = () => io.disconnect()
      }
    }
    start()
    mq.addEventListener('change', start)
    return () => {
      mq.removeEventListener('change', start)
      cleanup()
    }
  }, [])

  return (
    <section id="process" aria-labelledby="process-h" className={s.section} ref={sec} data-pin={pin || undefined}>
      <div className={s.pin}>
        <header className={s.head}>
          <h2 id="process-h">From the first call to launch</h2>
          <p className={s.lede}>The same six steps every time. Dates go in your written plan, because they depend on the size of the site.</p>
        </header>
        <div className={s.viewport}>
          <ol className={s.track} ref={track}>
            {steps.map((st, i) => (
              <li key={st.title} className={s.step} data-on={lit[i] || undefined} style={{ ['--i' as string]: i }}>
                <Lamp />
                <div className={s.txt}>
                  <h3 className={s.title}>{st.title}</h3>
                  <p className={s.body}>{st.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className={s.road} aria-hidden="true" />
      </div>
    </section>
  )
}
