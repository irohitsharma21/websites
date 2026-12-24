'use client'
// The building level by level: one section drawing, cut into rows so every label sits on its own floors.
import { useEffect, useRef } from 'react'
import { homeBands, homes, homesOnLevel, onSaleRange, rangeText, totals, type Band, type Status } from '@/content/homes'
import { Picture } from '@rohit/kit/picture'
import { project } from '@/content/project'
import { pictures } from '@/lib/pictures'
import s from './levels.module.css'

const STEP = 36
const W = 400
/** Window positions across the section: 4 BHK on the west, the core, then the two 3 BHK homes. */
const SPAN: Record<string, [number, number]> = { '03': [76, 112], '01': [234, 44], '02': [284, 44] }

function Floors({ band }: { band: Band }) {
  const levels: number[] = []
  for (let l = band.to; l >= band.from; l--) levels.push(l)
  const h = levels.length * STEP
  return (
    <svg className={s.slice} viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <rect x="64" y="0" width="276" height={h} className={s.body} />
      <rect x="194" y="0" width="32" height={h} className={s.core} />
      {levels.map((level, i) => (
        <g key={level} data-floor={level}>
          <line x1="52" x2="352" y1={i * STEP} y2={i * STEP} className={s.slab} />
          {homesOnLevel(level).map((home) => {
            const [x, w] = home.type === 'S' ? [76, 252] : SPAN[home.unit]
            return <rect key={home.id} x={x} y={i * STEP + 8} width={w} height={STEP - 15} className={s.window} data-status={home.status} />
          })}
        </g>
      ))}
    </svg>
  )
}

function Base({ kind }: { kind: 'lounge' | 'basement' }) {
  return (
    <svg className={s.slice} viewBox={`0 0 ${W} 100`} preserveAspectRatio="none" aria-hidden="true">
      {kind === 'lounge' && (
        <>
          <path d="M96 100V34H308V100M80 34H324M194 34V6H226V34" className={s.outline} />
          <path d="M52 100H352" className={s.slab} />
        </>
      )}
      {kind === 'basement' && (
        <>
          <path d="M8 0V99H376V0" className={s.outline} />
          <path d="M8 33H376M8 66H376M64 0V99M128 0V99M194 0V99M226 0V99M292 0V99M340 0V99" className={s.thin} />
        </>
      )}
    </svg>
  )
}

function bandFacts(band: Band) {
  const list = homes.filter((h) => h.level >= band.from && h.level <= band.to)
  const count = (st: Status) => list.filter((h) => h.status === st).length
  return { available: count('available'), hold: count('hold'), sold: count('sold'), price: rangeText(onSaleRange(list)) }
}

export default function Levels() {
  const ref = useRef<HTMLOListElement>(null)

  // Floors still below the screen go dark, then light one by one as they arrive. Without script, or with
  // reduced motion, every window simply shows its state.
  useEffect(() => {
    const root = ref.current
    if (!root || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const floors = Array.from(root.querySelectorAll<SVGGElement>('[data-floor]')).filter((g) => g.getBoundingClientRect().top > window.innerHeight)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.removeAttribute('data-off')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -22% 0px' },
    )
    for (const g of floors) {
      g.setAttribute('data-off', '')
      io.observe(g)
    }
    return () => {
      io.disconnect()
      for (const g of floors) g.removeAttribute('data-off')
    }
  }, [])

  const [lounge, club, arrival, parking] = project.amenities
  const amenity = (a: (typeof project.amenities)[number], kind: 'lounge' | 'club' | 'ground' | 'basement') => (
    <li className={s.row} key={a.level}>
      {kind === 'club' || kind === 'ground' ? (
        <Picture
          img={pictures[kind === 'club' ? 'pool' : 'lobby']}
          alt={kind === 'club' ? 'The pool on the podium roof at dusk, with the tower rising behind it.' : 'The entrance lobby: a double-height hall in stone and timber with a cluster of hanging lights.'}
          sizes="(min-width: 900px) 46vw, 43vw"
          className={s.shot}
          imgClassName={s.photo}
        />
      ) : (
        <Base kind={kind} />
      )}
      <div className={s.text}>
        <h3>{a.title}</h3>
        <p className={`fig ${s.level}`}>{a.level}</p>
        <ul className={s.items}>
          {a.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </li>
  )

  return (
    <section className={s.section} data-ground="blue" aria-labelledby="levels-title">
      <div className="wrap">
        <div className={s.head}>
          <h2 id="levels-title" className={s.title}>
            The building, level by level
          </h2>
          <ul className={s.legend} aria-label="What the windows mean">
            <li>
              <i className={s.key} data-status="available" aria-hidden="true" />
              Lit: {totals.available} available
            </li>
            <li>
              <i className={s.key} data-status="hold" aria-hidden="true" />
              Outlined: {totals.hold} on hold
            </li>
            <li>
              <i className={s.key} data-status="sold" aria-hidden="true" />
              Dark: {totals.sold} sold
            </li>
          </ul>
        </div>
        <ol className={s.tower} ref={ref}>
          {amenity(lounge, 'lounge')}
          {homeBands
            .slice()
            .reverse()
            .map((band) => {
              const f = bandFacts(band)
              return (
                <li key={band.id} className={s.row} style={{ ['--floors' as string]: band.to - band.from + 1 }}>
                  <Floors band={band} />
                  <div className={s.text}>
                    <h3>{band.id === 'sky' ? 'Sky residences' : band.name}</h3>
                    <p className={`fig ${s.level}`}>
                      Levels {band.from}–{band.to}
                    </p>
                    <p className={`fig ${s.range}`}>
                      {f.price}
                    </p>
                    <p className={s.count}>
                      {f.available} available, {f.hold} on hold, {f.sold} sold
                    </p>
                  </div>
                </li>
              )
            })}
          {amenity(club, 'club')}
          {amenity(arrival, 'ground')}
          {amenity(parking, 'basement')}
        </ol>
      </div>
    </section>
  )
}
