import type { ReactNode } from 'react'
import { typeset } from '@/lib/typeset'

/** A margin note. In the right margin on wide pages; folded into the text as an inset on phones. */
export function Note({ label, children, className = '' }: { label?: string; children: ReactNode; className?: string }) {
  return (
    <aside className={`note ${className}`}>
      {label ? <b>{label}</b> : null}
      {typeof children === 'string' ? typeset(children) : children}
    </aside>
  )
}
