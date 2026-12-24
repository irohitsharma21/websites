'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'
import Link from 'next/link'
import { seriesById, srcSet, type Frame } from '../content/frames'
import { EASE, fitBox, flip, reducedMotion, type Box } from '../lib/fit'
import v from './Viewer.module.css'

export interface ViewerApi {
  close: () => void
}
interface Props {
  list: Frame[]
  index: number
  /** True when opened from a frame on the sheet: the picture travels from there. */
  animateIn: boolean
  ext: 'avif' | 'webp'
  thumbOf: (id: string) => HTMLImageElement | null
  onIndex: (i: number) => void
  onClosed: () => void
  api: RefObject<ViewerApi | null>
}
interface Ghost {
  frame: Frame
  box: Box
  low: string
  from: number
  dir: number
}

function Leaving({ g, ext, onDone }: { g: Ghost; ext: string; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const a = el.animate(
      [
        { opacity: 1, transform: `translateX(${g.from}px)` },
        { opacity: 0, transform: `translateX(${g.from - g.dir * 72}px)` },
      ],
      { duration: reducedMotion() ? 120 : 280, easing: EASE, fill: 'forwards' },
    )
    a.finished.then(onDone, onDone)
    return () => a.cancel()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div
      ref={ref}
      className={v.fig}
      aria-hidden="true"
      style={{ left: g.box.x, top: g.box.y, width: g.box.w, height: g.box.h, backgroundImage: `url(${g.low})`, backgroundColor: g.frame.color }}
    >
      <img src={`${g.frame.src}-1080.${ext}`} srcSet={srcSet(g.frame, ext as 'avif')} sizes={`${Math.ceil(g.box.w)}px`} alt="" data-ready="" draggable={false} />
    </div>
  )
}

export default function Viewer({ list, index, animateIn, ext, thumbOf, onIndex, onClosed, api }: Props) {
  const dlg = useRef<HTMLDialogElement>(null)
  const fig = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [ghost, setGhost] = useState<Ghost | null>(null)
  const opened = useRef(false)
  const closing = useRef(false)
  const dir = useRef(0)
  const drag = useRef<{ id: number; x: number; y: number; t: number; axis: null | 'x' | 'y'; dx: number; dy: number; grey: boolean } | null>(null)

  const frame = list[index]
  const ar = frame.w / frame.h
  const box = size ? fitBox(ar, size.w, size.h) : null
  const sr = seriesById(frame.series)!
  const low = (f: Frame) => thumbOf(f.id)?.currentSrc || `${f.src}-360.${ext}`

  // Open as a modal, lock the page behind, keep the stage measured.
  useLayoutEffect(() => {
    const d = dlg.current!
    if (!d.open) d.showModal()
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    const measure = () => {
      const r = d.getBoundingClientRect()
      setSize({ w: r.width, h: r.height })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('resize', measure)
      root.style.overflow = prev
    }
  }, [])

  // The move: the picture leaves its frame on the sheet and grows to full screen. No cut.
  useLayoutEffect(() => {
    if (!box || opened.current) return
    opened.current = true
    const t = thumbOf(frame.id)
    const d = dlg.current!
    if (animateIn && t && !reducedMotion()) {
      fig.current!.animate([{ transform: flip(t.getBoundingClientRect(), box) }, { transform: 'none' }], { duration: 640, easing: EASE })
      back.current!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460, easing: EASE })
    } else {
      d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box])

  // Next and previous: the new picture arrives from the side it lives on.
  const firstId = useRef(frame.id)
  useLayoutEffect(() => {
    if (frame.id === firstId.current && dir.current === 0) return
    firstId.current = ''
    const still = reducedMotion()
    fig.current?.animate(
      [
        { opacity: 0, transform: still ? 'none' : `translateX(${dir.current * 72}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: still ? 160 : 420, easing: EASE },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame.id])

  // Have the neighbours decoded before they are asked for.
  useEffect(() => {
    if (!size) return
    const keep: HTMLImageElement[] = []
    for (const k of [index + 1, index - 1]) {
      const f = list[k]
      if (!f) continue
      const b = fitBox(f.w / f.h, size.w, size.h)
      const im = new Image()
      im.sizes = `${Math.ceil(b.w)}px`
      im.srcset = srcSet(f, ext)
      im.src = `${f.src}-1080.${ext}`
      im.decode?.().catch(() => {})
      keep.push(im)
    }
    return () => {
      keep.length = 0
    }
  }, [index, list, size, ext])

  const go = useCallback(
    (to: number, from = 0) => {
      if (closing.current || !box) return
      const n = Math.max(0, Math.min(list.length - 1, to))
      const f = fig.current
      if (n === index) {
        // end of the sheet: the picture leans and comes back
        const lean = to > index ? -28 : 28
        if (f && !reducedMotion()) f.animate([{ transform: 'none' }, { transform: `translateX(${lean}px)` }, { transform: 'none' }], { duration: 420, easing: EASE })
        return
      }
      dir.current = n > index ? 1 : -1
      if (f) f.style.transform = ''
      setGhost({ frame, box, low: low(frame), from, dir: dir.current })
      onIndex(n)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [box, frame, index, list.length, onIndex],
  )

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const d = dlg.current!
    const f = fig.current
    const done = () => {
      if (d.open) d.close()
      onClosed()
    }
    const t = thumbOf(frame.id)
    d.dataset.closing = ''
    if (!t || !f || !box || reducedMotion()) {
      d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-out', fill: 'forwards' }).finished.then(done, done)
      return
    }
    // If you moved to another picture, bring its frame into view behind the viewer first.
    let r = t.getBoundingClientRect()
    if (r.top < 12 || r.bottom > window.innerHeight - 12) {
      t.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior })
      r = t.getBoundingClientRect()
    }
    const cur = f.style.transform || 'none'
    f.style.transform = ''
    const b = back.current!
    const o = b.style.opacity || '1'
    b.style.opacity = ''
    b.animate([{ opacity: Number(o) }, { opacity: 0 }], { duration: 440, easing: 'cubic-bezier(0.3, 0, 0.2, 1)', fill: 'forwards' })
    f.animate([{ transform: cur }, { transform: flip(r, box) }], { duration: 520, easing: 'cubic-bezier(0.3, 0, 0.1, 1)', fill: 'forwards' }).finished.then(done, done)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box, frame.id, onClosed, thumbOf])

  useEffect(() => {
    api.current = { close }
    return () => {
      api.current = null
    }
  }, [api, close])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') go(index + 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') go(index - 1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(list.length - 1)
    else return
    e.preventDefault()
  }

  // Touch and mouse: drag sideways for the next picture, pull down to put it back on the sheet.
  const settle = () => {
    const f = fig.current
    const b = back.current
    if (!f || !b) return
    const cur = f.style.transform || 'none'
    f.style.transform = ''
    f.animate([{ transform: cur }, { transform: 'none' }], { duration: 360, easing: EASE })
    const o = b.style.opacity
    b.style.opacity = ''
    if (o) b.animate([{ opacity: Number(o) }, { opacity: 1 }], { duration: 360, easing: EASE })
  }
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || closing.current) return
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), axis: null, dx: 0, dy: 0, grey: e.target === e.currentTarget }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current
    const f = fig.current
    if (!g || g.id !== e.pointerId || !f) return
    g.dx = e.clientX - g.x
    g.dy = e.clientY - g.y
    if (!g.axis) {
      if (Math.abs(g.dx) < 8 && Math.abs(g.dy) < 8) return
      g.axis = Math.abs(g.dx) > Math.abs(g.dy) ? 'x' : 'y'
    }
    if (g.axis === 'x') {
      const end = (index === 0 && g.dx > 0) || (index === list.length - 1 && g.dx < 0)
      f.style.transform = `translateX(${g.dx * (end ? 0.28 : 1)}px)`
    } else {
      const dy = Math.max(0, g.dy)
      const p = Math.min(1, dy / (window.innerHeight * 0.7))
      f.style.transform = `translate(${g.dx * 0.5}px, ${dy}px) scale(${1 - p * 0.4})`
      if (back.current) back.current.style.opacity = String(1 - p * 0.8)
    }
  }
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current
    drag.current = null
    if (!g || g.id !== e.pointerId) return
    if (!g.axis) {
      if (e.type === 'pointerup' && g.grey) close() // a click on the grey puts the picture back
      return
    }
    const dt = Math.max(1, performance.now() - g.t)
    if (e.type === 'pointercancel') return settle()
    if (g.axis === 'x') {
      const want = Math.abs(g.dx) > 64 || Math.abs(g.dx / dt) > 0.45
      const n = index + (g.dx < 0 ? 1 : -1)
      if (want && n >= 0 && n < list.length) go(n, g.dx)
      else settle()
    } else if (g.dy > 96 || g.dy / dt > 0.55) close()
    else settle()
  }

  return (
    <dialog
      ref={dlg}
      className={v.dlg}
      aria-label={`Frame ${frame.n}: ${frame.title}`}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClose={() => {
        if (!closing.current) {
          closing.current = true
          onClosed()
        }
      }}
      onKeyDown={onKey}
    >
      <div ref={back} className={v.back} />
      <div className={v.stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {ghost && <Leaving key={ghost.frame.id} g={ghost} ext={ext} onDone={() => setGhost(null)} />}
        {box && (
          <div
            ref={fig}
            key={frame.id}
            className={v.fig}
            style={{ left: box.x, top: box.y, width: box.w, height: box.h, backgroundImage: `url(${low(frame)})`, backgroundColor: frame.color }}
          >
            <img
              src={`${frame.src}-1080.${ext}`}
              srcSet={srcSet(frame, ext)}
              sizes={`${Math.ceil(box.w)}px`}
              alt={frame.alt}
              width={frame.w}
              height={frame.h}
              decoding="async"
              draggable={false}
              onLoad={(e) => e.currentTarget.setAttribute('data-ready', '')}
              ref={(el) => {
                if (el && el.complete && el.naturalWidth) el.setAttribute('data-ready', '')
              }}
            />
          </div>
        )}
      </div>

      <div className={v.top}>
        <p className={v.count}>
          <span className={v.no}>{frame.n}</span>
          <span>
            {index + 1} of {list.length}
            <span className={v.sr}> · {sr.name}</span>
          </span>
        </p>
        <button type="button" className={v.icon} onClick={close} aria-label="Close and go back to the sheet">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>

      <div className={v.bottom}>
        <div className={v.cap} aria-live="polite" key={frame.id}>
          <h2>{frame.title}</h2>
          <p>
            Stock photograph by{' '}
            <a href={`https://unsplash.com/photos/${frame.page}`} target="_blank" rel="noopener noreferrer">
              {frame.author}
            </a>{' '}
            on Unsplash, graded for this concept. <Link href={`/enquire/?about=${frame.series}`}>Ask for work like this</Link>
          </p>
        </div>
      </div>
      <div className={v.arrows}>
        <button type="button" className={v.icon} onClick={() => go(index - 1)} aria-label="Previous frame" aria-disabled={index === 0}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M20 12H5M11 5l-7 7 7 7" />
          </svg>
        </button>
        <button type="button" className={v.icon} onClick={() => go(index + 1)} aria-label="Next frame" aria-disabled={index === list.length - 1}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M4 12h15M13 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </dialog>
  )
}
