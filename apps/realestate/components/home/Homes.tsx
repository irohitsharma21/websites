// The three kinds of home, one full-width band each: the name set very large, the plan drawn across it.
import Link from 'next/link'
import { FlatPlan } from '@/components/plans/FlatPlan'
import { facingLabel, facingView, formatCr, formatSqft, homes, homeTypes, summaryOf, type HomeType } from '@/content/homes'
import { finderHref } from '@/lib/query'
import s from './homes.module.css'

const BANDS: { type: HomeType; ground: 'paper' | 'blue' | 'deep'; layout: string }[] = [
  { type: 'A', ground: 'paper', layout: s.three },
  { type: 'B', ground: 'blue', layout: s.four },
  { type: 'S', ground: 'deep', layout: s.sky },
]

function startingPrice(type: HomeType): number {
  const open = homes.filter((h) => h.type === type && h.status === 'available').map((h) => h.price)
  return open.length ? Math.min(...open) : summaryOf(type).from
}

export default function Homes() {
  return (
    <section className={s.section} aria-labelledby="homes-title">
      <div className={s.intro} data-ground="paper">
        <div className="wrap">
          <h2 id="homes-title">Three kinds of home, drawn room by room</h2>
        </div>
      </div>
      {BANDS.map(({ type, ground, layout }) => {
        const t = homeTypes[type]
        const sum = summaryOf(type)
        return (
          <article key={type} className={`${s.band} ${layout}`} data-ground={ground} aria-labelledby={`home-${t.slug}`}>
            <div className={`wrap ${s.grid}`}>
              <h3 id={`home-${t.slug}`} className={s.name}>
                {t.name}
              </h3>
              <div className={s.plan}>
                <FlatPlan type={type} animate />
              </div>
              <div className={s.facts}>
                <p className={s.line}>{t.line}.</p>
                <p className={s.price}>
                  <span>From</span> <strong className="fig">{formatCr(startingPrice(type))}</strong>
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
