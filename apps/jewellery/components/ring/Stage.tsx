'use client'
// The ring stage: a poster first, then the live ring; a pre-rendered turntable where real-time is not wise.
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { useQuality, webglInfo } from '@rohit/kit/quality'
import { usePrefersReducedMotion } from '@rohit/kit/reduced-motion'
import images from '@/content/images.json'
import { describe, DEFAULT_DESIGN } from '@/lib/design'
import { useDesign } from '@/lib/store'
import type { Pose } from '@/lib/ring/scene'
import type { RingClient } from '@/lib/ring/client'
import css from './Stage.module.css'

export const SAMPLE_ENGRAVING = 'For Meera · 2027'
export const FRAMES = 36
const poster = (images as unknown as Record<string, ImgEntry>)['ring/poster']

export interface StageHandle {
  setPose(p: Pose): void
}
interface Props {
  className?: string
  sizes: string
  priority?: boolean
  hint?: boolean
  /** Name of a pre-rendered still to show instead of the turntable when the ring is not live. */
  still?: string | null
  initialPose?: Pose
}

const HERO: Pose = { yaw: -0.55, pitch: 0.62, zoom: 1.08, focus: 0.1, free: 1, drift: 1 }

export const Stage = forwardRef<StageHandle, Props>(function Stage({ className, sizes, priority, hint = true, still = null, initialPose }, ref) {
  const quality = useQuality()
  const reduced = usePrefersReducedMotion()
  const design = useDesign()
  const box = useRef<HTMLDivElement>(null)
  const api = useRef<RingClient | null>(null)
  const pose = useRef<Pose>(initialPose ?? HERO)
  const designRef = useRef(design)
  designRef.current = design
  const [live, setLive] = useState(false)
  const [failed, setFailed] = useState(false)
  const [touched, setTouched] = useState(false)
  const [frame, setFrame] = useState(0)
  const [framesReady, setFramesReady] = useState(false)
  const angle = useRef(0)
  const drag = useRef<{ x: number; y: number; last: number; on: boolean; id: number } | null>(null)

  const mode: 'wait' | 'live' | 'frames' =
    quality == null ? 'wait' : quality === 'low' || reduced || failed || !webglInfo().supported || webglInfo().software ? 'frames' : 'live'

  useImperativeHandle(ref, () => ({
    setPose(p: Pose) {
      pose.current = p
      api.current?.setPose(p)
    },
  }))

  // live ring: three.js arrives after the first paint, when the stage is near the screen
  useEffect(() => {
    if (mode !== 'live' || !box.current) return
    let dead = false
    let made: RingClient | null = null
    const el = box.current
    // the canvas is made here, not in JSX: once handed to a worker it cannot be handed over twice
    const canvas = document.createElement('canvas')
    canvas.className = css.canvas
    canvas.setAttribute('aria-hidden', 'true')
    el.insertBefore(canvas, el.querySelector('p'))
    let visible = false
    const sync = () => {
      if (!made) return
      if (visible && !document.hidden) made.start()
      else made.stop()
    }
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting
        sync()
      },
      { rootMargin: '80px' },
    )
    const ro = new ResizeObserver(() => made?.setSize(el.clientWidth, el.clientHeight))
    const boot = () => {
      import('@/lib/ring/client')
        .then(async ({ createRing }) => {
          if (dead) return
          const r = await createRing(canvas, {
            quality: quality === 'high' ? 'high' : 'mid',
            envUrl: '/env/studio-384.hdr',
            sampleEngraving: SAMPLE_ENGRAVING,
            onFirstFrame: () => !dead && setLive(true),
            onError: () => !dead && setFailed(true),
          })
          if (dead) {
            r.dispose()
            return
          }
          made = r
          api.current = r
          r.setSize(el.clientWidth, el.clientHeight)
          r.setPose(pose.current, true)
          r.setDesign(designRef.current)
          io.observe(el)
          ro.observe(el)
          document.addEventListener('visibilitychange', sync)
        })
        .catch(() => !dead && setFailed(true))
    }
    const idle = typeof window.requestIdleCallback === 'function'
    const t = idle ? window.requestIdleCallback(boot, { timeout: 1200 }) : window.setTimeout(boot, 300)
    return () => {
      dead = true
      if (idle) window.cancelIdleCallback(t)
      else window.clearTimeout(t)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', sync)
      made?.dispose()
      api.current = null
      canvas.remove()
      setLive(false)
    }
  }, [mode, quality])

  useEffect(() => {
    api.current?.setDesign(design)
  }, [design, live])

  // turntable frames: fetched only when this visitor will actually use them
  const loadFrames = useCallback(() => {
    if (framesReady) return
    let left = FRAMES
    for (let i = 0; i < FRAMES; i++) {
      const im = new Image()
      im.onload = im.onerror = () => {
        if (--left === 0) setFramesReady(true)
      }
      im.src = `/seq/ring-${String(i).padStart(2, '0')}.webp`
    }
  }, [framesReady])
  useEffect(() => {
    if (mode !== 'frames') return
    const t = window.setTimeout(loadFrames, 1500)
    return () => window.clearTimeout(t)
  }, [mode, loadFrames])

  const turnBy = useCallback(
    (rad: number, viaKey = false) => {
      if (mode === 'live' && api.current) {
        if (viaKey) api.current.kick(rad)
        else api.current.dragBy(rad)
      }
      angle.current += rad
      const step = (Math.PI * 2) / FRAMES
      const f = ((Math.round(angle.current / step) % FRAMES) + FRAMES) % FRAMES
      setFrame(f)
    },
    [mode],
  )

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, last: e.clientX, on: false, id: e.pointerId }
    if (e.pointerType === 'mouse') begin(e)
  }
  const begin = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.on) return
    d.on = true
    d.last = e.clientX
    try {
      e.currentTarget.setPointerCapture(d.id)
    } catch {
      /* pointer already gone */
    }
    api.current?.dragStart()
    setTouched(true)
    if (mode === 'frames') loadFrames()
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    if (!d.on) {
      const dx = Math.abs(e.clientX - d.x)
      const dy = Math.abs(e.clientY - d.y)
      if (dx > 7 && dx > dy * 1.1) begin(e)
      else return
    }
    const w = box.current?.clientWidth ?? 400
    turnBy(((e.clientX - d.last) / Math.min(w, 720)) * 4.4)
    d.last = e.clientX
  }
  const onUp = () => {
    if (drag.current?.on) api.current?.dragEnd()
    drag.current = null
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    setTouched(true)
    if (mode === 'frames') loadFrames()
    turnBy(e.key === 'ArrowLeft' ? -Math.PI / 9 : Math.PI / 9, true)
  }

  const deg = ((Math.round((angle.current * 180) / Math.PI) % 360) + 360) % 360
  const showStill = mode === 'frames' && still
  const custom = mode === 'frames' && describe(design) !== describe(DEFAULT_DESIGN)

  return (
    <div
      ref={box}
      className={`${css.stage} ${className ?? ''}`}
      data-live={live ? '' : undefined}
      data-mode={mode}
      data-turned={mode === 'frames' && (framesReady || frame !== 0 || !!still) ? '' : undefined}
      role="slider"
      tabIndex={0}
      aria-label="The ring. Turn it with the left and right arrow keys, or drag."
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={deg}
      aria-valuetext={`Turned ${deg} degrees`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
    >
      {poster ? (
        <Picture img={poster} alt="" sizes={sizes} priority={priority} className={css.poster} imgClassName={css.posterImg} placeholder="none" draggable={false} />
      ) : null}
      {mode === 'frames' && (framesReady || frame !== 0) && !showStill ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={css.frame} src={`/seq/ring-${String(frame).padStart(2, '0')}.webp`} alt="" width={720} height={720} draggable={false} />
      ) : null}
      {mode === 'frames'
        ? ['stone', 'claws', 'inside'].map((name) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={name} className={css.still} data-on={still === name ? '' : undefined} src={`/seq/pose-${name}.webp`} alt="" width={720} height={720} loading="lazy" draggable={false} />
          ))
        : null}
      {
        <p className={css.hint} data-gone={touched || !hint || custom ? '' : undefined} aria-hidden="true">
          <svg viewBox="0 0 44 12" width="44" height="12" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M6 1 1 6l5 5M38 1l5 5-5 5M1 6h42" />
          </svg>
          Drag to turn
        </p>
      }
      {custom ? <p className={css.note}>Still preview: 18k yellow gold with a round diamond. Your choices are in the price slip.</p> : null}
    </div>
  )
})
