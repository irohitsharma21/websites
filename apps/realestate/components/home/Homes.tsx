// The three kinds of home, one full-width band each: a picture of the room with the name standing in it, then the plan.
import Link from 'next/link'
import { Picture } from '@rohit/kit/picture'
import { FlatPlan } from '@/components/plans/FlatPlan'
import { facingLabel, facingView, formatCr, formatSqft, homeTypes, summaryOf, type HomeType } from '@/content/homes'
import { pictures } from '@/lib/pictures'
import { finderHref } from '@/lib/query'
import s from './homes.module.css'

const BANDS: { type: HomeType; ground: 'paper' | 'blue' | 'deep'; layout: string; shot: 'living' | 'deck' | 'sky'; alt: string }[] = [
  { type: 'A', ground: 'paper', layout: s.three, shot: 'living', alt: 'The living room of a 3 BHK after sunset: a sofa, two blue chairs and glass on two sides, with the city lights below.' },
  { type: 'B', ground: 'blue', layout: s.four, shot: 'deck', alt: 'The west deck of a 4 BHK at dusk, running the whole length of the home, with the city spread out beyond the glass rail.' },
  { type: 'S', ground: 'deep', layout: s.sky, shot: 'sky', alt: 'The great room of a sky residence at dusk, with glass on three sides and the city on the horizon.' },
]

export default function Homes() {
  return (
    <section className={s.section} aria-labelledby="homes-title">
      <div className={s.intro} data-ground="paper">
        <div className="wrap">
          <h2 id="homes-title">Three kinds of home, drawn room by room</h2>
          <p>Every picture here is a computer render, not a photograph. The plans are to scale.</p>
        </div>
      </div>
      {BANDS.map(({ type, ground, layout, shot, alt }) => {
        const t = homeTypes[type]
        const sum = summaryOf(type)
        return (
          <article key={type} className={`${s.band} ${layout}`} data-ground={ground} aria-labelledby={`home-${t.slug}`}>
            <div className={s.shot} data-ground="photo">
              {/* the frame is 92svh tall and the picture 16:10, so on a phone the file must be far wider than the screen */}
              <Picture img={pictures[shot]} alt={alt} sizes="max(100vw, 147svh)" imgClassName={s.photo} />
              <h3 id={`home-${t.slug}`} className={`wrap ${s.name}`}>
                {t.name}
              </h3>
            </div>
            <div className={`wrap ${s.grid}`}>
              <div className={s.plan}>
                <FlatPlan type={type} animate />
              </div>
              <div className={s.facts}>
                <p className={s.line}>{t.line}.</p>
                <p className={s.price}>
                  <span>From</span> <strong className="fig">{formatCr(sum.from)}</strong>
                </p>
                <dl className={s.list}>
                  <div>
                    <dt>Size</dt>
                    <dd>
                      {formatSqft(t.carpet)} carpet, plus {formatSqft(t.outdoor)} of {t.outdoorLabel}
                    </dd>
                  </div>
                  <div>
                    <dt>Facing</dt>
                    <dd>
                      {t.facings.map((f) => (
                        <span key={f} className={s.facing}>
                          {facingLabel(f)}: {facingView(f)}
                        </span>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt>Left</dt>
                    <dd>
                      <span className={s.lit} data-on={sum.available > 0} aria-hidden="true" />
                      {sum.available > 0 ? `${sum.available} of ${sum.total} available` : `None of ${sum.total} available today`}
                      {sum.hold > 0 ? `, ${sum.hold} on hold` : ''}
                    </dd>
                  </div>
                </dl>
                <p className={s.links}>
                  <Link className="btn btn--lamp" href={finderHref({ type })}>
                    See every {type === 'S' ? 'sky residence' : t.name}
                  </Link>
                  <Link className="link" href={`/plans/${t.slug}/`}>
                    Plan with dimensions
                  </Link>
                </p>
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}
