import type { CSSProperties } from 'react'
import type { TradeId } from './toys'
import s from './Scoot.module.css'

/** The home page's scooter as a cut-out: four pictures of one turn of the wheels, side by side. */
export default function Scoot({ load, className = '', style, still = false }: { load: TradeId; className?: string; style?: CSSProperties; still?: boolean }) {
  return (
    <span className={`${s.scoot} ${still ? s.still : ''} ${className}`} style={style} aria-hidden="true">
      <img src={`/img/go-${load}.webp`} width={2080} height={430} alt="" decoding="async" />
    </span>
  )
}
export const LOADS: TradeId[] = ['dairy', 'water', 'kirana', 'gas', 'pharmacy', 'laundry']
export const Road = ({ className = '' }: { className?: string }) => (
  <span className={`${s.road} ${className}`} aria-hidden="true">
    <i />
    <b />
  </span>
)
