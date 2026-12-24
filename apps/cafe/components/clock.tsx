'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { applyPalette } from '@/lib/palette'
import { clampDay, fmtClock, istNow } from '@/lib/time'

interface Clock {
  /** Minutes after midnight in India that the page is showing (live, or the hour being previewed). */
  t: number
  /** The real time in India. */
  liveMin: number
  /** False until the clock has been read in the browser. */
  ready: boolean
  /** True when the page is following the real clock. */
  live: boolean
  setPreview: (m: number | null) => void
  /** Ease the page to another time of day; null returns to the real clock. */
  glideTo: (m: number | null) => void
  stopGlide: () => void
  /** True while the whole baking day is being played through. */
  running: boolean
  runDay: () => void
}

const RUN_FROM = 5 * 60 + 39
const RUN_TO = 17 * 60 + 36

const Ctx = createContext<Clock>({ t: 720, liveMin: 720, ready: false, live: true, setPreview: () => {}, glideTo: () => {}, stopGlide: () => {}, running: false, runDay: () => {} })
export const useClock = () => useContext(Ctx)

export function ClockProvider({ children }: { children: ReactNode }) {
  const [liveMin, setLiveMin] = useState<number | null>(null)
  const [preview, setPreviewState] = useState<number | null>(null)
  const [running, setRunning] = useState(false)
  const raf = useRef(0)
  const tRef = useRef(720)

  useEffect(() => {
    const tick = () => setLiveMin(istNow().min)
    tick()
    const id = window.setInterval(tick, 1000)
    const onVis = () => document.visibilityState === 'visible' && tick()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  const t = preview ?? liveMin ?? 720
  tRef.current = t

  useEffect(() => {
    if (liveMin == null) return
    applyPalette(t)
  }, [t, liveMin])

  const stopGlide = useCallback(() => {
    cancelAnimationFrame(raf.current)
    setRunning(false)
  }, [])
  const setPreview = useCallback((m: number | null) => setPreviewState(m == null ? null : clampDay(Math.round(m))), [])
  const glideTo = useCallback(
    (m: number | null) => {
      cancelAnimationFrame(raf.current)
      setRunning(false)
      const target = m == null ? istNow().min : clampDay(m)
      const from = tRef.current
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const dist = Math.abs(target - from)
      if (reduce || dist < 2) {
        setPreviewState(m == null ? null : target)
        return
      }
      const dur = Math.min(1500, 520 + dist * 1.3)
      const start = performance.now()
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / dur)
        const e = 1 - Math.pow(1 - p, 4)
        if (p < 1) {
          setPreviewState(Math.round(from + (target - from) * e))
          raf.current = requestAnimationFrame(step)
        } else setPreviewState(m == null ? null : target)
      }
      raf.current = requestAnimationFrame(step)
    },
    [],
  )

  // The whole baking day in a dozen seconds, in three-minute steps: enough for the trays to fill smoothly without
  // recolouring the page on every frame.
  const runDay = useCallback(() => {
    cancelAnimationFrame(raf.current)
    const from = RUN_FROM
    const to = RUN_TO
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPreviewState(to)
      return
    }
    setRunning(true)
    const start = performance.now()
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 13000)
      setPreviewState(from + Math.round(((to - from) * p) / 3) * 3)
      if (p < 1) raf.current = requestAnimationFrame(step)
      else setRunning(false)
    }
    raf.current = requestAnimationFrame(step)
  }, [])

  const value = useMemo<Clock>(
    () => ({ t, liveMin: liveMin ?? 720, ready: liveMin != null, live: preview == null, setPreview, glideTo, stopGlide, running, runDay }),
    [t, liveMin, preview, setPreview, glideTo, stopGlide, running, runDay],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** "4:12:07 pm", ticking. Renders a fixed-width dash before the clock is read so nothing shifts. */
export function LiveClock({ seconds = true }: { seconds?: boolean }) {
  const [now, setNow] = useState<{ min: number; sec: number } | null>(null)
  useEffect(() => {
    const tick = () => setNow(istNow())
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])
  if (!now) return <span style={{ fontVariantNumeric: 'tabular-nums' }}>–:–– am</span>
  const [clock, half] = fmtClock(now.min).split('\u00a0')
  return (
    <time style={{ fontVariantNumeric: 'tabular-nums' }} suppressHydrationWarning>
      {clock}
      {seconds ? `:${String(now.sec).padStart(2, '0')}` : ''} {half}
    </time>
  )
}
