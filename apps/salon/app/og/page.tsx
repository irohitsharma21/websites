import { stillRibbon } from '@/lib/strands'
import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  const strands = stillRibbon(150, 1200, 630, 26)
  return (
    <main className={s.og}>
      <svg className={s.art} viewBox="0 0 1200 630" aria-hidden="true" focusable="false">
        {strands.map((p, i) => (
          <path key={i} d={p.d} stroke={p.c} strokeOpacity={p.o} strokeWidth={p.w * 1.5} />
        ))}
      </svg>
      <p className={s.word}>Gesu</p>
      <p className={s.what}>Salon &amp; Spa, Ludhiana</p>
      <p className={s.line}>Cut, colour, facial, champi: booked in one sitting.</p>
    </main>
  )
}
