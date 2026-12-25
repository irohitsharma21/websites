import type { Metadata } from 'next'
import Link from 'next/link'
import { Picture } from '@rohit/kit/picture'
import { notFound } from 'next/navigation'
import { FloorPlate } from '@/components/plans/FloorPlate'
import { PlanExplorer } from '@/components/plans/PlanExplorer'
import {
  PRICE_NOTE,
  formatCr,
  formatSqft,
  homeBands,
  homeTypes,
  homes,
  summaryOf,
  typeBySlug,
  type HomeType,
  type PlanSlug,
} from '@/content/homes'
import { project } from '@/content/project'
import { finderHref } from '@/lib/query'
import { pictures } from '@/lib/pictures'
import s from './page.module.css'

export const dynamicParams = false
const SLUGS: PlanSlug[] = ['three-bed', 'four-bed', 'sky-residence']
export function generateStaticParams() {
  return SLUGS.map((type) => ({ type }))
}

const COPY: Record<HomeType, { shot: 'living' | 'deck' | 'sky'; alt: string; h1: string; lede: string; title: string; description: string; sits: string; level: number; lit: string[]; avail: string }> = {
  A: {
    shot: 'living',
    alt: 'The living room of a 3 BHK after sunset, with glass on two sides.',
    h1: 'The 3 BHK plan',
    title: '3 BHK floor plan: 2,100 sq ft, east side',
    description:
      'The 3 BHK at Surmai, drawn to scale: three bedrooms each with a bathroom and a wardrobe room, a living room on the corner, 2,100 sq ft of carpet area and 450 sq ft of balconies. Every room size in feet and metres.',
    lede: 'Three bedrooms on the east side of the tower, each with its own bathroom and wardrobe room. There are two on a floor, mirror images of each other: 01 looks north-east, 02 looks south-east to the Aravalli ridge.',
    sits: 'The two 3 BHK homes take the east half of the floor, one either side of the centre line. They touch each other along one wall and meet the 4 BHK only at the lift lobby.',
    level: 17,
    lit: ['1701', '1702'],
    avail: 'See available 3 BHK homes',
  },
  B: {
    shot: 'deck',
    alt: 'The west deck of a 4 BHK at dusk, with the city beyond the glass rail.',
    h1: 'The 4 BHK plan',
    title: '4 BHK floor plan: 2,780 sq ft, the west end',
    description:
      'The 4 BHK at Surmai, drawn to scale: the whole west end of the floor, open on three sides, with 2,780 sq ft of carpet area and 900 sq ft of decks. Every room size in feet and metres.',
    lede: 'The whole west end of the floor, with glass on three sides. The living room sits in the middle of the west face, and a deck runs the full 25 metre depth of the tower in front of it.',
    sits: 'One 4 BHK takes the west end of every floor from 2 to 30. Its only shared wall is the lift core; north, west and south are all open.',
    level: 17,
    lit: ['1703'],
    avail: 'See available 4 BHK homes',
  },
  S: {
    shot: 'sky',
    alt: 'The great room of a sky residence at dusk, with glass on three sides.',
    h1: 'The sky residence plan',
    title: 'Sky residence floor plan: 7,100 sq ft, a whole floor',
    description:
      'The sky residence at Surmai, drawn to scale: one home to the floor on levels 31 and 32, five bedrooms, 7,100 sq ft of carpet area and 1,800 sq ft of terraces, open on all four sides.',
    lede: 'One home to the floor on levels 31 and 32. The lifts open into a lobby that belongs to the home, there is glass on all four sides, and a terrace at each end of the floor.',
    sits: 'A sky residence is the entire floor plate around the lift core. Nothing is shared except the lifts themselves, and the sky lounge is one level up.',
    level: 31,
    lit: ['3101'],
    avail: 'See the two sky residences',
  },
}

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const { type } = await params
  const t = typeBySlug[type as PlanSlug]
  if (!t) return {}
  return { title: COPY[t].title, description: COPY[t].description, alternates: { canonical: `/plans/${type}/` } }
}

export default async function PlanPage({ params }: { params: Promise<{ type: string }> }) {
  const { type: slug } = await params
  const type = typeBySlug[slug as PlanSlug]
  if (!type) notFound()
  const info = homeTypes[type]
  const copy = COPY[type]
  const sum = summaryOf(type)
  const mine = homes.filter((h) => h.type === type)
  const rows = homeBands
    .map((band) => {
      const list = mine.filter((h) => h.band === band.id)
      const open = list.filter((h) => h.status === 'available')
      return { band, total: list.length, open: open.length, from: open.length ? Math.min(...open.map((h) => h.price)) : null, to: open.length ? Math.max(...open.map((h) => h.price)) : null }
    })
    .filter((r) => r.total > 0)
    .reverse()
  const others = SLUGS.filter((x) => x !== slug).map((x) => typeBySlug[x])

  return (
    <main id="main" className={s.page}>
      <section data-ground="paper" className={s.head}>
        <div className="wrap">
          <nav className={s.tabs} aria-label="Plans">
            {SLUGS.map((x) => (
              <Link key={x} href={`/plans/${x}/`} aria-current={x === slug ? 'page' : undefined}>
                {homeTypes[typeBySlug[x]].name}
              </Link>
            ))}
          </nav>
          <div className={s.intro}>
            <h1 className={s.h1}>{copy.h1}</h1>
            <p className={s.lede}>{copy.lede}</p>
          </div>
          <dl className={s.facts}>
            <div>
              <dt>Carpet area</dt>
              <dd className="fig">{formatSqft(info.carpet)}</dd>
            </div>
            <div>
              <dt>{info.outdoorLabel[0].toUpperCase() + info.outdoorLabel.slice(1)}</dt>
              <dd className="fig">{formatSqft(info.outdoor)}</dd>
            </div>
            <div>
              <dt>Bedrooms, bathrooms</dt>
              <dd className="fig">
                {info.beds}, {info.baths}
              </dd>
            </div>
            <div>
              <dt>Levels</dt>
              <dd className="fig">
                {info.levels[0]} to {info.levels[1]}
              </dd>
            </div>
            <div>
              <dt>Car parks</dt>
              <dd className="fig">{info.parking}</dd>
            </div>
            <div>
              <dt>Available today</dt>
              <dd className="fig">
                {sum.available} of {sum.total}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <figure className={s.shot}>
        <Picture img={pictures[copy.shot]} alt={copy.alt} sizes="max(100vw, 480px)" imgClassName={s.photo} />
        <figcaption>A computer render, not a photograph.</figcaption>
      </figure>

      <section data-ground="paper" className={s.plan} aria-label="Floor plan">
        {/* the plan draws itself with script; without script it must simply be there */}
        <noscript>
          <style>{'[data-plan] *{stroke-dashoffset:0!important;opacity:1!important}'}</style>
        </noscript>
        <div className="wrap">
          <PlanExplorer type={type} />
        </div>
      </section>

      <section data-ground="blue" className={s.sits}>
        <div className={`wrap ${s.sitsGrid}`}>
          <div className={s.sitsText}>
            <h2>Where it sits on the floor</h2>
            <p>{copy.sits}</p>
            <p className={s.sitsNote}>
              Level <span className="fig">{copy.level}</span> is drawn. North is up; the floor is <span className="fig">40 m</span> long and <span className="fig">25 m</span> deep, with {project.lifts.toLowerCase().replace(' for three homes on a floor', '')}.
            </p>
          </div>
          <div className={s.plate}>
            <FloorPlate level={copy.level} showStatus={false} highlight={copy.lit} />
          </div>
        </div>
      </section>

      <section data-ground="paper" className={s.prices}>
        <div className={`wrap ${s.pricesGrid}`}>
          <div>
            <h2>What it costs today</h2>
            <p className={s.pricesLede}>
              {sum.available > 0 ? (
                <>
                  Available {info.name === 'Sky residence' ? 'sky residences' : `${info.name} homes`} run from <span className="fig">{formatCr(Math.min(...mine.filter((h) => h.status === 'available').map((h) => h.price)))}</span> to{' '}
                  <span className="fig">{formatCr(Math.max(...mine.filter((h) => h.status === 'available').map((h) => h.price)))}</span>. The price rises by ₹160 per sq ft with each floor.
                </>
              ) : (
                <>None are available today. Book a visit and we will tell you if one is released.</>
              )}
            </p>
            <div className={s.cta}>
              <Link className="btn btn--ink" href={finderHref({ type, avail: true })}>
                {copy.avail}
              </Link>
              <Link className="btn" href="/visit/">
                Book a visit
              </Link>
            </div>
          </div>
          <div>
            <table className={s.table}>
              <caption className="visually-hidden">Available {info.name} homes and prices by floor band</caption>
              <thead>
                <tr>
                  <th scope="col">Floors</th>
                  <th scope="col" className={s.num}>
                    Available
                  </th>
                  <th scope="col" className={s.num}>
                    Price
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.band.id}>
                    <th scope="row">
                      {r.band.id === 'sky' ? 'Sky residences' : r.band.name}
                      <span className="fig">
                        Levels {r.band.from}–{r.band.to}
                      </span>
                    </th>
                    <td className={`fig ${s.num}`}>
                      {r.open} of {r.total}
                    </td>
                    <td className={`fig ${s.num}`}>{r.from == null ? 'None today' : r.from === r.to ? formatCr(r.from) : `${formatCr(r.from)} – ${formatCr(r.to as number).replace('₹', '')}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.fine}>{PRICE_NOTE}</p>
          </div>
        </div>
      </section>

      <section data-ground="paper" className={s.others} aria-labelledby="other-plans">
        <div className="wrap">
          <h2 id="other-plans" className={s.othersTitle}>
            The other plans
          </h2>
          <ul className={s.otherList}>
            {others.map((o) => {
              const i = homeTypes[o]
              const os = summaryOf(o)
              return (
                <li key={o}>
                  <Link href={`/plans/${i.slug}/`} className={s.other}>
                    <span className={s.otherName}>{i.name}</span>
                    <span className={s.otherLine}>{i.line}</span>
                    <span className={`fig ${s.otherFacts}`}>
                      {formatSqft(i.carpet)} · from {formatCr(os.from)}
                    </span>
                    <svg className={s.arrow} width="28" height="12" viewBox="0 0 28 12" aria-hidden="true">
                      <path d="M0 6h26M21 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.25" />
                    </svg>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </main>
  )
}
