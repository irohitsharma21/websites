'use client'
// A full-bleed pause between the menu and the practical part: the picture opens through a round window as you scroll.
import { useEffect, useRef } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import imagesJson from '@/content/images.json'
import s from './Interlude.module.css'

export function Interlude() {
  const ref = useRef<HTMLElement | null>(null)
  const img = (imagesJson as unknown as Record<string, ImgEntry>)['scene/biryani']
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) { el.style.setProperty('--p', '1'); return }
    let raf = 0
    const run = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (r.bottom < 0 || r.top > vh) return
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.95)))
      el.style.setProperty('--p', p.toFixed(4))
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(run) }
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', kick)
    kick()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', kick); window.removeEventListener('resize', kick) }
  }, [])
  return (
    <section className={s.wrap} ref={ref} aria-label="What the name means">
      {img && (
        <div className={s.window}>
          <Picture img={img} alt="Gosht dum biryani up close: saffron-streaked rice, mutton on the bone, fried onion and mint inside a cut dough seal" sizes="(max-aspect-ratio: 1/1) 270vw, 125vw" className={s.pic} placeholder="none" />
        </div>
      )}
      <div className={s.words}>
        <p className={s.hi} lang="hi">सलीक़े से परोसना</p>
        <p className={s.en}>Saleeqe se parosna: to serve a meal properly.</p>
      </div>
    </section>
  )
}
