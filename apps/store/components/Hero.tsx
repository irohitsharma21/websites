'use client'
import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import type { Lamp } from '@/content/lamps'
import { lamps } from '@/content/lamps'
import { useShop } from '@/lib/shop'
import { LampView, Switch } from './Lamp'
import s from '@/app/home.module.css'

export function HeroLamp({ lamp, main = false }: { lamp: Lamp; main?: boolean }) {
  return (
    <figure className={`${s.heroLamp} ${main ? s.main : s.side}`}>
      <LampView lamp={lamp} priority={main} sizes={main ? '(min-width: 1000px) 44vw, 100vw' : '(min-width: 1000px) 20vw, 1px'} />
      <figcaption>
        <Link href={`/lamp/${lamp.slug}/`}>
          <span className={s.hlName}>{lamp.name}</span>
          <span className={s.hlKind}>{lamp.kind} · <span className="num">{formatINR(lamp.price)}</span></span>
        </Link>
        <Switch lamp={lamp} big={main} />
      </figcaption>
    </figure>
  )
}

const words = ['No lamps on yet. It is dusk in here.', 'One lamp on. A corner of the room has woken up.', 'Two lamps on. Getting warmer.']
export function LitLine() {
  const { lit, allOff, ready } = useShop()
  const n = lit.length
  const text = n < 3 ? words[n] : n >= lamps.length ? 'All twelve on. That is the whole shop lit.' : `${n} lamps on. Now you can see what you are buying.`
  return (
    <p className={s.litLine} aria-live="polite">
      <span className={s.meter} aria-hidden="true">
        {lamps.map((l, i) => (
          <i key={l.slug} data-on={i < n} />
        ))}
      </span>
      <span className={s.litText}>
        {text}{' '}
        {ready && n > 0 && (
          <button type="button" onClick={allOff} className={s.offBtn}>Switch all off</button>
        )}
      </span>
    </p>
  )
}
