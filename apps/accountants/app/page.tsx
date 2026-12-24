import Link from 'next/link'
import { Arrow, Shell } from '@/components/Shell'
import { DueNext } from '@/components/DueNext'
import { QuickGst } from '@/components/QuickGst'
import { EnquiryForm } from '@/components/EnquiryForm'
import { firm, month, promises, services } from '@/content/firm'
import { emi, gst, sip } from '@/lib/calc'
import { grp, inr } from '@/lib/format'
import { isoOf } from '@/lib/calendar'
import s from './home.module.css'

const BUILT = isoOf(new Date())

export default function Home() {
  const g = gst(100000, 18, 'add', 'intra')
  const e = emi(2500000, 8.5, 240)
  const v = sip(10000, 12, 15)
  const examples = [
    { href: '/calculators/gst/', name: 'GST', given: '₹1,00,000 at 18%, sold within Chandigarh', label: 'Invoice total', fig: inr(g.total, 2), note: `CGST ${inr(g.cgst)} + UTGST ${inr(g.sgst)}` },
    { href: '/calculators/emi/', name: 'EMI', given: '₹25,00,000 at 8.5% for 20 years', label: 'Every month', fig: inr(Math.round(e.emi)), note: `Interest over the tenure ${inr(e.interest)}` },
    { href: '/calculators/sip/', name: 'SIP', given: '₹10,000 a month for 15 years, at 12%', label: 'Estimated value', fig: inr(v.value), note: `You put in ${inr(v.invested)}. Not guaranteed` },
  ]
  return (
    <Shell current="home">
      <section className={s.hero}>
        <div className={s.heroText}>
          <h1>Know what you owe before it is due.</h1>
          <p className={s.lede}>
            {firm.name} are chartered accountants in Sector 34, Chandigarh. We keep your books, file your returns and tell you the figure a week ahead.
            <span className={s.ledeMore}> GST, income tax, audit, payroll and company filings for shops, clinics, builders, start-ups and families across the Tricity.</span>
          </p>
          <div className={s.actions}>
            <Link href="/#enquire" className={s.btn}>
              Ask for a fee note <Arrow />
            </Link>
            <Link href="/calculators/" className={s.textLink}>
              Or work out a figure yourself
            </Link>
          </div>
        </div>
        <DueNext asOn={BUILT} />
      </section>

      <QuickGst />

      <section id="services" className={s.section} aria-labelledby="services-h">
        <div className={s.head}>
          <h2 id="services-h">What we do, in plain words</h2>
          <p>Each line says what you get, what we need from you, and what it usually costs.</p>
        </div>
        <div className={s.services} role="table" aria-label="Services and usual fees">
          <div className={s.svcHead} role="row">
            <span role="columnheader">Service</span>
            <span role="columnheader">You get</span>
            <span role="columnheader">You give us</span>
            <span role="columnheader">Usual fee</span>
          </div>
          {services.map((x) => (
            <div key={x.id} className={s.svc} role="row">
              <div role="cell">
                <h3>{x.name}</h3>
                <p className={s.what}>{x.what}</p>
              </div>
              <p role="cell">
                <span className={s.tag}>You get </span>
                {x.get}
              </p>
              <p role="cell">
                <span className={s.tag}>You give us </span>
                {x.give}
              </p>
              <p role="cell" className={s.fee}>
                <span className={s.feeFig}>
                  ₹{grp(x.from)} – {grp(x.to)}
                </span>
                <span className={s.feeBasis}>{x.basis}</span>
              </p>
            </div>
          ))}
        </div>
        <p className={s.foot}>Bands are what small and mid-sized clients in the Tricity usually pay. You get a written fee note before we begin; GST at 18% is added to our bill.</p>
      </section>

      <section className={s.section} aria-labelledby="month-h">
        <div className={s.head}>
          <h2 id="month-h">A month with us runs on dates</h2>
          <p>Send your papers by the 5th. Everything after that is ours to do, on the day the law expects it.</p>
        </div>
        <ol className={s.ruler}>
          {month.map((m, i) => (
            <li key={m.day} style={{ ['--d' as string]: m.day }} data-row={i % 2 ? 'below' : 'above'} data-ours={m.ours || undefined}>
              <span className={s.day}>{m.day}</span>
              <span className={s.dayText}>{m.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={s.section} aria-labelledby="calc-h">
        <div className={s.head}>
          <h2 id="calc-h">Three calculators that show their working</h2>
          <p>Free to use, nothing to sign up for. Each one states what it assumes and gives you a link to share.</p>
        </div>
        <ul className={s.examples}>
          {examples.map((x) => (
            <li key={x.name}>
              <Link href={x.href} className={s.example}>
                <span className={s.exName}>{x.name}</span>
                <span className={s.exGiven}>{x.given}</span>
                <span className={s.exFig}>
                  <span className={s.exLabel}>{x.label}</span>
                  {x.fig}
                </span>
                <span className={s.exNote}>{x.note}</span>
                <span className={s.exGo}>
                  Open <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.section} aria-labelledby="firm-h">
        <div className={s.firm}>
          <div>
            <h2 id="firm-h">Two partners, and you will know both</h2>
            <p className={s.firmLede}>
              The firm is small on purpose. {firm.partners[0].name} looks after income tax and audit; {firm.partners[1].name} looks after GST, payroll and company law. One of them signs your work, and it is the same one who picks up when you call.
            </p>
            <ul className={s.promises}>
              {promises.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <dl className={s.office}>
            <div>
              <dt>Office</dt>
              <dd>{firm.address}</dd>
            </div>
            <div>
              <dt>Telephone</dt>
              <dd>{firm.phone}</dd>
            </div>
            {firm.hours.map(([d, h]) => (
              <div key={d}>
                <dt>{d}</dt>
                <dd>{h}</dd>
              </div>
            ))}
            {firm.partners.map((p) => (
              <div key={p.name}>
                <dt>{p.name}, partner</dt>
                <dd>{p.work}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="enquire" className={s.section} aria-labelledby="enq-h">
        <div className={s.enquire}>
          <div className={s.head}>
            <h2 id="enq-h">Ask for a fee note</h2>
            <p>Tell us what you need. We call back within one working day and send the fee in writing before any work starts.</p>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </Shell>
  )
}
