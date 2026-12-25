import type { Metadata } from 'next'
import Link from 'next/link'
import { owner } from '@rohit/kit/owner'
import { waLink } from '@/content/catalog'
import { SiteHeader } from '@/components/SiteHeader'
import { IconBack } from '@/lib/icons'
import { Builder } from '@/components/demos/builder/Builder'
import s from '@/components/demos/builder/builder.module.css'

export const metadata: Metadata = {
  title: 'Agent brief builder demo: describe your business, watch the brief get written',
  description: `Pick your trade, type your business name and hours, and watch a first brief for a phone or chat agent get written: its first line, what it answers, how it takes a booking and what it must never promise. A demo by ${owner.brand} that runs in your browser.`,
  alternates: { canonical: '/demos/builder/' },
}

const TICKER = ['Table for four', 'Kal appointment milegi?', 'Rate kya hai?', 'Book a visit', 'Sunday khule ho?', 'Kisi se baat karni hai']

export default function BuilderDemoPage() {
  const wa = waLink().split('?')[0]
  return (
    <>
      <SiteHeader />
      <main id="main" className={s.main} data-dusk>
        <section className={s.hero}>
          <div className={s.band} aria-hidden="true">
            <div className={s.bandRun}>
              {[...TICKER, ...TICKER].map((t, i) => (
                <span key={i}>{t}</span>
              ))}
            </div>
          </div>
          <div className={s.inner}>
            <div className={s.head}>
              <p className={s.kicker}>Demo · agent brief builder</p>
              <h1 className={s.h1}>
                <span>Describe your business.</span> <span>Watch your agent get written.</span>
              </h1>
              <p className={s.lead}>Six small answers. A sheet of paper fills in the job your phone or chat agent would do: what it says first, what it answers, how it books, and where it stops.</p>
              <p className={s.honest}>
                <strong>Demo</strong>
                Here the brief is assembled in your browser from what you type, using fixed templates: no AI model is called, nothing is saved and nothing is sent. In a real build we write it and test it with a language model against your own price list and rules.
              </p>
            </div>
            <Builder wa={wa} />
          </div>
        </section>

        <section className={s.does} aria-labelledby="does-h">
          <div className="wrap">
            <h2 id="does-h" className={s.doesH}>
              What changes in the real build
            </h2>
            <ul className={s.three}>
              <li>
                <b aria-hidden="true">A</b>
                <h3>Your list, not a template</h3>
                <p>Prices, timings and rules come from your own sheet. If it is not written there, the agent does not say it.</p>
              </li>
              <li>
                <b aria-hidden="true">B</b>
                <h3>Tested with hard questions</h3>
                <p>Discounts, complaints, odd requests, Hinglish. We try to break it before your customers do, and you see the results.</p>
              </li>
              <li>
                <b aria-hidden="true">C</b>
                <h3>You approve every line</h3>
                <p>It goes on your number only after you have read what it will say and where it hands over to you.</p>
              </li>
            </ul>
            <Link className={`btn btn--line ${s.back}`} href="/">
              <IconBack />
              Back to the street
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}
