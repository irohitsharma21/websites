'use client'
// One dish from the table, cut round. It turns a few degrees as the page scrolls past, the way a plate is set down.
import { useEffect, useRef } from 'react'
import { srcSet, type ImgEntry } from '@rohit/kit/picture'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import imagesJson from '@/content/images.json'
import s from './Plate.module.css'

const images = imagesJson as unknown as Record<string, ImgEntry>

export function Plate({ frame, alt, className = '' }: { frame: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const img = images[`table/${frame}`]
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    let raf = 0
    const run = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (r.bottom < -80 || r.top > vh + 80) return
      const p = (r.top + r.height / 2) / vh - 0.5
      el.style.setProperty('--turn', `${(p * 46).toFixed(2)}deg`)
      el.style.setProperty('--lift', `${(Math.abs(p) * 0.08).toFixed(4)}`)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(run) }
    window.addEventListener('scroll', kick, { passive: true })
    kick()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', kick) }
  }, [])
  if (!img) return null
  return (
    <div className={`${s.plate} ${className}`} ref={ref}>
      <img src={`${img.src}-768.webp`} srcSet={srcSet(img, 'webp')} sizes="(min-width: 900px) 780px, 150vw" alt={alt} loading="lazy" decoding="async" width={img.w} height={img.h} />
    </div>
  )
}
