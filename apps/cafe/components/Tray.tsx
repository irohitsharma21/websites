'use client'
import { memo, type CSSProperties } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'
import { LOADS, bread } from '@/content/trays'
import s from './tray.module.css'

const IMG = images as unknown as Record<string, ImgEntry>

interface Props {
  bake: string
  /** How many breads are baked: 0 is a tray of dough, 1 is a full golden tray. */
  done: number
  sizes: string
  className?: string
  /** On the first screen: load at once instead of lazily. */
  priority?: boolean
}

/** A baking tray full of one bake. Each bread is dough until its turn comes, then it colours. */
export const Tray = memo(function Tray({ bake, done, sizes, className = '', priority = false }: Props) {
  const load = LOADS[bake]
  const all = load.back.length + load.front.length
  const baked = Math.round(done * all)
  let n = -1
  const rank = (ids: string[], where: 'back' | 'front') => (
    <span className={s.rank} data-rank={where}>
      {ids.map((id, i) => {
        n += 1
        const b = bread(id)
        const d = bread(id, true)
        const span = where === 'back' ? 88 : 94
        const w = where === 'back' ? load.w * 0.9 : load.w
        const left = (100 - span) / 2 + (span - w) * (ids.length === 1 ? 0.5 : i / (ids.length - 1))
        return (
          <span key={i} className={s.bread} data-done={n < baked} style={{ left: `${left}%`, width: `${w}%`, bottom: `${where === 'back' ? 30 : 5 - (load.sink ?? 0)}%`, '--n': n, zIndex: i % 2 } as CSSProperties}>
            <span className={s.turn} style={{ transform: load.flip && i % 3 === 1 ? 'scaleX(-1)' : undefined }}>
              <img className={s.dough} src={d.src} srcSet={d.srcSet} sizes={sizes} width={d.w} height={d.h} alt="" loading={priority ? 'eager' : 'lazy'} decoding="async" draggable={false} />
              <img className={s.gold} src={b.src} srcSet={b.srcSet} sizes={sizes} width={b.w} height={b.h} alt="" loading={priority ? 'eager' : 'lazy'} decoding="async" draggable={false} />
            </span>
          </span>
        )
      })}
    </span>
  )
  return (
    <span className={`${s.tray} ${className}`} data-state={done >= 1 ? 'out' : done > 0 ? 'oven' : 'dough'} aria-hidden="true">
      <Picture img={IMG['tray']} alt="" sizes="(min-width: 900px) 46vw, 96vw" placeholder="none" className={s.metal} draggable={false} priority={priority} />
      {rank(load.back, 'back')}
      {rank(load.front, 'front')}
      <span className={s.lip}>
        <Picture img={IMG['tray']} alt="" sizes="(min-width: 900px) 46vw, 96vw" placeholder="none" draggable={false} />
      </span>
    </span>
  )
})
