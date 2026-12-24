'use client'
// The export case: big type, the valve in its case in front of it, and the stencilled lid that swings up beside it as you scroll.
import { useEffect, useRef, type ReactNode } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import images from '@/content/images.json'
import s from './Crate.module.css'

type Img = { src: string; w: number; h: number; widths: number[] }
const M = images as unknown as Record<string, Img>

function Pic({ k, sizes, alt = '', eager, className }: { k: string; sizes: string; alt?: string; eager?: boolean; className?: string }) {
  const im = M[k]
  const set = (ext: string) => im.widths.map((w) => `${im.src}-${w}.${ext} ${w}w`).join(', ')
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <img src={`${im.src}-${im.widths[0]}.webp`} srcSet={set('webp')} sizes={sizes} width={im.w} height={im.h} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
    </picture>
  )
}

export function Crate({ as: H, id, word, title, lede, eager, children }: { as: 'h1' | 'h2'; id?: string; word: string; title: string; lede: string; eager?: boolean; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el || prefersReducedMotion()) return
    let raf = 0
    const run = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      // 0 while the case is still coming up the screen, 1 once it stands in the middle. At the top of a page it starts at 1.
      const start = r.top + window.scrollY < vh * 0.4
      const p = start ? 1 : Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.85)))
      const away = Math.min(1, Math.max(0, -r.top / r.height))
      el.style.setProperty('--p', (1 - (1 - p) ** 3).toFixed(4))
      el.style.setProperty('--away', away.toFixed(4))
    }
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(run)
    }
    run()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
  const sizes = '(min-width: 1000px) 900px, 128vw'
  return (
    <div className={s.crate} ref={box} data-top={eager || undefined}>
      <p className={s.word} aria-hidden="true" style={{ '--n': word.length } as React.CSSProperties}>
        {word}
      </p>
      <div className={s.scene}>
        <Pic k="crate-case" sizes={sizes} eager={eager} className={s.case} alt="A gate valve standing in an open plywood export case on skids, blue caps bolted over its flanges, the stencilled lid leaning beside it. Rendered for this concept site." />
        <Pic k="crate-lid" sizes={sizes} eager={eager} className={s.lid} />
      </div>
      <div className={`wrap ${s.copy}`}>
        <H id={id}>{title}</H>
        <p>{lede}</p>
        {children}
      </div>
    </div>
  )
}

export function Close() {
  return (
    <figure className={s.close}>
      <Pic k="crate-close" sizes="(min-width: 900px) 40vw, 100vw" alt="Looking down into the case: the orange handwheel, the bonnet bolts and the blue cap on the flange." />
    </figure>
  )
}
