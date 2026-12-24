'use client'
import type { ReactNode } from 'react'

/** Opens the website assistant (it listens for this event). */
export default function AskButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event('aathpehar:assistant-open'))}>
      {children}
    </button>
  )
}
