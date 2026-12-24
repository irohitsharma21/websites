import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { frameById } from '../../content/frames'
import o from './og.module.css'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

// 1200 x 630, photographed by scripts/og.mjs into public/og.jpg.
export default function Og() {
  const ids = ['offseason-05', 'hands-06', 'table-01', 'before-06']
  return (
    <div className={o.card}>
      <div className={o.text}>
        <p className={o.name}>Ira Dhanoa</p>
        <p className={o.role}>Photographer, Landour</p>
      </div>
      <div className={o.strip}>
        {ids.map((id, i) => {
          const f = frameById(id)!
          return (
            <div key={id} className={o.frame} style={{ '--ar': (f.w / f.h).toFixed(4) } as CSSProperties}>
              <img src={`${f.src}-1080.webp`} alt="" />
              <span>{f.n}</span>
              {i === 2 && (
                <svg viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M5 8 C 45 3, 105 6, 146 4 C 149 30, 145 70, 147 95 C 105 99, 45 94, 5 97 C 1 70, 5 30, 3 4 L 14 2.5" />
                </svg>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
