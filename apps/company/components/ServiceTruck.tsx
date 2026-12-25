'use client'
import { useEffect, useState, type CSSProperties } from 'react'
import { services } from '@/content/site'
import Arrow from './Arrow'
import Mark from './Mark'
import ui from './ui.module.css'
import s from './ServiceTruck.module.css'

// How each service is lettered on the box: two lines, and roughly how wide the longer one is set.
const paint: Record<string, [string, string, number]> = {
  'road-freight': ['Road', 'freight', 6.9],
  warehousing: ['Ware', 'housing', 7.3],
  'cold-chain': ['Cold', 'chain', 5.1],
  'last-mile': ['Last', 'mile', 4.7],
}

/** The page's index as a picture: the truck drives in, and its box is lettered with the service you point at. */
export default function ServiceTruck() {
  const [on, setOn] = useState(0)
  const [held, setHeld] = useState(false)

  // Shows each service once, then rests on the first. Stops for good as soon as someone points at a name.
  useEffect(() => {
    if (held || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ids = [1, 2, 3, 0].map((n, i) => window.setTimeout(() => setOn(n), 2600 + i * 1500))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [held])
  const show = (i: number) => {
    setHeld(true)
    setOn(i)
  }

  const [a, b, n] = paint[services[on].id]
  return (
    <section className={s.top} aria-labelledby="h-top">
      <h1 id="h-top" className={s.title}>
        Four <span>services.</span>
      </h1>
      <div className={s.stage} aria-hidden="true">
        <div className={s.truck}>
          <picture>
            <source srcSet="/truck/truck-900.avif 900w, /truck/truck-1800.avif 1800w" sizes="(min-width: 900px) 66vw, 100vw" type="image/avif" />
            <img src="/truck/truck-1800.webp" alt="" width={1800} height={801} fetchPriority="high" decoding="async" />
          </picture>
          <span className={s.side} style={{ '--n': n } as CSSProperties} key={on}>
            <b>{a}</b>
            <b className={s.second}>{b}</b>
          </span>
          <span className={s.door}>
            <Mark />
          </span>
          <img className={`${s.rim} ${s.front}`} src="/truck/rim.webp" alt="" width={240} height={240} decoding="async" />
          <img className={`${s.rim} ${s.rear}`} src="/truck/rim.webp" alt="" width={240} height={240} decoding="async" />
        </div>
      </div>
      <div className={s.road}>
        <div className={ui.frame}>
          <nav aria-label="Services on this page">
            <ul className={s.index}>
              {services.map((v, i) => (
                <li key={v.id}>
                  <a href={`#${v.id}`} data-on={on === i || undefined} onPointerEnter={() => show(i)} onFocus={() => show(i)}>
                    {v.name}
                    <Arrow size={18} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className={s.lede}>
            Use one, or all of them. Each is sold on its own. Together they run on one booking and one consignment number, so nothing is re-entered and nothing waits for a handover.
          </p>
        </div>
      </div>
    </section>
  )
}
