'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { fillOf, slotOf } from '@/lib/heat/club'
import Desk from './Desk'
import * as I from './Icons'
import Member from './Member'
import Thermal from './Thermal'
import { useClub } from './useClub'
import s from './Stage.module.css'

/** Keeps the lifter and the whole bar inside the free column to the left of the phone (sizes from Stage.module.css). */
const inColumn = (w: number, h: number) => {
  const pad = Math.max(28, Math.min(72, w * 0.04))
  const gap = Math.max(24, Math.min(56, w * 0.03))
  const half = (w - 2 * pad - 790 - 2 * gap) / 2
  return { at: [(pad + half) / w, Math.min(0.52, 375 / h)] as [number, number], scale: Math.min(0.3, (half + pad * 0.6) / (1.12 * h)) }
}

/** Phone: the app fills the screen. Laptop: the app and the front desk side by side, in front of the thermal picture. */
export function Stage() {
  const club = useClub()
  const [focus, setFocus] = useState<string | null>(null)
  const [day, setDay] = useState<number | null>(null)
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const m = window.matchMedia('(min-width: 1180px)')
    const f = () => setWide(m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  const x = focus ? slotOf(focus) : null
  const used = Object.values(club.st.mine).filter((v) => v === 'in').length
  return (
    <main className={s.stage}>
      <h1 className="sr">Bhaar members’ app</h1>
      {wide && (
        <Thermal
          heat={Math.min(1, (x ? fillOf(x, club.st).heat * 0.35 : 0.1) + used * 0.2)}
          place={inColumn}
          className={s.bg}
        />
      )}
      <section className={s.intro}>
        <p className={s.big}>The bar gets hotter as the class fills.</p>
        <p className={s.lede}>Book a place on the phone and watch it land at the front desk. Then mark yourself here, or free a place for the waiting list.</p>
        <p className={s.links}>
          <Link href="/">Bhaar’s website</Link>
        </p>
      </section>
      <div className={s.phone}>
        <Member club={club} onFocus={setFocus} onDay={setDay} />
      </div>
      <aside className={s.desk} aria-label="The gym’s side">
        <Desk club={club} focus={focus} day={day} />
      </aside>
    </main>
  )
}

/** The gym's side on its own, for a phone or a tablet at the counter. */
export function DeskPage() {
  const club = useClub()
  const top = useRef<HTMLElement>(null)
  return (
    <main className={s.solo} ref={top}>
      <h1 className="sr">Bhaar front desk</h1>
      <Link href="/app/" className={s.back}>
        <I.Back /> Members’ app
      </Link>
      <Desk club={club} />
      <p className={s.note}>A demo. The names are made up, and nothing leaves this device.</p>
    </main>
  )
}
