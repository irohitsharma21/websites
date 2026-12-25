'use client'
import Link from 'next/link'
import { useState, type CSSProperties } from 'react'
import { MATERIALS, products, TYPES, type MaterialKey, type TypeKey } from '@/content/products'
import { ValveDrawing } from './ValveDrawing'
import { Arrow } from './HomeFinder'
import s from './RangeTable.module.css'

const types = Object.keys(TYPES) as TypeKey[]
const mats = Object.keys(MATERIALS) as MaterialKey[]
const of = (t: TypeKey) => products.filter((p) => p.type === t)
const span = (list: { sizes: number[] }[]) => [Math.min(...list.map((p) => p.sizes[0])), Math.max(...list.map((p) => p.sizes[p.sizes.length - 1]))]
// where a bore sits between DN 15 and DN 600, on a log scale: every doubling is the same length
const at = (dn: number) => (Math.log(dn / 15) / Math.log(600 / 15)) * 100

/** The whole range as one table. The row you point at turns amber and its valve is drawn, cut open, beside it. */
export function RangeTable() {
  const [on, setOn] = useState<TypeKey>('gate')
  const shown = of(on)
  const lead = shown.find((p) => p.model === 'VG-150-CS') ?? shown[0]
  const [min, max] = span(shown)
  return (
    <div className={s.range}>
      <figure className={`sheet ${s.plate}`} aria-hidden="true">
        <div className={s.draw} key={on}>
          <ValveDrawing kind={lead.drawing} ends={lead.drawEnds} />
          <ol>
            {lead.parts.slice(0, 8).map((x) => (
              <li key={x.part}>{x.part}</li>
            ))}
          </ol>
        </div>
        <figcaption>
          <b>{TYPES[on]}</b>
          <span>
            {shown.length === 1 ? '1 series' : `${shown.length} series`}, DN {min}–{max}
          </span>
        </figcaption>
      </figure>
      <table className={s.table}>
        <caption className="vh">Valve types by body material, with the sizes and pressure ratings made</caption>
        <thead>
          <tr>
            <th scope="col">Type</th>
            {mats.map((m) => (
              <th key={m} scope="col">
                {MATERIALS[m]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {types.map((t) => {
            const first = of(t)[0]
            return (
              <tr key={t} data-on={on === t || undefined} onPointerEnter={() => setOn(t)} onFocus={() => setOn(t)}>
                <th scope="row">
                  <Link href={`/products/?type=${t}`} className={s.type}>
                    <span className={s.thumb}>
                      <ValveDrawing kind={first.drawing} ends={first.drawEnds} variant="thumb" />
                    </span>
                    {TYPES[t]}
                    <Arrow />
                  </Link>
                </th>
                {mats.map((m) => {
                  const list = products.filter((p) => p.type === t && p.material === m)
                  if (!list.length)
                    return (
                      <td key={m} data-empty="true">
                        <span className={s.none} aria-hidden="true" />
                        <span className="vh">Not made</span>
                      </td>
                    )
                  const [a, b] = span(list)
                  return (
                    <td key={m} data-label={MATERIALS[m]}>
                      <Link href={`/products/?type=${t}&body=${m}`} className={s.cell}>
                        <b>
                          <small>DN</small> {a}–{b}
                        </b>
                        <i aria-hidden="true" style={{ '--a': `${at(a)}%`, '--b': `${100 - at(b)}%` } as CSSProperties} />
                        <span>{[...new Set(list.map((p) => p.rating))].join(', ').replace(/, Class /g, ', ')}</span>
                      </Link>
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className={s.key}>
        <i aria-hidden="true" /> The bar shows where the sizes fall between DN 15 and DN 600.
      </p>
    </div>
  )
}
