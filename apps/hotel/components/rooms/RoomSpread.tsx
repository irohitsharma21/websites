import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { Picture } from '@rohit/kit/picture'
import { img, looks } from '../../content/photos'
import { shownAt } from '../../content/pehars'
import type { Room } from '../../content/stay'
import RoomLight from './RoomLight'
import s from './RoomSpread.module.css'

const PLAN: Record<Room['id'], string> = { oak: s.oak, deodar: s.deodar, himdarshan: s.himdarshan, bagicha: s.bagicha }
const SPLIT = new Set<Room['id']>(['oak', 'himdarshan'])

export default function RoomSpread({ room: r }: { room: Room }) {
  const l = looks[r.id]
  return (
    <article className={`${s.room} ${PLAN[r.id]} ${SPLIT.has(r.id) ? s.split : s.full}`} style={{ ['--ground' as string]: l.ground }}>
      <div className={s.lead}>
        <RoomLight id={r.id} turn="scroll" sizes={SPLIT.has(r.id) ? '(orientation: portrait) 175vw, 96vw' : '(orientation: portrait) 175vw, 100vw'} />
      </div>
      <h3 className={s.name}>{r.name.split(' ').map((w, i) => <span key={w}>{i ? ' ' : ''}{w}</span>)}</h3>
      <div className={s.text}>
        <p className={s.kind}>{r.kind}, shown {shownAt(r.viewAt)}</p>
        <p className={s.blurb}>{r.blurb}</p>
        <ul className={s.facts}>
          <li><span className="num">{r.sizeSqFt}</span> sq ft</li>
          <li>{r.bed}</li>
          <li>{r.maxAdults} adults{r.maxChildren ? ` + ${r.maxChildren} ${r.maxChildren > 1 ? 'children' : 'child'}` : ''}</li>
          <li>{r.features[0]}</li>
        </ul>
      </div>
      <figure className={s.side}>
        <Picture img={img[l.side.key]} alt={l.side.alt} sizes="(min-width: 900px) 42vw, 74vw" className={s.sidePic} imgClassName={s.sideImg} />
        <figcaption>{l.side.caption}</figcaption>
      </figure>
      <div className={s.tariff}>
        <p className={s.price}>
          <span className={s.fig}>{formatINR(r.weekday)}</span>
          <span className={s.per}>a night, Sunday to Thursday<br /><span className="num">{formatINR(r.weekend)}</span> on Friday and Saturday</span>
        </p>
        <p className={s.go}>
          <Link href={`/book/?room=${r.id}`} className={s.dates} aria-label={`Check dates for the ${r.name}`}>
            Check dates
            <svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          </Link>
          <Link href={`/rooms/${r.id}/`} className={s.look} aria-label={`More about this room: ${r.name}`}>More about this room</Link>
        </p>
      </div>
    </article>
  )
}
