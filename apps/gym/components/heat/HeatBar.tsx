import type { CSSProperties } from 'react'
import { heatColor } from '@/lib/heat/club'
import s from './HeatBar.module.css'

/** A class as a barbell: every place is a plate. Taken places are warm, free ones are cold outlines, yours is white-hot. */
export default function HeatBar({ spots, taken, mine, big }: { spots: number; taken: number; mine?: boolean; big?: boolean }) {
  const left = Math.ceil(spots / 2)
  // plates go on from the collar outwards, one side and then the other
  const order = (side: 'l' | 'r', i: number) => (side === 'l' ? i * 2 : i * 2 + 1)
  const plate = (side: 'l' | 'r', i: number, n: number) => {
    const at = order(side, i)
    const on = at < taken
    const me = !!mine && at === taken - 1
    return <i key={i} className={s.p} data-on={on || undefined} data-me={me || undefined} style={{ '--c': on ? heatColor(at / Math.max(1, spots - 1)) : undefined, '--h': 1 - (i / Math.max(1, n)) * 0.34 } as CSSProperties} />
  }
  return (
    <span className={s.bar} data-big={big || undefined} aria-hidden="true">
      <span className={s.side} data-side="l">{Array.from({ length: left }, (_, i) => plate('l', i, left)).reverse()}</span>
      <span className={s.shaft} />
      <span className={s.side} data-side="r">{Array.from({ length: spots - left }, (_, i) => plate('r', i, spots - left))}</span>
    </span>
  )
}
