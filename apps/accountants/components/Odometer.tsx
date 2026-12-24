import type { CSSProperties } from 'react'
import { grp } from '@/lib/format'
import s from './Odometer.module.css'

const DIGITS = '01234567890123456789'.split('')

/** How wide a figure is, in ems of the odometer face (digits .56, comma .24, symbol .6). */
export function odoUnits(value: number, prefix = '', pad = 0): number {
  const t = pad ? String(Math.round(value)).padStart(pad, '0') : grp(Math.round(value))
  let u = prefix ? 0.6 : 0
  for (const c of t) u += /\d/.test(c) ? 0.56 : 0.24
  return u
}

/**
 * A figure whose digits roll like a meter. Indian grouping. Rolls up from zero when it first appears
 * (pure CSS, so it runs before any script), and rolls to the new value whenever the figure changes.
 * Always pair it with the same figure as plain text for screen readers.
 */
export function Odometer({ value, prefix, pad = 0 }: { value: number; prefix?: string; pad?: number }) {
  const text = pad ? String(Math.round(value)).padStart(pad, '0') : grp(Math.round(value))
  const chars = [...text]
  return (
    <span className={s.odo} aria-hidden="true">
      {prefix && <span className={s.sym}>{prefix}</span>}
      {chars.map((c, i) => {
        const fromRight = chars.length - i
        return /\d/.test(c) ? (
          <span key={`d${fromRight}`} className={s.col} style={{ '--d': Number(c), '--i': i } as CSSProperties}>
            <span className={s.strip}>
              {DIGITS.map((n, k) => (
                <span key={k}>{n}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={`s${fromRight}`} className={s.sep}>
            {c}
          </span>
        )
      })}
    </span>
  )
}
