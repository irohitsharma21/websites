'use client'
import { useEffect, useRef, type MutableRefObject } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { startThermal, type ThermalHandle } from '@/lib/heat/thermal'
import s from './Thermal.module.css'

export interface ThermalProps {
  heat: number
  lifter?: boolean
  /** Feet position (0..1, y up) and body size, for narrow and wide boxes. */
  place: (w: number, h: number) => { at: [number, number]; scale: number }
  handle?: MutableRefObject<ThermalHandle | null>
  className?: string
}

/** The live thermal picture. A finger or a mouse leaves warmth behind. Where WebGL is missing, a still gradient shows. */
export default function Thermal({ heat, lifter = true, place, handle, className }: ThermalProps) {
  const box = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const own = useRef<ThermalHandle | null>(null)
  const heatRef = useRef(heat)
  heatRef.current = heat

  useEffect(() => {
    const c = cv.current
    const el = box.current
    if (!c || !el) return
    const r = el.getBoundingClientRect()
    const t = startThermal(c, { ...place(r.width, r.height), lifter, still: prefersReducedMotion() })
    if (!t) return
    own.current = t
    if (handle) handle.current = t
    t.setHeat(heatRef.current)
    el.dataset.live = ''
    const ro = new ResizeObserver(([e]) => {
      const p = place(e.contentRect.width, e.contentRect.height)
      t.place(p.at, p.scale)
    })
    ro.observe(el)
    let last = 0
    const move = (e: PointerEvent) => {
      if (e.timeStamp - last < 70) return
      last = e.timeStamp
      const b = el.getBoundingClientRect()
      const x = (e.clientX - b.left) / b.width
      const y = (e.clientY - b.top) / b.height
      if (x >= 0 && x <= 1 && y >= 0 && y <= 1) t.touch(x, y, 0.3)
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', move, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
      ro.disconnect()
      t.destroy()
      own.current = null
      if (handle) handle.current = null
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => own.current?.setHeat(heat), [heat])

  return (
    <div ref={box} className={`${s.box} ${className ?? ''}`} aria-hidden="true">
      <canvas ref={cv} className={s.cv} />
    </div>
  )
}
