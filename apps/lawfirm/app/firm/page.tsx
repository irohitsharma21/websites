import type { Metadata } from 'next'
import Link from 'next/link'
import { Note } from '@/components/Note'
import { Page } from '@/components/Page'
import { firm, hours } from '@/content/firm'
import { rupeeRange, rupees, typeset } from '@/lib/typeset'
import c from '@/components/consult.module.css'

export const metadata: Metadata = {
  title: 'The firm, fees and chambers',
  description:
    'How Raizada Kidwai & Bhalla works: who does what, how a matter is taken on, what the firm does not do, how fees are charged, and where and when to find chambers.',
  alternates: { canonical: '/firm/' },
}

const people = [
  { who: 'A. R., partner', does: 'Civil, commercial and property disputes. In court most mornings: the Delhi High Court, Saket and Tis Hazari.' },
  { who: 'N. K., partner', does: 'Family, succession and consumer matters. Family Courts, the District Judge and the consumer commissions.' },
  { who: 'S. B., partner', does: 'Company, contracts and employment. Drafting, negotiation, the NCLT and arbitration.' },
  { who: 'Five associates', does: 'Research, drafting, and appearances in the district courts and tribunals, each under a partner.' },
  { who: 'The managing clerk', does: 'Filing, court fees, certified copies and dates. The person who always knows where your file is.' },
  { who: 'The office manager', does: 'Appointments, fee notes and receipts.' },
]

const structures = [
  { work: 'First consultation, up to 45 minutes', fee: rupees(firm.consultFee) },
  { work: 'Legal notice, or reply to one', fee: rupeeRange(5000, 15000) },
  { work: 'Drafting and filing a case, by the document', fee: rupeeRange(30000, 150000) },
  { work: 'Each effective hearing, district courts and tribunals', fee: rupeeRange(4000, 15000) },
  { work: 'Each effective hearing, Delhi High Court', fee: rupeeRange(30000, 60000) },
  { work: 'Fixed-fee work: wills, deeds, agreements, title reports', fee: rupeeRange(7500, 200000) },
  { work: 'Monthly retainer for a business', fee: rupeeRange(35000, 125000) },
]

export default function FirmPage() {
  return (
    <Page current="firm">
      <header className="spread dark masthead">
        <p className={`side ${c.crumb}`}>The firm</p>
        <div className="body">
          <h1 className="title wide">Three partners, five associates and a clerk who knows where your file is.</h1>
          <p className={`lead ${c.lead}`}>
            {firm.name} has practised from a first-floor chamber in Nizamuddin East since 2011. We are a small firm by
            choice: every matter is known to a partner, and every client has one person to call.
          </p>
          <Note label="No portraits" className={c.leadNote}>
            People are shown here by role and initials. Judge the firm by how it explains your matter, not by a
            photograph.
          </Note>
        </div>
      </header>

      <section className="spread" aria-labelledby="f-who">
        <h2 className="side" id="f-who">
          Who does the work
        </h2>
        <div className="body">
          <table className="table">
            <caption className="sr">Roles in the firm</caption>
            <tbody>
              {people.map((p) => (
                <tr key={p.who}>
                  <th scope="row" style={{ width: '36%', paddingRight: '1.25rem' }}>
                    {p.who}
                  </th>
                  <td>{typeset(p.does)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Note label="Languages">English and Hindi. We also read Urdu and Punjabi papers in the original, which older property records often need.</Note>
        </div>
      </section>

      <section className="spread" aria-labelledby="f-how">
        <h2 className="side" id="f-how">
          How a matter is taken on
        </h2>
        <div className="body prose">
          <p>
            Before anything else we ask for the name of the other side and check it against our clients. If there is a
            conflict we say so at once, and you have told us nothing that matters. If there is none, you meet a partner
            or a senior associate for the first consultation.
          </p>
          <Note label="Conflicts">An advocate must not appear for a party against a client whose affairs he knows. The check takes a working day.</Note>
          <p>
            {typeset(
              'At that meeting we read your papers, tell you where you stand, and set out the options with the likely cost and time of each. If you decide to go ahead, you receive an engagement letter and a fee note. Nothing is filed and no notice is sent until you have approved the draft.',
            )}
          </p>
          <p>
            Once a case is running, the associate on the file sends a short note the evening of every hearing: what
            happened, the next date, and what is needed from you before it. Orders are sent to you the day they are
            uploaded. You may call the associate directly, and the partner when it matters.
          </p>
          <Note label="Your file">Your papers are yours. Originals are returned against a receipt, and a complete copy of the file is given on request.</Note>
        </div>
      </section>

      <section className="spread" aria-labelledby="f-not">
        <h2 className="side" id="f-not">
          What we do not do
        </h2>
        <div className="body prose">
          <p>
            We do not conduct criminal trials, other than cheque cases and complaints that travel with our civil work.
            We do not take tax appeals or patent work. If your matter is one of these we will tell you in the first
            five minutes and, if you wish, suggest whom to ask.
          </p>
          <p>
            We do not promise results. No advocate honestly can. What we can promise is that you will know the strength
            of your case before you spend on it, and that you will hear bad news from us first.
          </p>
        </div>
      </section>

      <section className="spread keep" aria-labelledby="f-fees">
        <h2 className="side" id="f-fees">
          How fees are charged
        </h2>
        <div className="body">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Work</th>
                <th scope="col" className="num">
                  Usual fee
                </th>
              </tr>
            </thead>
            <tbody>
              {structures.map((r) => (
                <tr key={r.work}>
                  <th scope="row">{typeset(r.work)}</th>
                  <td className="num">{r.fee}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Note label="Indicative">{`Ranges as at ${firm.feesAsAt}. Each practice chapter gives the figures for its own work. The fee for your matter is fixed in writing before work begins.`}</Note>
          <ul className="dash gap1">
            <li>An effective hearing is a date on which the matter is actually taken up. A date lost to an adjournment is billed at half.</li>
            <li>Court fees, stamp duty, process fees, copying and travel outside Delhi are extra, at cost, with receipts.</li>
            <li>A senior counsel is briefed only with your consent, and the counsel’s fee is settled with you beforehand.</li>
            <li>We do not charge by a share of what is recovered, or only if the case is won. The Bar Council’s rules forbid both.</li>
            <li>Every payment is by bank transfer or cheque, against a receipt.</li>
          </ul>
        </div>
      </section>

      <section className="spread" aria-labelledby="f-chambers">
        <h2 className="side" id="f-chambers">
          Chambers and hours
        </h2>
        <div className="body">
          <p>
            {firm.name}, {firm.style}, {firm.locality}, {firm.city} {firm.pin}. The chamber is on the first floor of a
            house a short walk from Humayun’s Tomb. The nearest Metro station is Sarai Kale Khan–Nizamuddin on the Pink
            Line, with Hazrat Nizamuddin railway station beside it.
          </p>
          <Note label="By appointment">Mornings are for court, so please do not come without a time. Meetings are usually after 4 pm.</Note>
          <table className="table gap1">
            <caption className="sr">Chambers hours and telephone</caption>
            <tbody>
              {hours.map((r) => (
                <tr key={r.days}>
                  <th scope="row">{r.days}</th>
                  <td className="num">{typeset(r.time)}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">
                  Telephone
                  <span className="sub">A demonstration number</span>
                </th>
                <td className="num">{firm.phone}</td>
              </tr>
            </tbody>
          </table>
          <p className="actions gap1 noprint">
            <Link href="/consult/" className="btn">
              Request a consultation
            </Link>
            <Link href="/find/">Find where your matter belongs</Link>
          </p>
        </div>
      </section>
    </Page>
  )
}
