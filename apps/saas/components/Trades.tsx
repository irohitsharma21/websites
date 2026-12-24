'use client'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { TRADES } from '@/content/trades'
import type { Ride } from './ride'
import s from './Trades.module.css'

const N = TRADES.length

/** Made for shops: the page holds still while one scooter is reloaded for each trade in turn. */
export default function Trades() {
  const [at, setAt] = useState(0)
  const [live, setLive] = useState(false)
  const [prev, setPrev] = useState<number | null>(null)
  const wrap = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const pic = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tabs = useRef<HTMLDivElement>(null)
  const ride = useRef<Ride | null>(null)
  const atRef = useRef(0)

  const go = (i: number) => {
    if (i === atRef.current) return
    setPrev(atRef.current)
    atRef.current = i
    setAt(i)
    ride.current?.show(TRADES[i].id)
  }

  // the scooter is fetched two screens before it is needed, and never before the visitor scrolls, so it takes nothing
  // from the first screen; the still under it is the poster and the fallback
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    let dead = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        import('./ride').then(async ({ createRide }) => {
          if (dead || !canvas.current || !pic.current) return
          try {
            const made = await createRide(canvas.current, pic.current, TRADES[atRef.current].id, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
            if (dead) {
              made.dispose()
              return
            }
            ride.current = made
            made.show(TRADES[atRef.current].id)
            setLive(true)
          } catch {
            /* no WebGL: the still stays */
          }
        })
      },
      { rootMargin: '1800px 0px' },
    )
    const begin = () => io.observe(el)
    if (window.scrollY > 0) begin()
    else window.addEventListener('scroll', begin, { once: true, passive: true })
    return () => {
      dead = true
      window.removeEventListener('scroll', begin)
      io.disconnect()
      ride.current?.dispose()
      ride.current = null
    }
  }, [])

  // scroll reloads the scooter
  const span = () => {
    const w = wrap.current
    const p = pin.current
    return w && p ? w.offsetHeight - p.offsetHeight : 0
  }
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const w = wrap.current
      const room = span()
      if (!w || room < 200) return
      const p = -w.getBoundingClientRect().top / room
      go(Math.max(0, Math.min(N - 1, Math.floor(p * N))))
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    window.addEventListener('scroll', on, { passive: true })
    on()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
    }
  }, [])

  const choose = (i: number) => {
    const room = span()
    const w = wrap.current
    if (w && room >= 200) window.scrollTo({ top: window.scrollY + w.getBoundingClientRect().top + (room * (i + 0.5)) / N, behavior: 'instant' })
    go(i)
  }
  // reached by Tab from outside the scene: go to where this trade is on show, so the page and the tab agree
  const onFocus = () => {
    const w = wrap.current
    if (!w || span() < 200) return
    const r = w.getBoundingClientRect()
    if (r.top > 1 || r.bottom < window.innerHeight - 1) {
      const i = atRef.current
      requestAnimationFrame(() => choose(i))
    }
  }
  const onKey = (e: KeyboardEvent) => {
    const next = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: N - 1 }[e.key]
    if (next == null) return
    e.preventDefault()
    const i = (next + N) % N
    choose(i)
    tabs.current?.querySelectorAll<HTMLButtonElement>('button')[i]?.focus({ preventScroll: true })
  }
  const t = TRADES[at]
  const word = (i: number, cls: string) => (
    <div key={`${i}-${cls}`} className={`${s.word} ${cls} ${TRADES[i].lines.length > 1 ? s.two : ''}`} style={{ '--fs': TRADES[i].fs, '--fsm': TRADES[i].fsm } as CSSProperties}>
      {TRADES[i].lines.map((l) => (
        <span key={l}>
          <b>{l}</b>{' '}
        </span>
      ))}
    </div>
  )

  return (
    <section ref={wrap} className={s.wrap} aria-labelledby="h-trades">
      <div ref={pin} className={s.pin}>
        <h2 id="h-trades" className={s.h2}>
          Made for shops that deliver in their own town.
        </h2>
        <div ref={pic} className={s.pic}>
          <div className={s.words} aria-hidden="true">
            {prev != null && prev !== at && word(prev, s.out)}
            {word(at, s.in)}
          </div>
          <picture className={live ? s.gone : undefined}>
            <source media="(max-width: 759px)" srcSet={`/img/ride-${t.id}-tall.webp`} width={780} height={1300} />
            <img className={s.still} src={`/img/ride-${t.id}.webp`} width={1440} height={780} alt="" loading="lazy" decoding="async" />
          </picture>
          <canvas ref={canvas} className={s.gl} aria-hidden="true" />
        </div>
        <div className={s.foot}>
          <p id="trade-panel" role="tabpanel" aria-labelledby={`trade-${t.id}`} className={s.does}>
            {t.does}
          </p>
          <div ref={tabs} role="tablist" aria-label="Kind of shop" className={s.tabs} onKeyDown={onKey} onFocus={onFocus}>
            {TRADES.map((x, i) => (
              <button key={x.id} type="button" role="tab" id={`trade-${x.id}`} aria-selected={i === at} aria-controls="trade-panel" tabIndex={i === at ? 0 : -1} onClick={() => choose(i)}>
                {x.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
