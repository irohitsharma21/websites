'use client'
// The poster and the take-apart scene. One pinned stage: giant VARPAL behind, the valve in real-time 3D in front.
// Scroll drives it: poster -> the valve comes apart part by part with its materials -> it goes back together.
// Without WebGL, on weak phones and with reduced motion the still poster stands in and the stage is one screen tall.
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { detectQuality } from '@rohit/kit/quality'
import type { PartKey, ValveScene } from '@/lib/valveScene'
import s from './Stage.module.css'

export interface StagePart {
  key: PartKey
  no: number
  name: string
  material: string
  side: 'l' | 'r'
}

export function Stage({ parts, model, slug, caption, facts }: { parts: StagePart[]; model: string; slug: string; caption: string; facts: string }) {
  const stage = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const word = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLDivElement>(null)
  const countN = useRef<HTMLElement>(null)
  const labels = useRef<(HTMLLIElement | null)[]>([])
  const [mode, setMode] = useState<'still' | 'live'>('still')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || detectQuality() === 'low') return
    const el = stage.current
    const pinEl = pin.current
    const cv = canvas.current
    if (!el || !pinEl || !cv) return
    let scene: ValveScene | null = null
    let dead = false
    let visible = true
    const coarse = window.matchMedia('(pointer: coarse)').matches

    const progress = () => {
      const r = el.getBoundingClientRect()
      const span = r.height - pinEl.offsetHeight
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
    }
    const onScroll = () => scene?.setProgress(progress())
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    const sync = () => {
      if (!scene) return
      if (visible && !document.hidden) scene.start()
      else scene.stop()
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      sync()
    })
    const ro = new ResizeObserver(() => {
      scene?.resize(pinEl.clientWidth, pinEl.clientHeight)
      onScroll()
    })

    const boot = async () => {
      try {
        const { createValveScene } = await import('@/lib/valveScene')
        if (dead) return
        scene = createValveScene(cv, {
          pixelRatio: Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2),
          onFrame: (f) => {
            const p = f.progress
            const w = pinEl.clientWidth
            if (word.current) {
              word.current.style.opacity = String(1 - 0.86 * Math.min(1, Math.max(0, (p - 0.04) / 0.16)))
              word.current.style.transform = `translate3d(0, ${-p * 60}px, 0) scale(${1 + f.explode * 0.06})`
            }
            if (copy.current) {
              const o = 1 - Math.min(1, p / 0.07)
              copy.current.style.opacity = String(o)
              copy.current.style.visibility = o < 0.02 ? 'hidden' : 'visible'
              copy.current.style.transform = `translate3d(0, ${-p * 240}px, 0)`
            }
            if (tag.current) tag.current.style.opacity = String(1 - Math.min(1, p / 0.07))
            if (title.current) {
              const o = Math.min(1, Math.max(0, (p - 0.1) / 0.06)) * (1 - Math.min(1, Math.max(0, (p - 0.84) / 0.06)))
              title.current.style.opacity = String(o)
              title.current.style.visibility = o < 0.02 ? 'hidden' : 'visible'
            }
            if (count.current && countN.current) {
              const o = Math.min(1, Math.max(0, (p - 0.1) / 0.06)) * (1 - Math.min(1, Math.max(0, (p - 0.9) / 0.06)))
              count.current.style.opacity = String(o)
              const n = String(f.labels.reduce((a, l) => a + (l.out > 0.5 ? 1 : 0), 0))
              if (countN.current.textContent !== n) countN.current.textContent = n
            }
            if (end.current) {
              const o = Math.min(1, Math.max(0, (p - 0.92) / 0.06))
              end.current.style.opacity = String(o)
              end.current.style.visibility = o < 0.02 ? 'hidden' : 'visible'
            }
            const gap = w < 700 ? 22 : Math.min(150, Math.max(96, w * 0.09))
            for (const l of f.labels) {
              const i = parts.findIndex((x) => x.key === l.key)
              const node = labels.current[i]
              if (!node) continue
              const side = parts[i].side
              node.style.opacity = String(l.out)
              node.style.visibility = l.out < 0.02 ? 'hidden' : 'visible'
              node.style.transform = `translate3d(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px, 0)`
              const room = side === 'r' ? w - l.x - gap - 20 : l.x - gap - 20
              node.style.setProperty('--room', `${Math.max(70, Math.min(w < 1200 ? 280 : 340, room))}px`)
            }
          },
        })
        scene.resize(pinEl.clientWidth, pinEl.clientHeight)
        scene.setProgress(progress(), true)
        await scene.prepare()
        if (dead) return
        ;(window as unknown as { __valve?: ValveScene }).__valve = scene
        setMode('live')
        sync()
        requestAnimationFrame(() => requestAnimationFrame(() => !dead && setReady(true)))
        io.observe(el)
        ro.observe(pinEl)
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('pointermove', onPointer, { passive: true })
        document.addEventListener('visibilitychange', sync)
      } catch {
        setMode('still')
      }
    }
    const idle = window.setTimeout(boot, 350)
    return () => {
      dead = true
      window.clearTimeout(idle)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', sync)
      scene?.dispose()
    }
  }, [parts])

  return (
    <section ref={stage} className={s.stage} data-mode={mode} aria-label="Varpal Valves">
      <div ref={pin} className={s.pin}>
        <div ref={word} className={s.word} aria-hidden="true">
          <span>
            <i>VAR</i>
          </span>
          <span>
            <i>PAL</i>
          </span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.poster} data-hide={ready} src="/valve-poster.webp" width={900} height={1800} alt={`The ${model} cast steel gate valve with a yellow handwheel`} fetchPriority="high" decoding="async" />
        <canvas ref={canvas} className={s.canvas} data-on={ready} aria-hidden="true" />

        <div ref={tag} className={`wrap ${s.tag}`}>
          <p>
            <b>Fig. 01</b>
            {caption}
          </p>
          <p>{facts}</p>
        </div>

        <div ref={copy} className={`wrap ${s.copy}`}>
          <div>
            <h1 className={s.h1}>
              Industrial valves, <span>DN 15 to DN 600.</span>
            </h1>
            <p className={s.sub}>Cast, machined and pressure tested at Focal Point, Jalandhar.</p>
          </div>
          <div className={s.actions}>
            <Link href="/products/" className="btn btn-primary">
              Open the catalogue
              <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true">
                <path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </Link>
            <span className={s.hint} aria-hidden="true">
              <i /> Scroll to take it apart
            </span>
          </div>
        </div>

        <div ref={title} className={`wrap ${s.title}`}>
          <h2>
            <span className="model">{model}</span> taken apart
          </h2>
          <p>Eight parts hold 19.6 bar. Each one is named on the datasheet.</p>
        </div>

        <div ref={count} className={s.count} aria-hidden="true">
          <b ref={countN}>0</b>
          <span>of {parts.length} parts out</span>
        </div>

        <ol className={s.labels} aria-label={`Parts of the ${model} gate valve`}>
          {parts.map((p, i) => (
            <li
              key={p.key}
              ref={(n) => {
                labels.current[i] = n
              }}
              data-side={p.side}
            >
              <span className={s.dot} />
              <span className={s.lead} />
              <span className={s.txt}>
                <b>
                  <em>{p.no}</em>
                  {p.name}
                </b>
                <small>{p.material}</small>
              </span>
            </li>
          ))}
        </ol>

        <div ref={end} className={`wrap ${s.end}`}>
          <p>Back together, and tested at 30 bar before it is packed.</p>
          <Link href={`/products/${slug}/`} className="btn btn-primary">
            {model} datasheet
          </Link>
        </div>
      </div>
    </section>
  )
}
