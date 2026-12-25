'use client'
// The first screen, the scene where the floors pull apart, and the floor picker it ends in.
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { webglInfo } from '@rohit/kit/quality'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { FloorPlate } from '@/components/plans/FloorPlate'
import { formatCr, homeBands, homes, homesOnLevel, onSaleRange, rangeText, totals } from '@/content/homes'
import FloorCard from './FloorCard'
import s from './hero.module.css'

const rows = homeBands
  .slice()
  .reverse()
  .map((b) => {
    const list = homes.filter((h) => h.band === b.id)
    return { ...b, label: b.id === 'sky' ? 'Sky residences' : b.name, price: rangeText(onSaleRange(list)), open: list.filter((h) => h.status === 'available').length }
  })

/** The same tower as a picture, framed exactly as the real-time one is: full height, centred, any width. */
function Still({ name, className, priority }: { name: 'dark' | 'lit'; className: string; priority?: boolean }) {
  return (
    <picture className={`${s.still} ${className}`} aria-hidden="true">
      <source media="(max-aspect-ratio: 1/1)" srcSet={`/img/tower-${name}-tall.avif`} type="image/avif" />
      <source srcSet={`/img/tower-${name}-wide.avif`} type="image/avif" />
      <source media="(max-aspect-ratio: 1/1)" srcSet={`/img/tower-${name}-tall.webp`} type="image/webp" />
      <img src={`/img/tower-${name}-wide.webp`} alt="" fetchPriority={priority ? 'high' : 'auto'} />
    </picture>
  )
}

export default function Hero() {
  const wrap = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [level, setLevel] = useState(17)
  // the floor under the pointer (0 = none), and the last one, so its card can fade out with its words still on it
  const [pick, setPick] = useState(0)
  const [shown, setShown] = useState(17)
  // wait: the unlit picture holds the place. live: the real-time tower has taken over. still: the lit picture stays.
  const [mode, setMode] = useState<'wait' | 'live' | 'still'>('wait')
  const router = useRouter()
  const onSale = homesOnLevel(level).filter((h) => h.status === 'available').length
  useEffect(() => {
    const el = wrap.current!
    const gl = webglInfo()
    if (prefersReducedMotion() || !gl.supported || gl.software) {
      setMode('still')
      return
    }
    const progress = () => {
      const r = el.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)))
      el.style.setProperty('--p', p.toFixed(4))
      el.dataset.open = p > 0.62 ? 'true' : p > 0.26 ? 'soon' : 'false'
      return p
    }
    let off: (() => void) | undefined
    let dead = false
    import('./tower')
      .then((m) => {
        if (!dead && canvas.current)
          off = m.mountTower(canvas.current, progress, () => setMode('live'), (l) => {
            setPick(l)
            if (l) setShown(l)
          })
      })
      .catch(() => setMode('still'))
    return () => {
      dead = true
      off?.()
    }
  }, [])
  const openFloor = (l: number) => {
    setLevel(l)
    document.getElementById('floors')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
  return (
    <>
      <section ref={wrap} className={s.scene} data-mode={mode} data-ground="photo" aria-label="The tower">
        <div
          className={s.stage}
          data-pick={pick ? '' : undefined}
          onClick={(e) => {
            // with a mouse, the floor itself is the button; by touch, the card has one
            const type = (e.nativeEvent as PointerEvent).pointerType
            const mouse = type ? type !== 'touch' : window.matchMedia('(hover: hover)').matches
            if (pick && mouse && !(e.target as HTMLElement).closest('a, button')) openFloor(pick)
          }}
        >
          <div className={s.sky} aria-hidden="true" />
          <h1 className={s.name}>
            <span className="visually-hidden">Surmai by Dehleez Estates</span>
            <svg viewBox="0 0 1000 190" aria-hidden="true">
              <text x="7" y="184" textLength="986" lengthAdjust="spacingAndGlyphs">
                SURMAI
              </text>
            </svg>
          </h1>
          <Still name="dark" className={s.dark} priority />
          {mode === 'still' && <Still name="lit" className={s.lit} />}
          <noscript>
            <Still name="lit" className={s.lit} />
          </noscript>
          <canvas ref={canvas} className={s.canvas} role="img" aria-label="The tower at dusk. The lit windows are homes on sale." />
          <div className={s.copy}>
            <p>Every lit window is a home you can still buy.</p>
            {mode === 'live' && (
              <p className={s.hint}>
                <span className={s.byMouse}>Point at a floor to see its homes and prices.</span>
                <span className={s.byTouch}>Tap a floor to see its homes and prices.</span>
              </p>
            )}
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
          <FloorCard level={shown} on={pick > 0} onOpen={openFloor} />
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
