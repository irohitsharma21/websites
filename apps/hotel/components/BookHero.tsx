'use client'
// The band above the booking form: the same valley at whatever hour it is in Sitla right now.
import { useEffect, useState } from 'react'
import { pehars } from '../content/pehars'
import SiteHeader from './SiteHeader'
import s from './BookHero.module.css'

const TYPE_INK = ['#2a1f3d', '#ffffff', '#ffffff', '#fffcf2', '#ffe2c0', '#cfdbf6', '#bfcbea', '#c6d2ee']

export default function BookHero() {
  const [now, setNow] = useState<{ n: number; time: string } | null>(null)
  useEffect(() => {
    const d = new Date()
    const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }).format(d)) % 24
    const time = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).format(d).toLowerCase()
    setNow({ n: Math.floor(((hour - 6 + 24) % 24) / 3), time })
  }, [])
  const n = now?.n ?? 0
  const p = pehars[n]
  return (
    <div className={s.hero} data-on={now ? '' : undefined} style={{ ['--scene-ink' as string]: p.ink, background: p.sky }}>
      {now ? <img className={s.layer} src={`/valley/sl-${n}-1280.webp`} srcSet={`/valley/sl-${n}-1280.webp 1280w, /valley/sl-${n}-1920.webp 1920w`} sizes="(orientation: portrait) 180vw, 100vw" alt="" width={1920} height={1200} /> : null}
      <p className={s.word} aria-hidden="true" style={{ color: TYPE_INK[n] }}>
        {'STAY'.split('').map((c, i) => <span key={i}>{c}</span>)}
      </p>
      {now ? <img className={s.layer} src={`/valley/gl-${n}-1280.webp`} srcSet={`/valley/gl-${n}-1280.webp 1280w, /valley/gl-${n}-1920.webp 1920w`} sizes="(orientation: portrait) 180vw, 100vw" alt="" width={1920} height={1200} /> : null}
      <SiteHeader variant="scene" />
      <p className={s.now}>
        {now ? <>It is <span className="num">{now.time}</span> in Sitla, the {p.watch.toLowerCase()}. This is the valley now.</> : <>The valley, as the rooms see it.</>}
      </p>
    </div>
  )
}
