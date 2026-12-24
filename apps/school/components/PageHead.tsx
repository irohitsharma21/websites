import type { ReactNode } from 'react'
import { Sprig } from './Sprig'
import { Hills, School } from './World'
import s from './chrome.module.css'

/** Sky head for the inner pages: the same drawn world as the home poster, with the sheesham branch coming in from the right. */
export function PageHead({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className={`pageHead ${s.pageHead}`}>
      <Hills className={s.headHills} />
      <School className={s.headSchool} />
      <Sprig className={s.headSprig} />
      <div className="wrap">
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </div>
  )
}
