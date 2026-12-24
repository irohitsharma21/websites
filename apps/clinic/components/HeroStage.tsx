'use client'
// Mounts the 3D still life after first paint. The poster (colour, giant word, question) is plain HTML
// and is complete without it; a still picture sits underneath until the canvas has drawn.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { StillLife } from './scene'
import { T } from './T'
import s from './hero.module.css'

declare global {
  interface Window {
    __tasalliPoster?: () => string
  }
}

export function HeroStage({ still }: { still?: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const el = canvas.current
    const box = wrap.current
    if (!el || !box) return
    // Reduced motion: the still picture is the poster; no 3D is loaded at all.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const phone = window.matchMedia('(max-width: 899px)').matches
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    let life: StillLife | null = null
    let dead = false
    let seen = true
    let booted = false

    // The still cut-out (with its own steam) is on screen from the first paint. The live scene takes over
    // a few seconds later, or as soon as a mouse moves, so its set-up never competes with the page loading
    // or with a first touch-scroll on a phone.
    const boot = () => {
      if (booted || dead) return
      booted = true
      window.removeEventListener('pointermove', boot)
      import('./scene')
        .then(({ createStillLife }) => {
          if (dead) return
          life = createStillLife(el, { phone, still: false })
          window.__tasalliPoster = () => life!.snapshot()
          setLive(true)
          if (seen && !document.hidden) life.start()
        })
        .catch(() => {
          /* no WebGL: the still picture and the type carry the poster */
        })
    }
    const idle = window.setTimeout(boot, 3800)
    if (fine) window.addEventListener('pointermove', boot, { passive: true, once: true })

    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && !document.hidden) life?.start()
      else life?.stop()
    })
    io.observe(box)
    const onVis = () => (document.hidden || !seen ? life?.stop() : life?.start())
    document.addEventListener('visibilitychange', onVis)
    const ro = new ResizeObserver(() => life?.resize())
    ro.observe(box)
    const onMove = (e: PointerEvent) => life?.pointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    if (fine) window.addEventListener('pointermove', onMove, { passive: true })

    return () => {
      dead = true
      window.clearTimeout(idle)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointermove', boot)
      life?.dispose()
      delete window.__tasalliPoster
    }
  }, [])

  return (
    <div className={s.stage} ref={wrap} role="img" aria-label="A cup of chai, a paper token and a stethoscope">
      {still && (
        <div className={`${s.still} ${live ? s.stillOff : ''}`}>
          {still}
          <span className={s.steam} />
          <span className={`${s.steam} ${s.steam2}`} />
        </div>
      )}
      <canvas ref={canvas} className={`${s.canvas} ${live ? s.canvasOn : ''}`} aria-hidden />
      <TokenBoard />
    </div>
  )
}

/** The waiting-room display: it counts up to the number on the paper token. */
function TokenBoard() {
  const [n, setN] = useState(14)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setN(11)
    let v = 11
    let timer = 0
    const tick = () => {
      v = v >= 14 ? 11 : v + 1
      setN(v)
      timer = window.setTimeout(tick, v === 14 ? 5200 : 2100)
    }
    timer = window.setTimeout(tick, 1800)
    return () => window.clearTimeout(timer)
  }, [])
  const yours = n === 14
  return (
    <div className={`${s.board} ${yours ? s.boardYours : ''}`} aria-hidden>
      <span className={s.boardLabel}>{yours ? <T en="Your turn" hi="आपकी बारी" /> : <T en="Now serving" hi="अभी नंबर" />}</span>
      <span className={s.boardNum} key={n}>
        {n}
      </span>
    </div>
  )
}
