import Link from 'next/link'
import { Note } from '@/components/Note'
import { Page } from '@/components/Page'
import { firm, hours } from '@/content/firm'
import { practices } from '@/content/practices'
import { situations } from '@/content/situations'
import { rupees, typeset } from '@/lib/typeset'
import h from './home.module.css'

const HEARD_EVERY_WEEK = ['cheque-bounced', 'tenant-not-paying', 'died-without-will', 'builder-delay', 'partner-exit', 'job-terminated']

export default function Home() {
  const weekly = HEARD_EVERY_WEEK.map((id) => situations.find((s) => s.id === id)!)
  return (
    <Page>
      <section className="spread">
        <p className={`side ${h.imprint}`}>
          <span className="caps">{firm.style}</span>
          <span className={h.place}>
            {firm.locality}, {firm.city}
          </span>
        </p>
        <div className="body">
          <h1 className={`display wide ${h.opening}`}>
            Most legal trouble is ordinary: a cheque that bounced, a tenant who will not leave, a will that was never
            made.
          </h1>
          <p className={`lead ${h.lead}`}>
            It is also what decides whether a family keeps its house, or a shop gets paid. {firm.name} is a firm of
            advocates in Nizamuddin East. We act for individuals, families and owner-run businesses in the courts and
            tribunals of Delhi, and we explain each step in plain words before we take it.
          </p>
          <Note label="Chambers" className={h.leadNote}>
            Nizamuddin East, New Delhi 110013. Monday to Friday, 10 am to 7 pm; Saturday, 10 am to 2 pm. Mornings are
            for court, so meetings are usually after 4 pm.
          </Note>
          <p className={`actions ${h.cta}`}>
            <Link className="btn" href="/find/">
              Find where your matter belongs
            </Link>
            <Link href="/consult/">Request a consultation</Link>
          </p>
        </div>
      </section>

      <section className={`spread ${h.contentsSec}`} aria-labelledby="h-practice">
        <h2 className="side" id="h-practice">
          Practice areas
        </h2>
        <div className="body">
          <ul className={`wide ${h.contents}`}>
            {practices.map((p) => (
              <li key={p.slug}>
                <div>
                  <Link href={`/practice/${p.slug}/`} className={h.cName}>
                    {p.name}
                  </Link>
                  <p className={h.cSum}>{p.summary}</p>
                </div>
                <p className={h.cAt}>{typeset(p.heardAt)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="spread" aria-labelledby="h-find">
        <h2 className="side" id="h-find">
          Not sure where it belongs?
        </h2>
        <div className="body">
          <p>
            Tell the practice finder what has happened, in your own words. It names the practice area, the usual first
            steps, the time limits worth knowing and the papers to bring to a first meeting. Six that we hear every
            week:
          </p>
          <Note label="A clerk, not counsel">
            The finder gives general information, not legal advice. It runs entirely in your browser, and nothing you
            type is sent anywhere.
          </Note>
          <ul className={h.said}>
            {weekly.map((s) => (
              <li key={s.id}>
                <Link prefetch={false} href={`/find/${s.id}/`} className="hang">
                  “{s.said}”
                </Link>
              </li>
            ))}
          </ul>
          <p className="gap1">
            <Link href="/find/" className="btn quiet">
              All {situations.length} situations, or describe your own
            </Link>
          </p>
        </div>
      </section>

      <section className="spread" aria-labelledby="h-how">
        <h2 className="side" id="h-how">
          How a matter proceeds
        </h2>
        <div className="body prose">
          <p>
            <i>First, a conflict check.</i> Before we hear the details we ask who is on the other side. An advocate
            cannot act against an existing client, and it is better to learn that before you have told us everything.
          </p>
          <p>
            <i>Then one meeting, for a fixed fee.</i>{' '}
            {typeset(
              `The first consultation is ${rupees(firm.consultFee)} for up to ${firm.consultMinutes} minutes, in chambers, by phone or by video. You leave knowing where you stand, what the options are, what each is likely to cost, and how long it usually takes.`,
            )}
          </p>
          <Note label="Fees">
            {`Indicative, as at ${firm.feesAsAt}. If you engage the firm within 30 days, the consultation fee is set off against the bill.`}
          </Note>
          <p>
            <i>A fee note in writing, before any work.</i> It states what we will do, the fee for each stage, and the
            expenses to expect. We do not take a share of what is recovered. The rules of the profession do not allow
            it.
          </p>
          <Note label="No success fees">
            An advocate may not stipulate a fee contingent on the result. Bar Council of India Rules, Part VI, Chapter
            II, Rule 20.
          </Note>
          <p>
            <i>A note after every hearing.</i> The same evening you are told what happened, the next date, and what we
            need from you before it. You are sent a copy of every order.
          </p>
          <p className="gap1" style={{ textIndent: 0 }}>
            <Link href="/firm/">More about the firm, its people and its fees</Link>
          </p>
        </div>
      </section>

      <section className="spread" aria-labelledby="h-chambers">
        <h2 className="side" id="h-chambers">
          Chambers
        </h2>
        <div className="body">
          <div className={h.chambers}>
            <p>
              {firm.name}
              <br />
              {firm.style}
              <br />
              {firm.locality}
              <br />
              {firm.city} {firm.pin}
            </p>
            <table className="table">
              <caption className="sr">Chambers hours</caption>
              <tbody>
                {hours.map((r) => (
                  <tr key={r.days}>
                    <th scope="row">{r.days}</th>
                    <td className="num">{typeset(r.time)}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">Telephone</th>
                  <td className="num">{firm.phone}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Note label="Getting here">
            A short walk from Humayun’s Tomb. The nearest Metro station is Sarai Kale Khan–Nizamuddin on the Pink Line.
            The telephone number is a demonstration number.
          </Note>
          <p className="gap1">
            <Link href="/consult/" className="btn">
              Request a consultation
            </Link>
          </p>
        </div>
      </section>
    </Page>
  )
}
