// The rendered campus: one place, one camera, several aligned layers. Wide and tall screens have their own framing.
import type { CSSProperties, ReactNode } from 'react'
import { srcSet, type ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'
import scene from '@/content/scene.json'
import { SIGN } from '@/content/sign'
import s from './scene.module.css'

const all = images as unknown as Record<string, ImgEntry>
export const pic = (key: string) => all[key]
const WIDE = '(min-width: 700px)'

/** `sizes` for a stage: it is as wide as its box needs to cover the height, so it is given in both units. */
const STAGE = { l: 'max(106vw, 206vh)', p: 'max(106vw, 59vh)' }

/** One picture with a wide and a tall version. */
export function Art({ name, alt = '', sizes, priority = false, className }: { name: string; alt?: string; sizes?: { l: string; p: string }; priority?: boolean; className?: string }) {
  const [dir, layer] = name.split('/')
  const l = pic(`${dir}/l-${layer}`) ?? pic(`${dir}/l`)
  const p = pic(`${dir}/p-${layer}`) ?? pic(`${dir}/p`) ?? l
  const z = sizes ?? STAGE
  return (
    <picture>
      <source media={WIDE} type="image/avif" srcSet={srcSet(l, 'avif')} sizes={z.l} />
      <source media={WIDE} type="image/webp" srcSet={srcSet(l, 'webp')} sizes={z.l} />
      <source type="image/avif" srcSet={srcSet(p, 'avif')} sizes={z.p} />
      <source type="image/webp" srcSet={srcSet(p, 'webp')} sizes={z.p} />
      <img
        src={`${p.src}-${p.widths[Math.min(1, p.widths.length - 1)]}.webp`}
        alt={alt}
        width={p.w}
        height={p.h}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className={className}
        draggable={false}
      />
    </picture>
  )
}

/** A small cut-out with one framing: a cloud, a leaf, the kite. */
export function Bit({ name, sizes, className, style, priority = false, alt = '' }: { name: string; sizes: string; className?: string; style?: CSSProperties; priority?: boolean; alt?: string }) {
  const i = pic(name)
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(i, 'avif')} sizes={sizes} />
      <img src={`${i.src}-${i.widths[0]}.webp`} srcSet={srcSet(i, 'webp')} sizes={sizes} alt={alt} width={i.w} height={i.h} loading={priority ? 'eager' : 'lazy'} decoding="async" className={className} style={style} draggable={false} />
    </picture>
  )
}

export function Stage({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`${s.stage} ${className}`}>{children}</div>
}

/** The bus, standing at its stop to the left of the crossing. The wheels are the same picture, cut round, so they can turn. */
export function Bus({ className = '', turning = true }: { className?: string; turning?: boolean }) {
  const v: Record<string, string | number> = {}
  for (const k of ['l', 'p'] as const) {
    const b = scene[k].bus
    Object.assign(v, { [`--${k}-x`]: `${b.x}%`, [`--${k}-y`]: `${b.y}%`, [`--${k}-w`]: `${b.w}%`, [`--${k}-ar`]: b.ar })
    Object.assign(v, { [`--${k}-sx`]: `${SIGN[k].x}%`, [`--${k}-sy`]: `${SIGN[k].y}%`, [`--${k}-sw`]: `${SIGN[k].w}%` })
  }
  return (
    <div className={`${s.bus} ${className}`} style={v as CSSProperties}>
      <Art name="hero/bus" priority sizes={{ l: '32vw', p: '54vw' }} />
      <svg className={s.sign} viewBox={SIGN.box} aria-hidden="true" focusable="false">
        <path d={SIGN.big} />
        <path d={SIGN.small} />
      </svg>
      {turning
        ? [0, 1].map((i) => {
            const w: Record<string, string> = {}
            for (const k of ['l', 'p'] as const) {
              const q = scene[k].wheels[i]
              const r = (q.r * Math.SQRT2) / Math.sqrt(1 + 1 / scene[k].bus.ar ** 2) // what circle(%) is measured against
              Object.assign(w, { [`--${k}-at`]: `${q.x}% ${q.y}%`, [`--${k}-r`]: `${r.toFixed(3)}%` })
            }
            return (
              <div key={i} className={s.wheel} style={w as CSSProperties}>
                <Art name="hero/bus" sizes={{ l: '32vw', p: '54vw' }} />
              </div>
            )
          })
        : null}
    </div>
  )
}

/** The campus as one picture for page heads and the 404 page. Purely decorative. */
export function HeadScene({ name, className = '' }: { name: 'head/day' | 'head/night'; className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <Bit name={name} sizes="(min-width: 860px) 58vw, 132vw" priority />
    </div>
  )
}
