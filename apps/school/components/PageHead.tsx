import type { ReactNode } from 'react'
import { HeadScene } from './Scene'
import s from './chrome.module.css'

/** Sky head for the inner pages: the same campus as the home poster, standing at the right (under the words on phones). */
export function PageHead({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className={`pageHead ${s.pageHead}`}>
      <div className="wrap">
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <HeadScene name="head/day" className={s.headScene} />
    </div>
  )
}
