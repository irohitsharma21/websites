import type { ReactNode } from 'react'
import { Sprig } from './Sprig'
import s from './chrome.module.css'

/** Sky-blue head for the inner pages, with the sheesham branch coming in from the right on wider screens. */
export function PageHead({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className={`pageHead ${s.pageHead}`}>
      <Sprig className={s.headSprig} />
      <div className="wrap">
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </div>
  )
}
