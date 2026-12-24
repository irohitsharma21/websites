'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { services } from '@/content/firm'
import { grp } from '@/lib/format'
import { onScrollThrough } from '@/lib/scroll'
import s from './ServicesRun.module.css'

const TILT = [-2.2, 1.4, -1, 2, -1.6, 1.1, -2]

/** Services as sheets of paper: they start as a fanned pile, spread out, then run past as you scroll. */
export function ServicesRun() {
  const wrap = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const el = wrap.current
    const tr = track.current
    if (prefersReducedMotion() || !el || !tr) return
    let dist = 0
    let fanPx = 1
    const measure = () => {
      fanPx = window.innerHeight * 0.4
      dist = Math.max(0, tr.offsetWidth - window.innerWidth)
      el.style.height = `${window.innerHeight + fanPx + dist}px`
    }
    setLive(true)
    measure()
    const off = onScrollThrough(el, (px) => {
      // the pile starts to open while the section is still rising, so it is readable soon after it fills the screen
      const rise = (window.innerHeight - el.getBoundingClientRect().top) / window.innerHeight
      tr.style.setProperty('--fan', (1 - Math.min(1, Math.max(0, (rise - 0.35) / 0.9))).toFixed(4))
      tr.style.transform = `translate3d(${-Math.min(dist, Math.max(0, px - fanPx)).toFixed(1)}px,0,0)`
    })
    window.addEventListener('resize', measure)
    return () => {
      off()
      window.removeEventListener('resize', measure)
    }
  }, [])

  return (
    <section id="services" className={s.wrap} ref={wrap} data-live={live || undefined} aria-labelledby="services-h">
      <div className={s.pin}>
        <div className={s.head}>
          <h2 id="services-h" className={s.h2}>
            What we do, in plain words
          </h2>
          <p className={s.sub}>What you get, what you give us, what it usually costs.</p>
        </div>
        <div className={s.view}>
          <div className={s.track} ref={track}>
            {services.map((x, i) => (
              <article key={x.id} className={s.card} style={{ '--i': i, '--r': `${TILT[i % TILT.length]}deg` } as CSSProperties}>
                <h3 className={s.name}>{x.name}</h3>
                <p className={s.what}>{x.what}</p>
                <dl className={s.pairs}>
                  <div>
                    <dt>You get</dt>
                    <dd>{x.get}</dd>
                  </div>
                  <div>
                    <dt>You give us</dt>
                    <dd>{x.give}</dd>
                  </div>
                </dl>
                <p className={s.fee}>
                  <span className={s.feeLabel}>Usual fee</span>
                  <span className={s.feeFig}>
                    ₹{grp(x.from)}
                    <i> – </i>
                    {grp(x.to)}
                  </span>
                  <span className={s.feeBasis}>{x.basis}</span>
                </p>
              </article>
            ))}
            <p className={s.end}>
              Fee bands are what small and mid-sized clients in the Tricity usually pay. You get a written fee note first. GST at 18% is added to our bill.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
