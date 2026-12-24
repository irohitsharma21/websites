'use client'

import { useEffect, useRef, useState } from 'react'
import { Picture } from '@rohit/kit/picture'
import { useQuality } from '@rohit/kit/quality'
import { usePrefersReducedMotion } from '@rohit/kit/reduced-motion'
import images from '@/content/images.json'
import type { HairLayerCfg, HairScene } from '@/lib/hair'
import s from './Hero.module.css'

const rgb = (hex: string): [number, number, number] => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255]

function layers(q: 'low' | 'mid' | 'high'): [HairLayerCfg, HairLayerCfg] {
  const n = q === 'high' ? 1 : q === 'mid' ? 0.5 : 0.24
  const segs = q === 'high' ? 52 : q === 'mid' ? 40 : 28
  return [
    {
      strands: Math.round(3000 * n),
      segs,
      seed: 11,
      alpha: 0.62,
      dark: rgb('#4A0C12'),
      mid: rgb('#D8401F'),
      spec: rgb('#FFC59A'),
      landscape: { c0: 0.82, c1: -0.46, amp: 0.085, freq: 1.0, phase: 0.08, thick: 0.4, twistF: 0.85, twistP: 0.12, end: 1.08 },
      portrait: { c0: 0.74, c1: -0.44, amp: 0.2, freq: 0.92, phase: 0.02, thick: 0.66, twistF: 0.8, twistP: 0.1, end: 0.86 },
    },
    {
      strands: Math.round(1500 * n),
      segs,
      seed: 29,
      alpha: 0.74,
      dark: rgb('#8A1C10'),
      mid: rgb('#FF5B36'),
      spec: rgb('#FFC9A3'),
      landscape: { c0: 0.27, c1: 0.34, amp: 0.07, freq: 1.25, phase: 0.5, thick: 0.15, twistF: 1.3, twistP: 0.42, end: 1.08 },
      portrait: { c0: 0.43, c1: -0.38, amp: 0.045, freq: 0.9, phase: 0.0, thick: 0.14, twistF: 1.25, twistP: 0.4, end: 0.8 },
    },
  ]
}

/** `poster`: one settled frame with share-image words, for /og/. */
export default function Hero({ poster = false }: { poster?: boolean }) {
  const quality = useQuality()
  const reduced = usePrefersReducedMotion() || poster
  const host = useRef<HTMLElement>(null)
  const back = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    if (!quality || !host.current || !back.current || !front.current) return
    let scene: HairScene | null = null
    let off = false
    const el = host.current
    const b = back.current
    const f = front.current
    import('@/lib/hair')
      .then(({ HairScene }) => {
        if (off) return
        const dpr = Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : quality === 'mid' ? 1.75 : 1.25)
        scene = new HairScene(el, [b, f], { dpr, animate: !reduced, layers: layers(quality) })
        setLive(true)
      })
      .catch(() => setLive(false))
    return () => {
      off = true
      scene?.destroy()
    }
  }, [quality, reduced])

  return (
    <section className={s.hero} ref={host} data-live={live || undefined} aria-labelledby="hero-h">
      <Picture img={images.hair} alt="" sizes="100vw" priority className={s.photo} placeholder="color" />
      <div className={s.shade} aria-hidden="true" />
      <canvas className={s.layer} ref={back} aria-hidden="true" />
      <h1 className={s.name} id="hero-h">
        <span aria-hidden="true" className={s.word}>
          <span>GE</span>
          <span>SU</span>
        </span>
        <span className={s.vh}>Gesu Salon &amp; Spa, Ludhiana</span>
      </h1>
      <canvas className={`${s.layer} ${s.front}`} ref={front} aria-hidden="true" />
      <div className={s.floor} aria-hidden="true" />
      {poster ? (
        <>
          <p className={s.posterWhat}>Salon &amp; Spa, Ludhiana</p>
          <p className={s.posterLine}>Cut, colour, facial, champi. One sitting, one bill.</p>
        </>
      ) : (
      <div className={s.copy}>
        <p className={s.line}>Cut, colour, facial, champi. One sitting, one bill.</p>
        <a className={s.cta} href="#what">
          Build your sitting
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M8 3v10M4 9l4 4 4-4" />
          </svg>
        </a>
        <p className={s.hint} aria-hidden="true">
          <span className={s.hintMouse}>Run your cursor through it</span>
          <span className={s.hintTouch}>Run a finger through it</span>
        </p>
      </div>
      )}
    </section>
  )
}
