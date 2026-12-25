// One sample, shown like a case in a design gallery: the recording first and large, then what it does for the
// business, what already works, what can be added, and how to get one.
import type { CSSProperties } from 'react'
import { owner } from '@rohit/kit/owner'
import { Picture } from '@rohit/kit/picture'
import { categories, listed, groundFor, mediaFor, waLink, type Sample } from '@/content/catalog'
import { IconArrow, IconBack, IconChat, IconMail, IconOut, IconPhone } from '@/lib/icons'
import { ViewLink } from '@/components/view/ViewLink'
import { Stage } from './Stage'
import s from './case.module.css'

const an = (noun: string) => (/^[aeiou]/i.test(noun) ? 'an' : 'a')
const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')

/** The few sentences that change with the kind of sample. */
export function caseWords(x: Sample) {
  const cat = categories.find((c) => c.id === x.category)?.singular ?? 'website'
  const personal = x.typeNoun === 'personal portfolio'
  if (x.status === 'real') {
    return {
      cat,
      title: `${x.businessType} — real work`,
      mark: 'Real work',
      about: `Real work, live at ${host(x.url)}.`,
      does: 'What a site like this does for you',
      adds: 'What we can add to yours',
      want: 'Want a site like this for yourself?',
    }
  }
  return {
    cat,
    title: `${x.businessType} ${cat}`,
    mark: 'Concept',
    about: personal
      ? `${x.name} is fictional: the portfolio of a made-up ${x.slug === 'portfolio' ? 'photographer' : 'person'} in ${x.place}, designed and built by us.`
      : `${x.name} is fictional: a made-up ${x.typeNoun} in ${x.place}, designed and built by us.`,
    does: personal ? 'What a portfolio like this does for you' : `What it does for ${an(x.typeNoun)} ${x.typeNoun}`,
    adds: personal ? 'What we can add to yours' : `What we can add for your ${x.typeNoun}`,
    want: personal ? 'Want a portfolio like this?' : `Want this for your ${x.typeNoun}?`,
  }
}

function Neighbour({ x, dir }: { x: Sample; dir: 'prev' | 'next' }) {
  const m = mediaFor(x)
  const shot = m.desktop
  return (
    <a className={s.page} href={`/websites/${x.slug}/`} data-dir={dir}>
      <span className={s.pageShot} style={{ '--tint': shot?.color ?? '#16263f' } as CSSProperties}>
        {shot && <Picture img={{ ...shot, blur: '' }} alt="" sizes="(min-width: 900px) 300px, 44vw" imgClassName={s.pageImg} />}
      </span>
      <span className={s.pageWords}>
        <span className={s.pageDir}>
          {dir === 'prev' && <IconBack />}
          {dir === 'prev' ? 'Previous' : 'Next'}
          {dir === 'next' && <IconArrow />}
        </span>
        <span className={s.pageType}>{x.businessType}</span>
        <span className={s.pageName}>{x.name}</span>
      </span>
    </a>
  )
}

export function CasePage({ sample: x }: { sample: Sample }) {
  const w = caseWords(x)
  const i = listed.findIndex((y) => y.slug === x.slug)
  const prev = listed.length > 1 ? listed[(i - 1 + listed.length) % listed.length] : undefined
  const next = listed.length > 2 ? listed[(i + 1) % listed.length] : undefined
  const wa = waLink(x)
  const m = mediaFor(x)
  const tint = { '--tint': groundFor(x) } as CSSProperties
  return (
    <main id="main" className={s.main}>
      <section className={s.hero} data-dusk style={tint}>
        <div className={`wrap ${s.heroIn}`}>
          <div className={s.topline}>
            <a className={s.back} href="/websites/">
              <IconBack />
              All samples
            </a>
            <p className={s.about}>
              <span className={s.mark} data-status={x.status}>
                {w.mark}
              </span>
              {w.about}
            </p>
          </div>
          <h1 className={s.h1}>
            {x.businessType}
            <span className="vh"> {x.status === 'real' ? '— real work' : `${w.cat} sample`}</span>
          </h1>
          <div className={s.stage}>
            <Stage sample={x} />
          </div>
          <div className={s.sell}>
            <div className={s.say}>
              <p className={s.name}>{x.name}</p>
              <p className={s.pitch}>{x.pitch}</p>
            </div>
            <div className={s.act}>
              <div className={s.buttons}>
                <ViewLink className={`btn ${s.view}`} slug={x.slug} aria-label={`${x.category === 'apps' ? 'Open' : 'View'} the ${x.name}${x.category === 'websites' ? ' website' : ''}`}>
                  {x.category === 'apps' ? 'Open the app' : 'View website'}
                  <IconOut />
                </ViewLink>
                <a className="btn btn--line" href={wa} target="_blank" rel="noopener">
                  <IconChat />
                  WhatsApp us about this
                </a>
              </div>
              <p className={s.moment}>
                <strong>Try this first.</strong> {x.moment}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={s.does} aria-labelledby="does">
        <div className={`wrap ${s.split}`}>
          <div className={s.doesHead}>
            <h2 id="does" className={s.h2}>
              {w.does}
            </h2>
            {m.shopOn && (
              <div className={s.shop} aria-hidden="true">
                <Picture img={m.shopOn} alt="" sizes="(min-width: 900px) 420px, 94vw" placeholder="none" imgClassName={s.shopImg} />
              </div>
            )}
          </div>
          <ul className={s.claims}>
            {x.does.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.works} data-dusk aria-labelledby="works">
        <div className={`wrap ${s.split}`}>
          <div className={s.worksHead}>
            <h2 id="works" className={s.h2}>
              Already working on the sample
            </h2>
            <ViewLink className={s.go} slug={x.slug}>
              Open it and try
              <IconOut />
            </ViewLink>
          </div>
          <ul className={s.ticks}>
            {x.features.map((t) => (
              <li key={t}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m4 12.5 5 5L20 6.5" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.adds} aria-labelledby="add">
        <div className="wrap">
          <h2 id="add" className={s.h2}>
            {w.adds}
          </h2>
          <dl className={s.addGrid}>
            {x.addOns.map((a) => (
              <div key={a.title} className={s.addOn}>
                <dt>{a.title}</dt>
                <dd>{a.detail}</dd>
              </div>
            ))}
          </dl>
          {x.alsoFor.length > 0 && (
            <div className={s.also}>
              <h3 className={s.alsoH}>The same {x.category === 'apps' ? 'app' : 'site'} also suits</h3>
              <ul className={s.alsoList}>
                {x.alsoFor.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className={s.band} aria-labelledby="want">
        <div className={`wrap ${s.bandIn}`}>
          <h2 id="want" className={s.bandH}>
            {w.want}
          </h2>
          <div className={s.bandSide}>
            <p className={s.bandText}>Send us a message with what your business does. We will reply with what we would build and what it needs from you.</p>
            <div className={s.bandButtons}>
              <a className="btn btn--ink" href={wa} target="_blank" rel="noopener">
                <IconChat />
                WhatsApp us
              </a>
              <a className="btn btn--line" href={owner.phoneHref}>
                <IconPhone />
                Call {owner.phone}
              </a>
              <a className="btn btn--line" href={owner.emailHref}>
                <IconMail />
                Email
              </a>
            </div>
          </div>
        </div>
      </section>

      {(prev || next) && (
        <nav className={s.pager} data-dusk aria-label="Other samples">
          <div className={`wrap ${s.pagerIn}`}>
            {prev ? <Neighbour x={prev} dir="prev" /> : <span />}
            {next ? <Neighbour x={next} dir="next" /> : <span />}
          </div>
        </nav>
      )}
    </main>
  )
}
