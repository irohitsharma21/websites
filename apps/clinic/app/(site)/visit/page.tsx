import Link from 'next/link'
import { clinic, facts, type L } from '@/content/data'
import { T, TL } from '@/components/T'
import { ArrowRight, IconAlert } from '@/components/Icons'
import p from '../inner.module.css'

export const metadata = {
  title: 'Timings, directions and reports',
  description: 'Opening hours, how to reach Tasalli Clinic in Indirapuram, parking, tests, home sample collection, reports and payment.',
}

const GROUPS: { id: string; title: L; rows: { k: L; v: L }[] }[] = [
  {
    id: 'reach',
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
      <header className={p.pageHead}>
        <h1>
          <T en="Timings, directions and reports" hi="समय, रास्ता और रिपोर्ट" />
        </h1>
        <p>
          <T en="Everything to know before you leave home." hi="घर से निकलने से पहले की सारी ज़रूरी बातें।" />
        </p>
      </header>

      <section className={p.group} aria-labelledby="v-open">
        <h2 id="v-open">
          <T en="When we are open" hi="क्लिनिक कब खुला रहता है" />
        </h2>
        <table className={p.hours}>
          <tbody>
            {clinic.hours.map((h) => (
              <tr key={h.days.en}>
                <th scope="row">
                  <TL t={h.days} />
                </th>
                <td className="num">
                  <TL t={h.time} />
                </td>
                <td>
                  <TL t={h.note} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={p.after}>
          <TL t={clinic.closed} />{' '}
          <T en={`Front desk: ${clinic.phone}.`} hi={`फ़्रंट डेस्क: ${clinic.phone}।`} />
        </p>
        <p className={p.after}>
          <Link href="/doctors/" className="btn btnPlain">
            <T en="Each doctor’s OPD days" hi="हर डॉक्टर के ओपीडी के दिन" />
            <ArrowRight />
          </Link>
        </p>
      </section>

      {GROUPS.map((g) => (
        <section key={g.id} className={p.group} aria-labelledby={`v-${g.id}`}>
          <h2 id={`v-${g.id}`}>
            <TL t={g.title} />
          </h2>
          <dl className={p.rows}>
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

      <section className={p.group} aria-labelledby="v-em">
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
