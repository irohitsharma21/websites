'use client'
import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import s from './assistant.module.css'

// The engine, the knowledge base and the chat window load only when the visitor opens the assistant.
const Panel = dynamic(() => import('./AssistantPanel'), { ssr: false, loading: () => <div className={s.loading} role="status">Opening the assistant…</div> })

export function AssistantDock() {
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const [tuck, setTuck] = useState(false)
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const b = btn.current
      if (!b) return
      const w = b.offsetWidth, h = b.offsetHeight, pad = 10
      const right = document.documentElement.clientWidth - 14 + pad, bottom = window.innerHeight - 14 + pad
      const left = right - w - pad * 2, top = bottom - h - pad * 2
      let hit = false
      document.querySelectorAll('main [role=switch], main [data-clear], main button[type=submit]').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.width && r.right > left && r.left < right && r.bottom > top && r.top < bottom) hit = true
      })
      setTuck(hit)
    }
    const ask = () => { if (!raf) raf = requestAnimationFrame(check) }
    ask()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    const mo = new MutationObserver(ask)
    const main = document.getElementById('main')
    if (main) mo.observe(main, { childList: true, subtree: true })
    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [])
  const close = () => {
    setOpen(false)
    btn.current?.focus()
  }
  return (
    <div className={s.dock} data-tuck={tuck && !open}>
      {used && (
        <div className={s.holder} data-open={open}>
          <Panel open={open} onClose={close} />
        </div>
      )}
      <button ref={btn} type="button" className={s.launch} aria-expanded={open} aria-controls="pb-assistant" onClick={() => { setUsed(true); setOpen((o) => !o) }}>
        <svg width="18" height="20" viewBox="0 0 18 20" fill="none" aria-hidden="true"><path d="M9 1.5a6 6 0 0 0-3.6 10.8c.6.5.9 1.1.9 1.8v.4h5.4v-.4c0-.7.3-1.3.9-1.8A6 6 0 0 0 9 1.5ZM6.6 17.5h4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <span>{open ? 'Close' : 'Ask'}</span>
      </button>
    </div>
  )
}
