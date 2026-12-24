'use client'
// The stones on the tray, seen as two window shutters swing open.
import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import images from '@/content/images.json'
import css from './TrayWindow.module.css'

type Img = { src: string; w: number; h: number; widths: number[] }
const M = images as unknown as Record<string, Img>
const set = (k: string, ext: string) => M[k].widths.map((w) => `${M[k].src}-${w}.${ext} ${w}w`).join(', ')

export function TrayWindow() {
  const ref = useRef<HTMLElement>(null)
  const [state, setState] = useState<'plain' | 'shut' | 'open'>('plain')
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return
    setState('shut')
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setState('open')
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const wide = 'visit/tray-wide'
  const tall = 'visit/tray-tall'
  return (
    <figure className={css.window} ref={ref} data-state={state}>
      <div className={css.frame}>
        <picture>
          <source media="(max-width: 699px), (orientation: portrait)" type="image/avif" srcSet={set(tall, 'avif')} sizes="100vw" />
          <source media="(max-width: 699px), (orientation: portrait)" type="image/webp" srcSet={set(tall, 'webp')} sizes="100vw" />
          <source type="image/avif" srcSet={set(wide, 'avif')} sizes="100vw" />
          <img src={`${M[wide].src}-1080.webp`} srcSet={set(wide, 'webp')} sizes="100vw" width={M[wide].w} height={M[wide].h} fetchPriority="high" decoding="async" alt="A diamond, a ruby, an emerald and a sapphire lying loose on a white tray in window light, with a folding loupe beside them and a lab report behind." />
        </picture>
        <span className={css.shutter} aria-hidden="true" />
        <span className={css.shutter} aria-hidden="true" />
      </div>
      <figcaption>Four stones on the tray, drawn three times life size. The picture is a render made for this concept site.</figcaption>
    </figure>
  )
}
