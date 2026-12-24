'use client'
// A wide table that scrolls sideways and says so: a fading edge and a "slide" tag while there is more to the right.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import s from './ScrollX.module.css'

export function ScrollX({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ left: false, right: false })
  useEffect(() => {
    const el = box.current
    if (!el) return
    const read = () => {
      const max = el.scrollWidth - el.clientWidth
      const next = { left: el.scrollLeft > 2, right: max > 2 && el.scrollLeft < max - 2 }
      setEdge((cur) => (cur.left === next.left && cur.right === next.right ? cur : next))
    }
    read()
    el.addEventListener('scroll', read, { passive: true })
    const ro = new ResizeObserver(read)
    ro.observe(el)
    if (el.firstElementChild) ro.observe(el.firstElementChild)
    return () => {
      el.removeEventListener('scroll', read)
      ro.disconnect()
    }
  }, [])
  const wide = edge.left || edge.right
  return (
    <div className={`${s.outer} ${className}`} data-right={edge.right || undefined}>
      {wide && (
        <p className={`${s.cue} no-print`} aria-hidden="true">
          {edge.right ? 'Slide the table to see the rest' : 'End of the table'}
          <svg width="30" height="10" viewBox="0 0 30 10" data-flip={!edge.right || undefined}>
            <path d="M0 5h28M24 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </p>
      )}
      <div ref={box} className="scroll" tabIndex={wide ? 0 : undefined} role="region" aria-label={wide ? `${label}, scrolls sideways` : label}>
        {children}
      </div>
    </div>
  )
}
