'use client'
// The first screen, the scene where the floors pull apart, and the floor picker it ends in.
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { FloorPlate } from '@/components/plans/FloorPlate'
import { formatCr, homeBands, homes, homesOnLevel, totals } from '@/content/homes'
import s from './hero.module.css'

const rows = homeBands
  .slice()
  .reverse()
  .map((b) => {
    const list = homes.filter((h) => h.band === b.id)
    const p = list.map((h) => h.price)
    return { ...b, label: b.id === 'sky' ? 'Sky residences' : b.name, price: `${formatCr(Math.min(...p))} to ${formatCr(Math.max(...p))}`, open: list.filter((h) => h.status === 'available').length }
  })

export default function Hero() {
  const wrap = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [level, setLevel] = useState(17)
  const router = useRouter()
  const onSale = homesOnLevel(level).filter((h) => h.status === 'available').length
  useEffect(() => {
    const el = wrap.current!
    const still = prefersReducedMotion()
    const progress = () => {
      const r = el.getBoundingClientRect()
      const p = still ? 0 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)))
      el.style.setProperty('--p', p.toFixed(4))
      el.dataset.open = String(p > 0.62)
      return p
    }
    let off: (() => void) | undefined
    let dead = false
    import('./tower')
      .then((m) => {
        if (!dead && canvas.current) off = m.mountTower(canvas.current, progress, still)
      })
      .catch(() => {})
    return () => {
      dead = true
      off?.()
    }
  }, [])
  return (
    <>
      <section ref={wrap} className={s.scene} data-ground="photo" aria-label="The tower">
        <div className={s.stage}>
          <div className={s.sky} aria-hidden="true" />
          <h1 className={s.name}>
            <span className="visually-hidden">Surmai by Dehleez Estates</span>
            <svg viewBox="0 0 1000 190" aria-hidden="true">
              <text x="7" y="184" textLength="986" lengthAdjust="spacingAndGlyphs">
                SURMAI
              </text>
            </svg>
          </h1>
          <canvas ref={canvas} className={s.canvas} role="img" aria-label="The tower at dusk. The lit windows are homes on sale." />
          <div className={s.copy}>
            <p>Every lit window is a home you can still buy.</p>
            <a className="btn btn--lamp" href="#floors">
              Pick a floor
            </a>
          </div>
          <ul className={s.bands}>
            {rows.map((b) => (
              <li key={b.id}>
                <strong>{b.label}</strong>
                <span className="fig">
                  Levels {b.from}–{b.to}
                </span>
                <span className="fig">{b.price}</span>
                <span className="fig">{b.open} on sale</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section id="floors" className={s.picker} data-ground="blue" aria-labelledby="floors-h">
        <div className={`wrap ${s.grid}`}>
          <div>
            <h2 id="floors-h">Pick a floor. Its plan opens here.</h2>
            <p className={s.sub}>
              {totals.available} of {totals.homes} homes are on sale, from {formatCr(totals.availableFrom)}.
            </p>
            <label className={s.level} htmlFor="level">
              Level <output className="fig">{level}</output>
            </label>
            <div className={s.step}>
              <button type="button" className="btn" aria-label="One floor down" disabled={level <= 2} onClick={() => setLevel(level - 1)}>
                −
              </button>
              <input id="level" type="range" min={2} max={32} value={level} onChange={(e) => setLevel(Number(e.target.value))} />
              <button type="button" className="btn" aria-label="One floor up" disabled={level >= 32} onClick={() => setLevel(level + 1)}>
                +
              </button>
            </div>
            <p className={s.sub} aria-live="polite">
              {onSale === 0 ? 'Nothing is on sale on this floor.' : `${onSale} on sale on this floor.`} Choose a home on the plan to see its price and rooms.
            </p>
            <Link className="btn btn--lamp" href="/residences/">
              See all {totals.homes} homes
            </Link>
          </div>
          <div data-ground="paper" className={s.sheet}>
            <FloorPlate level={level} onSelect={(id) => router.push(`/residences/?flat=${id}`)} />
          </div>
        </div>
      </section>
    </>
  )
}
