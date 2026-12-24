'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import s from './NotDo.module.css'

const NOT = [
  { id: 'tracking', word: 'Tracking', why: 'No live dots, no app on the rider’s phone.', fall: 84, x: '-4%', y: '15%' },
  { id: 'traffic', word: 'Traffic', why: 'It measures roads, not jams. Pin a stop to work around what you know.', fall: -86, x: '8%', y: '27%' },
  { id: 'payments', word: 'Payments', why: 'No khata, no billing. The list can show an amount to collect, that is all.', fall: 82, x: '14%', y: '14%' },
  { id: 'miracles', word: 'Miracles', why: 'A very good round in under a second, not a promise of the perfect one.', fall: -112, x: '2%', y: '17%' },
]

/** What it does not do: each thing stands there until its word is struck out, and then falls over. */
export default function NotDo() {
  const ref = useRef<HTMLUListElement>(null)
  const [hit, setHit] = useState<boolean[] | null>(null)
  useEffect(() => {
    const ul = ref.current
    if (!ul || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setHit(NOT.map(() => false))
    const items = Array.from(ul.children)
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            const i = items.indexOf(e.target)
            io.unobserve(e.target)
            setHit((h) => (h ?? NOT.map(() => false)).map((v, k) => (k === i ? true : v)))
          }
        })
      },
      { rootMargin: '0px 0px -34% 0px', threshold: 0.4 },
    )
    items.forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [])
  return (
    <section className={s.not} aria-labelledby="h-not">
      <h2 id="h-not" className={`wrap ${s.h2}`}>
        What Pheri does not do.
      </h2>
      <ul ref={ref} className={`wrap ${s.row}`}>
        {NOT.map((n, i) => (
          <li key={n.id} className={hit && !hit[i] ? s.up : undefined} style={{ '--fall': `${n.fall}deg`, '--x': n.x, '--y': n.y, '--i': i } as CSSProperties}>
            <div className={s.thing} aria-hidden="true">
              <i />
              <img src={`/img/not-${n.id}.webp`} width={560} height={640} alt="" loading="lazy" decoding="async" />
            </div>
            <h3>
              <span>{n.word}</span>
            </h3>
            <p>{n.why}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
