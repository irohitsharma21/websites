'use client'
import Link from 'next/link'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import imagesJson from '@/content/images.json'
import type { Lamp } from '@/content/lamps'
import { useShop } from '@/lib/shop'
import s from './ui.module.css'

const images = imagesJson as unknown as Record<string, ImgEntry>

/** The same lamp from the same camera, off and on, stacked. The glow is a sibling so it can fall on the page. */
export function LampView({ lamp, sizes, priority = false, className }: { lamp: Lamp; sizes: string; priority?: boolean; className?: string }) {
  const { isLit } = useShop()
  const on = isLit(lamp.slug)
  return (
    <div className={`${s.wrap} ${className ?? ''}`} data-on={on}>
      <span className={s.glow} aria-hidden="true" />
      <div className={s.niche}>
        <Picture img={images[`lamps/${lamp.slug}-off`]} alt={`${lamp.name}, ${lamp.kind.toLowerCase()}`} sizes={sizes} priority={priority} placeholder="none" imgClassName={s.img} draggable={false} />
        <Picture img={images[`lamps/${lamp.slug}-on`]} alt="" sizes={sizes} priority={priority} placeholder="none" className={s.onLayer} imgClassName={s.img} draggable={false} />
      </div>
    </div>
  )
}

export function Switch({ lamp, big = false }: { lamp: Lamp; big?: boolean }) {
  const { isLit, toggle } = useShop()
  const on = isLit(lamp.slug)
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={`${lamp.name} light`} className={`${s.switch} ${big ? s.big : ''}`} onClick={() => toggle(lamp.slug)}>
      <span className={s.rocker} aria-hidden="true" />
    </button>
  )
}

export function LampTile({ lamp, sizes = '(min-width: 1000px) 30vw, (min-width: 520px) 46vw, 92vw' }: { lamp: Lamp; sizes?: string }) {
  return (
    <article className={s.tile}>
      <Link href={`/lamp/${lamp.slug}/`} className={s.tileImg} aria-label={`${lamp.name}, ${lamp.kind}`} tabIndex={-1}>
        <LampView lamp={lamp} sizes={sizes} />
      </Link>
      <div className={s.cap}>
        <Link href={`/lamp/${lamp.slug}/`} className={s.capText}>
          <span className={s.name}>{lamp.name}</span>
          <span className={s.kind}>{lamp.kind}</span>
          <span className={`${s.price} num`} data-clear>{formatINR(lamp.price)}</span>
        </Link>
        <Switch lamp={lamp} />
      </div>
    </article>
  )
}
