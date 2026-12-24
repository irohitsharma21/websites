import type { Stylist } from '@/content/salon'
import s from './Monogram.module.css'

// A drawn monogram per stylist: their initial over a few strands in their own "hand".
const MOTIF: Record<Stylist['motif'], string[]> = {
  wave: [
    'M4 20c8-8 14 8 22 0s14-8 22 0 10 4 12 2',
    'M4 30c8-8 14 8 22 0s14-8 22 0 10 4 12 2',
    'M4 40c8-8 14 8 22 0s14-8 22 0 10 4 12 2',
    'M4 50c8-8 14 8 22 0s14-8 22 0 10 4 12 2',
  ],
  straight: ['M14 2c-3 20-3 40 1 60', 'M24 2c-3 20-3 40 1 60', 'M34 2c-3 20-3 40 1 60', 'M44 2c-3 20-3 40 1 60', 'M54 2c-3 20-3 40 1 60'],
  braid: [
    'M22 2c20 8 20 12 0 20s-20 12 0 20 20 12 0 20',
    'M42 2c-20 8-20 12 0 20s20 12 0 20-20 12 0 20',
    'M32 2v60',
  ],
  curl: [
    'M10 14a8 8 0 1 1 8 8c-6 0-6 10 2 10a8 8 0 1 1-8 8',
    'M38 10a8 8 0 1 1 8 8c-6 0-6 10 2 10a8 8 0 1 1-8 8c-4 6 2 14 8 12',
  ],
  bun: ['M32 12a20 20 0 1 0 20 20', 'M32 19a13 13 0 1 0 13 13', 'M32 26a6 6 0 1 0 6 6', 'M52 32c0-14-8-22-20-24'],
}

export default function Monogram({ stylist }: { stylist: Stylist }) {
  return (
    <span className={s.mono} aria-hidden="true">
      <svg viewBox="0 0 64 64" className={s.motif} focusable="false">
        {MOTIF[stylist.motif].map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
      <span className={s.letter}>{stylist.name[0]}</span>
    </span>
  )
}
