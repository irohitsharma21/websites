import type { CSSProperties } from 'react'
import Link from 'next/link'
import { clinic, facts, type L } from '@/content/data'
import { T, TL } from '@/components/T'
import { ArrowRight, IconAlert } from '@/components/Icons'
import { Obj } from '@/components/Obj'
import { RouteMap } from '@/components/RouteWalk'
import p from '../inner.module.css'

export const metadata = {
  title: 'Timings, directions and reports',
  description: 'Opening hours, how to reach Tasalli Clinic in Indirapuram, parking, tests, home sample collection, reports and payment.',
}

const GROUPS: { id: string; color: string; art?: string; title: L; rows: { k: L; v: L }[] }[] = [
  {
    id: 'reach',
    color: '#4fcfc0',
    title: { en: 'Reaching the clinic', hi: 'क्लिनिक तक पहुँचना' },
    rows: [
      { k: { en: 'Address', hi: 'पता' }, v: clinic.address },
      { k: { en: 'Metro and road', hi: 'मेट्रो और सड़क' }, v: facts.reach },
      { k: { en: 'Parking', hi: 'पार्किंग' }, v: facts.parking },
      { k: { en: 'Wheelchair', hi: 'व्हीलचेयर' }, v: facts.access },
      { k: { en: 'What to bring', hi: 'क्या साथ लाएँ' }, v: facts.bring },
    ],
  },
  {
    id: 'tests',
    color: '#ff9fb8',
    art: 'tests',
    title: { en: 'Tests and reports', hi: 'जाँच और रिपोर्ट' },
    rows: [
      { k: { en: 'Tests at the clinic', hi: 'क्लिनिक में जाँच' }, v: facts.tests },
      { k: { en: 'Giving a sample', hi: 'सैंपल देने का समय' }, v: facts.sampleTime },
      { k: { en: 'Collection at home', hi: 'घर से सैंपल' }, v: facts.homeCollection },
      { k: { en: 'Reports', hi: 'रिपोर्ट' }, v: facts.reports },
      { k: { en: 'Pharmacy', hi: 'दवा दुकान' }, v: facts.pharmacy },
    ],
  },
  {
    id: 'pay',
    color: '#9be08a',
    art: 'pay',
    title: { en: 'Fees and payment', hi: 'फ़ीस और भुगतान' },
    rows: [
      { k: { en: 'Payment', hi: 'भुगतान' }, v: facts.payment },
      { k: { en: 'Follow-up', hi: 'दोबारा दिखाना' }, v: facts.followUp },
      { k: { en: 'Children’s vaccines', hi: 'बच्चों के टीके' }, v: facts.vaccination },
      { k: { en: 'Changing a time', hi: 'समय बदलना' }, v: facts.change },
    ],
  },
]

export default function VisitPage() {
  return (
    <div className={`wrap ${p.page}`}>
      <header className={`${p.pageHead} ${p.headSide}`}>
        <h1>
          <T en="Timings, directions and reports" hi="समय, रास्ता और रिपोर्ट" />
        </h1>
        <p>
          <T en="Everything to know before you leave home." hi="घर से निकलने से पहले की सारी ज़रूरी बातें।" />
        </p>
        <Obj id="street" sizes="(min-width: 900px) 42rem, 100vw" className={p.headArt} priority />
      </header>

      <section className={p.panel} style={{ '--c': '#8fd3ff' } as CSSProperties} aria-labelledby="v-open">
        <div className={p.panelHead}>
          <h2 id="v-open">
            <T en="When we are open" hi="क्लिनिक कब खुला रहता है" />
          </h2>
          <Obj id="clock" sizes="(min-width: 1000px) 21rem, 60vw" className={p.panelArt} />
        </div>
        <div className={p.sheet}>
          {/* the day from 8 to 8, with the open hours filled */}
          <ul className={p.openList}>
            {clinic.hours.map((h, i) => (
              <li key={h.days.en}>
                <h3>
                  <TL t={h.days} />
                </h3>
                <p className={`${p.openTime} num`}>
                  <TL t={h.time} />
                </p>
                <span className={p.openBar} aria-hidden>
                  <span style={i === 0 ? { left: 0, right: 0 } : { left: `${(1 / 12) * 100}%`, right: `${(7 / 12) * 100}%` }} />
                </span>
                <span className={`${p.openScale} num`} aria-hidden>
                  <i>8</i>
                  <i>12</i>
                  <i>4</i>
                  <i>8</i>
                </span>
                <p>
                  <TL t={h.note} />
                </p>
              </li>
            ))}
          </ul>
          <p>
            <TL t={clinic.closed} /> <T en={`Front desk: ${clinic.phone}.`} hi={`फ़्रंट डेस्क: ${clinic.phone}।`} />
          </p>
          <p>
            <Link href="/doctors/" className="btn btnPlain">
              <T en="Each doctor’s OPD days" hi="हर डॉक्टर के ओपीडी के दिन" />
              <ArrowRight />
            </Link>
          </p>
        </div>
      </section>

      {GROUPS.map((g) => (
        <section key={g.id} className={p.panel} style={{ '--c': g.color } as CSSProperties} aria-labelledby={`v-${g.id}`}>
          <div className={p.panelHead}>
            <h2 id={`v-${g.id}`}>
              <TL t={g.title} />
            </h2>
            {g.art ? <Obj id={g.art} sizes="(min-width: 1000px) 21rem, 60vw" className={p.panelArt} /> : <div className={p.mapHere}><RouteMap /></div>}
          </div>
          <dl className={`${p.sheet} ${p.rows}`}>
            {g.rows.map((r) => (
              <div key={r.k.en}>
                <dt>
                  <TL t={r.k} />
                </dt>
                <dd>
                  <TL t={r.v} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <section className={p.last} aria-labelledby="v-em">
        <div className={p.emergency}>
          <span className={p.emIcon}>
            <IconAlert />
          </span>
          <div>
            <h2 id="v-em">
              <T en="In an emergency" hi="इमरजेंसी में" />
            </h2>
            <p>
              <TL t={facts.emergency} />
            </p>
          </div>
        </div>
      </section>

      <p className={p.cta}>
        <Link href="/book/" className="btn btnPrimary">
          <T en="Find a doctor and book a time" hi="डॉक्टर खोजें और समय बुक करें" />
          <ArrowRight />
        </Link>
      </p>
    </div>
  )
}
