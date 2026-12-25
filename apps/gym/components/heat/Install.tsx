'use client'
import { useEffect, useState } from 'react'
import s from './Member.module.css'

interface PromptEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
declare global { interface Window { __install?: PromptEvent } }

/** Android offers its own install window; an iPhone has to be told where the button is. */
export default function Install() {
  const [mode, setMode] = useState<'none' | 'button' | 'ios' | 'done'>('none')
  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone) return setMode('done')
    const read = () => window.__install && setMode('button')
    read()
    if (!window.__install && /iPhone|iPad/.test(navigator.userAgent)) setMode('ios')
    window.addEventListener('app-installable', read)
    return () => window.removeEventListener('app-installable', read)
  }, [])
  if (mode === 'none' || mode === 'done') return null
  return (
    <div className={s.install}>
      <p><b>Keep it on your phone.</b> {mode === 'ios' ? 'Tap Share, then Add to Home Screen.' : 'It opens full screen and works with no signal.'}</p>
      {mode === 'button' && (
        <button
          type="button"
          className={s.main}
          onClick={async () => {
            await window.__install?.prompt()
            const r = await window.__install?.userChoice
            if (r?.outcome === 'accepted') setMode('done')
          }}
        >
          Install the app
        </button>
      )}
    </div>
  )
}
