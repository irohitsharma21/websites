import type { Metadata } from 'next'
import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { Picture } from '@rohit/kit/picture'
import SiteFooter from '../../../components/SiteFooter'
import SiteHeader from '../../../components/SiteHeader'
import RoomLight from '../../../components/rooms/RoomLight'
import { img, looks, PHOTO_NOTE } from '../../../content/photos'
import { shownAt } from '../../../content/pehars'
import { pricing, resort, rooms, type RoomId } from '../../../content/stay'
import { getRoom, seasonRate } from '../../../lib/pricing'
import s from './page.module.css'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () => rooms.map((r) => ({ id: r.id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = getRoom((await params).id as RoomId)
  return { title: r.name, description: `${r.name} at ${resort.name}: ${r.kind.toLowerCase()}, ${r.sizeSqFt} sq ft. ${r.blurb} From ${formatINR(r.weekday)} a night with breakfast. A concept website; the pictures are illustrative.`, alternates: { canonical: `/rooms/${r.id}/` } }
}

export default async function RoomPage({ params }: Props) {
  const r = getRoom((await params).id as RoomId)
  const l = looks[r.id]
  const next = rooms[(rooms.findIndex((x) => x.id === r.id) + 1) % rooms.length]!
  return (
    <div style={{ ['--ground' as string]: l.ground }}>
      <main id="main" className={s.page}>
        <section className={s.hero} aria-labelledby="room-h">
          <RoomLight id={r.id} turn="load" sizes="(orientation: portrait) 190vw, 100vw" priority />
          <SiteHeader variant="scene" />
          <h1 id="room-h">{r.name.split(' ').map((w, i) => <span key={w}>{i ? ' ' : ''}{w}</span>)}</h1>
        </section>

        <section className={s.about} aria-label="About the room">
          <div className={s.words}>
            <p className={s.kind}>{r.kind}, shown {shownAt(r.viewAt)}</p>
            <p className={s.blurb}>{r.blurb}</p>
            <dl className={s.facts}>
              <div><dt>Size</dt><dd><span className="num">{r.sizeSqFt}</span> sq ft</dd></div>
              <div><dt>Beds</dt><dd>{r.bed}</dd></div>
              <div><dt>Sleeps</dt><dd>{r.maxAdults} adults and {r.maxChildren} {r.maxChildren > 1 ? 'children' : 'child'}</dd></div>
              <div><dt>Where</dt><dd>{r.floor}</dd></div>
              <div><dt>Looks at</dt><dd>{r.looksAt}</dd></div>
              <div><dt>In the room</dt><dd>{r.features.join(', ')}</dd></div>
            </dl>
          </div>
          <figure className={s.side}>
            <Picture img={img[l.side.key]} alt={l.side.alt} sizes="(min-width: 900px) 46vw, 88vw" className={s.sidePic} imgClassName={s.cover} />
            <figcaption>{l.side.caption}</figcaption>
          </figure>
        </section>

        {l.more ? (
          <figure className={s.more}>
            <Picture img={img[l.more.key]} alt={l.more.alt} sizes="100vw" className={s.morePic} imgClassName={s.cover} />
            <figcaption>{l.more.caption}</figcaption>
          </figure>
        ) : null}

        <section className={s.tariff} aria-labelledby="tariff-h">
          <h2 id="tariff-h">A night here</h2>
          <table>
            <thead>
              <tr><th scope="col">Season</th><th scope="col">Sunday to Thursday</th><th scope="col">Friday, Saturday</th></tr>
            </thead>
            <tbody>
              {pricing.seasons.map((x) => (
                <tr key={x.id}>
                  <th scope="row">{x.label}<small>{x.note}</small></th>
                  <td className="num">{formatINR(seasonRate(r, x.factor, false))}</td>
                  <td className="num">{formatINR(seasonRate(r, x.factor, true))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className={s.go}>
            <Link href={`/book/?room=${r.id}`} className={s.dates}>Check dates</Link>
            <p>For {r.maxAdults === 4 ? 'four' : 'two'} adults with breakfast, before GST. Booking on this site is a demo: nothing is sent and no room is held.</p>
          </div>
          <p className={s.note}>{PHOTO_NOTE}</p>
        </section>

        <Link href={`/rooms/${next.id}/`} className={s.next} style={{ ['--ground' as string]: looks[next.id].ground }}>
          <Picture img={img[looks[next.id].main.key]} alt="" sizes="100vw" className={s.nextPic} imgClassName={s.cover} />
          <span className={s.nextWords}><small>Next room</small>{next.name}</span>
        </Link>
      </main>
      <SiteFooter />
    </div>
  )
}
