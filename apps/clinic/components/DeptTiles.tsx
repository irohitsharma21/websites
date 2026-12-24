// Departments as large coloured tiles. Each is a native <details>: it opens with Enter, Space or a tap,
// and opening one closes the others.
import type { CSSProperties } from 'react'
import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { departments, doctorsIn } from '@/content/data'
import { DEPT_LOOK } from '@/content/look'
import { scheduleLines } from '@/lib/slots'
import { T, TL } from './T'
import { ArrowRight, ProblemIcon } from './Icons'
import s from './depts.module.css'

export function DeptTiles() {
  return (
    <div className={s.grid}>
      {departments.map((d, i) => {
        const look = DEPT_LOOK[d.id]
        return (
          <details key={d.id} name="dept" className={s.tile} style={{ '--c': look.color, '--i': i } as CSSProperties}>
            <summary className={s.sum}>
              <span className={s.art} aria-hidden>
                <span className={s.blob} />
                <ProblemIcon id={look.icon} />
              </span>
              <span className={s.label}>
                <span className={s.name}>
                  <TL t={d.name} />
                </span>
                <span className={`${s.fee} num`}>{formatINR(d.fee)}</span>
              </span>
              <span className={s.plus} aria-hidden />
            </summary>
            <div className={s.body}>
              <p className={s.covers}>
                <TL t={d.covers} />
              </p>
              {d.feeNote && (
                <p className={s.note}>
                  <TL t={d.feeNote} />
                </p>
              )}
              <ul className={s.docs}>
                {doctorsIn(d.id).map((doc) => {
                  const line = scheduleLines(doc)[0]
                  return (
                    <li key={doc.id}>
                      <strong>
                        <TL t={doc.name} />
                      </strong>
                      <span>
                        <TL t={line.days} /> · <TL t={line.time} />
                      </span>
                    </li>
                  )
                })}
              </ul>
              <Link href={`/book/?dept=${d.id}`} prefetch={false} className={s.go}>
                <T en="Choose a doctor and time" hi="डॉक्टर और समय चुनें" />
                <ArrowRight />
              </Link>
            </div>
          </details>
        )
      })}
    </div>
  )
}
