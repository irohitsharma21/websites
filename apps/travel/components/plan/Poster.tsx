'use client'
import { useEffect, useRef, useState } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { groupIN } from '@rohit/kit/inr'
import images from '../../content/images.json'
import { treks, type Trek } from '../../content/treks'
import s from './Poster.module.css'

const IMG = images as unknown as Record<string, ImgEntry>

/** Each trek's own sky, the ground it fades into, its picture, and where the ridge starts (share of the picture's width). */
export const SCENES: Record<string, { sky: string; low: string; img: string; ridge: number; phone: number; x: number }> = {
  'hampta-pass': { sky: '#1a6fb8', low: '#101f22', img: 'stills/hero-wide', ridge: 0.2, phone: 2.5, x: 0.54 },
  'bhrigu-lake': { sky: '#2a7ab4', low: '#1c2b0d', img: 'views/bhrigu-lake', ridge: 0.39, phone: 1.75, x: 0.5 },
  'beas-kund': { sky: '#14508c', low: '#1a2f14', img: 'views/beas-kund', ridge: 0.27, phone: 1.6, x: 0.68 },
  'pin-bhaba-pass': { sky: '#d94410', low: '#14141c', img: 'views/pin-bhaba-pass', ridge: 0.37, phone: 1.6, x: 0.36 },
  'markha-valley': { sky: '#0e6f86', low: '#2e190f', img: 'views/markha-valley', ridge: 0.5, phone: 1.8, x: 0.5 },
  kedarkantha: { sky: '#b83e44', low: '#23273c', img: 'views/kedarkantha', ridge: 0.37, phone: 1.7, x: 0.62 },
  'valley-of-flowers': { sky: '#1f6b5c', low: '#16280f', img: 'views/valley-of-flowers', ridge: 0.23, phone: 1.7, x: 0.62 },
}

type Props = { trek: Trek; altitude: number; summary: string; each: string; onPick: (slug: string) => void }

/** The first screen of the planner is the chosen trek: its height stands behind its own ridge, and the strip changes both. */
export function Poster({ trek, altitude, summary, each, onPick }: Props) {
  // the ground on screen, and the one it replaced while the new one rises over it
  const [grounds, setGrounds] = useState<string[]>([trek.slug])
  useEffect(() => {
    setGrounds((g) => (g[g.length - 1] === trek.slug ? g : [g[g.length - 1], trek.slug]))
    const t = window.setTimeout(() => setGrounds([trek.slug]), 1300)
    return () => window.clearTimeout(t)
  }, [trek.slug])

  // keep the chosen trek in view in the strip (sideways only: the page itself never moves)
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = strip.current
    const on = box?.querySelector<HTMLElement>('[data-on="true"]')
    if (box && on && box.scrollWidth > box.clientWidth) box.scrollTo({ left: on.offsetLeft - 18 })
  }, [trek.slug])

  const lean = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
  }
  const scene = SCENES[trek.slug]

  return (
    <header className={s.poster} data-hero style={{ ['--sky' as string]: scene.sky, ['--low' as string]: scene.low }} onPointerMove={lean}>
      <p className={s.alt} aria-hidden="true"><span>{altitude}</span><small>m</small></p>
      {grounds.map((slug) => {
        const g = SCENES[slug]
        return (
          <div key={slug} className={s.ground} aria-hidden="true" style={{ ['--ridge' as string]: g.ridge, ['--phone' as string]: g.phone, ['--x' as string]: g.x }}>
            <Picture img={IMG[g.img]} alt="" sizes="(max-width: 759px) 180vw, 100vw" priority={slug === 'hampta-pass'} placeholder="none" className={s.pic} />
          </div>
        )
      })}
      <div className={s.shade} aria-hidden="true" />

      <div className={s.words}>
        <h1 className={s.h1}>Build your trek</h1>
        <div className={s.now} key={trek.slug}>
          <p className={s.live}>{summary}<span className={s.each}>, {each} each</span></p>
          <p className={s.blurb}>{trek.blurb} Season: {trek.season.replace(/^Mid/, 'mid')}.</p>
        </div>
      </div>

      <fieldset className={s.pick}>
        <legend className="vh">Which trek?</legend>
        <div className={s.strip} ref={strip}>
          {treks.map((t) => (
            <label key={t.slug} className={s.trek} data-on={trek.slug === t.slug}>
              <input className={s.native} type="radio" name="trek" value={t.slug} checked={trek.slug === t.slug} onChange={() => onPick(t.slug)} />
              <span className={s.name}>{t.name.split(' and ')[0]}{t.name.includes(' and ') && <span className="vh"> and {t.name.split(' and ')[1]}</span>}</span>
              <span className={`${s.facts} num`}>{t.days} days, {t.grade.toLowerCase()}<br />{groupIN(t.maxAltM)} m</span>
            </label>
          ))}
        </div>
      </fieldset>
    </header>
  )
}
