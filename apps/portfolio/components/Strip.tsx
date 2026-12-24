import type { CSSProperties } from 'react'
import { frameById, srcSet } from '../content/frames'
import s from './Sheet.module.css'
import t from './Strip.module.css'

/** A short cut of the sheet for inner pages. Each frame opens that picture on the sheet. */
export default function Strip({ ids, label }: { ids: string[]; label: string }) {
  return (
    <div className={`${s.sheet} ${t.strip}`} role="group" aria-label={label}>
      {ids.map((id) => {
        const f = frameById(id)!
        const ar = f.w / f.h
        return (
          <a key={id} href={`/?f=${f.id}`} className={s.frame} style={{ '--ar': ar.toFixed(4) } as CSSProperties} aria-label={`Frame ${f.n}, ${f.title}. Open on the sheet.`}>
            <picture className={s.pic}>
              <source type="image/avif" srcSet={srcSet(f, 'avif')} sizes="(max-width: 759px) 50vw, 340px" />
              <source type="image/webp" srcSet={srcSet(f, 'webp')} sizes="(max-width: 759px) 50vw, 340px" />
              <img src={`${f.src}-640.webp`} alt="" width={f.w} height={f.h} loading="lazy" decoding="async" style={{ backgroundColor: f.color }} />
            </picture>
            <span className={s.num} data-n={f.n} aria-hidden="true" />
            <span className={s.numA} data-n={`${f.n}A`} aria-hidden="true" />
          </a>
        )
      })}
    </div>
  )
}
