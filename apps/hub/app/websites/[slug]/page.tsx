import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { owner } from '@rohit/kit/owner'
import { categories, getSample, listed, samples, waLink, type Sample } from '@/content/catalog'
import { SiteHeader } from '@/components/SiteHeader'
import { SampleMedia } from '@/components/SampleMedia'
import { IconArrow, IconBack, IconChat, IconMail, IconOut, IconPhone } from '@/lib/icons'
import s from './page.module.css'

export const dynamicParams = false

export function generateStaticParams() {
  return samples.map((x) => ({ slug: x.slug }))
}

const an = (noun: string) => (/^[aeiou]/i.test(noun) ? 'an' : 'a')
const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')
const sentenceList = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`

/** The few sentences that change with the kind of sample. */
function words(x: Sample) {
  const cat = categories.find((c) => c.id === x.category)?.singular ?? 'website'
  const personal = x.typeNoun === 'personal portfolio'
  if (x.status === 'real') {
    return {
      cat,
      h1: `${x.businessType} — real work`,
      lede: `This one is real: my own site, live at ${host(x.url)}.`,
      does: 'What a site like this does for you',
      want: 'Want a site like this for yourself?',
    }
  }
  return {
    cat,
    h1: `${x.businessType} ${cat}`,
    lede: personal
      ? `${x.name} is a concept: the portfolio of a fictional ${x.slug === 'portfolio' ? 'photographer' : 'person'} in ${x.place}, designed and built by me to show what I would make for someone like you.`
      : `${x.name} is a concept: a fictional ${x.typeNoun} in ${x.place}, designed and built by me to show what I would make for a business like yours.`,
    does: personal ? 'What a portfolio like this does for you' : `What this site does for ${an(x.typeNoun)} ${x.typeNoun}`,
    want: personal ? 'Want a portfolio like this?' : `Want this for your ${x.typeNoun}?`,
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const x = getSample(slug)
  if (!x) return {}
  const w = words(x)
  const title = x.status === 'real' ? `${x.businessType} — real work — ${x.name}` : `${x.businessType} ${w.cat} sample — ${x.name}`
  const description =
    x.status === 'real'
      ? `${x.pitch} See what a site like this does and what I can add.`
      : `${x.pitch} A concept ${w.cat} for a fictional ${x.typeNoun}, by Rohit Sharma: see what it does and what I can add.`
  const url = `/websites/${x.slug}/`
  return {
    title,
    description,
    alternates: { canonical: url },
    // a page-level openGraph replaces the root one, so the share image is repeated here
    openGraph: { type: 'website', siteName: 'Rohit Sharma', locale: 'en_IN', title, description, url, images: [{ url: '/og.jpg', width: 1200, height: 630, alt: title }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
  }
}

export default async function SamplePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const x = getSample(slug)
  if (!x) notFound()
  const w = words(x)
  const i = listed.findIndex((y) => y.slug === x.slug)
  const prev = i > 0 ? listed[i - 1] : undefined
  const next = i >= 0 && i < listed.length - 1 ? listed[i + 1] : undefined
  const wa = waLink(x)
  return (
    <>
      <SiteHeader />
      <main id="main" className={s.main}>
        <div className={`wrap ${s.top}`}>
          <Link className={s.back} href="/websites/">
            <IconBack />
            All samples
          </Link>
          <div className={s.title}>
            <h1 className={s.h1}>{w.h1}</h1>
            <p className={s.lede} data-status={x.status}>
              {w.lede}
            </p>
          </div>
          <div className={s.sell}>
            <p className={s.pitch}>{x.pitch}</p>
            <div className={s.buttons}>
              <a className="btn" href={x.url} target="_blank" rel="noopener" aria-label={`View the ${x.name} website (opens in a new tab)`}>
                View website
                <IconOut />
              </a>
              <a className="btn btn--line" href={wa} target="_blank" rel="noopener">
                <IconChat />
                WhatsApp me about this
              </a>
            </div>
          </div>
        </div>

        <div className={`wrap ${s.mediaWrap}`}>
          <SampleMedia sample={x} />
          <p className={s.moment}>
            <strong>Try this first:</strong> {x.moment}
          </p>
        </div>

        <div className="wrap">
          <section className={s.sec} aria-labelledby="does">
            <h2 id="does">{w.does}</h2>
            <ul className={s.points}>
              {x.does.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
          <section className={s.sec} aria-labelledby="works">
            <h2 id="works">What already works on the sample</h2>
            <ul className={`${s.points} ${s.tight}`}>
              {x.features.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
          <section className={s.sec} aria-labelledby="add">
            <h2 id="add">What I can add for your business</h2>
            <div>
              <dl className={s.adds}>
                {x.addOns.map((a) => (
                  <div key={a.title}>
                    <dt>{a.title}</dt>
                    <dd>{a.detail}</dd>
                  </div>
                ))}
              </dl>
              {x.alsoFor.length > 0 && (
                <p className={s.also}>
                  <strong>Also suits:</strong> {sentenceList(x.alsoFor)}.
                </p>
              )}
            </div>
          </section>
        </div>

        <section className={s.band} aria-labelledby="want">
          <div className={`wrap ${s.bandIn}`}>
            <div>
              <h2 id="want">{w.want}</h2>
              <p className={s.bandText}>
                Send me a message with what your business does. I will reply with what I would build and what it needs
                from you.
              </p>
            </div>
            <div className={s.bandButtons}>
              <a className="btn" href={wa} target="_blank" rel="noopener">
                <IconChat />
                WhatsApp me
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
        </section>

        {(prev || next) && (
          <nav className={`wrap ${s.pager}`} aria-label="Other samples">
            {prev ? (
              <Link className={s.page} href={`/websites/${prev.slug}/`} data-dir="prev">
                <span className={s.pageDir}>
                  <IconBack />
                  Previous sample
                </span>
                <span className={s.pageType}>{prev.businessType}</span>
                <span className={s.pageName}>{prev.name}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link className={s.page} href={`/websites/${next.slug}/`} data-dir="next">
                <span className={s.pageDir}>
                  Next sample
                  <IconArrow />
                </span>
                <span className={s.pageType}>{next.businessType}</span>
                <span className={s.pageName}>{next.name}</span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </main>
    </>
  )
}
