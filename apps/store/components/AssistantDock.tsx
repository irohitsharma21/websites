'use client'
import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { useCovered } from '@/lib/clear-space'
import s from './assistant.module.css'

// The engine, the knowledge base and the chat window load only when the visitor opens the assistant.
const Panel = dynamic(() => import('./AssistantPanel'), { ssr: false, loading: () => <div className={s.loading} role="status">Opening the assistant…</div> })

const PLACE = { right: 14, bottom: 14 }

export function AssistantDock() {
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const tuck = useCovered(btn, PLACE)
  useEffect(() => {
    const ask = () => { setUsed(true); setOpen(true) }
    window.addEventListener('pb:ask', ask)
    return () => window.removeEventListener('pb:ask', ask)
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
      <button ref={btn} type="button" className={s.launch} aria-expanded={open} aria-label={open ? 'Close the assistant' : 'Ask about our lamps'} aria-controls="pb-assistant" onClick={() => { setUsed(true); setOpen((o) => !o) }}>
        <svg width="18" height="20" viewBox="0 0 18 20" fill="none" aria-hidden="true"><path d="M9 1.5a6 6 0 0 0-3.6 10.8c.6.5.9 1.1.9 1.8v.4h5.4v-.4c0-.7.3-1.3.9-1.8A6 6 0 0 0 9 1.5ZM6.6 17.5h4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <span>{open ? 'Close' : 'Ask'}</span>
      </button>
    </div>
  )
}
