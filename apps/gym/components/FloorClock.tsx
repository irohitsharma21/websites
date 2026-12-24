'use client'
import { useEffect, useState } from 'react'
import { Picture } from '@rohit/kit/picture'
import images from '@/content/images.json'
import Hang from './Hang'
import s from './FloorClock.module.css'

// Which of the seven bars are lit for each figure: a top, b c right, d bottom, e f left, g middle.
const LIT: Record<string, string> = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' }
const BARS: Record<string, string> = {
  a: 'M12 4h34l-7 9H19z', b: 'M49 7v37l-5 5-5-4V16z', c: 'M46 53l3 4v37l-9-9V58z', d: 'M12 97h34l-7-9H19z',
  e: 'M9 94V57l5-4 4 5v27z', f: 'M9 7v37l4 5 5-4V16z', g: 'M15 50.5l5-4.5h18l5 4.5-5 4.5H20z',
}
function Digit({ d, x, dim }: { d: string; x: number; dim?: boolean }) {
  return (
    <g transform={`translate(${x} 0) skewX(-4)`}>
      {Object.entries(BARS).map(([k, path]) => (
        <path key={k} d={path} className={LIT[d]?.includes(k) ? (dim ? s.sec : s.on) : s.off} />
      ))}
    </g>
  )
}

/** The gym's wall timer, hung over the section, showing the visitor's own time. */
export default function FloorClock({ className }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const two = (n: number) => String(n).padStart(2, '0')
  const t = now ? two(now.getHours() % 12 || 12) + two(now.getMinutes()) + two(now.getSeconds()) : '------'
  const pm = now ? now.getHours() >= 12 : false
  return (
    <Hang className={`${s.clock} ${className ?? ''}`} y="-30%" swing={0.35}>
      <Picture img={images['kit/timer']} alt="" sizes="(min-width: 980px) 640px, 92vw" className={s.pic} />
      <svg className={s.face} viewBox="0 0 452 104" aria-hidden="true">
        {[...t].map((d, i) => (
          <Digit key={i} d={d} x={[4, 64, 144, 204, 284, 344][i]} dim={i > 3} />
        ))}
        {[130, 270].map((x) => (
          <g key={x} className={now ? s.on : s.off}>
            <rect x={x} y="30" width="9" height="11" />
            <rect x={x - 3} y="64" width="9" height="11" />
          </g>
        ))}
        <text x="412" y="34" className={now && !pm ? s.on : s.off}>am</text>
        <text x="408" y="92" className={pm ? s.on : s.off}>pm</text>
      </svg>
    </Hang>
  )
}
