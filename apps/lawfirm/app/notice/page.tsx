import type { Metadata } from 'next'
import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { Note } from '@/components/Note'
import { Page } from '@/components/Page'
import { Still } from '@/components/Still'
import { firm } from '@/content/firm'
import { SLUG } from '@/site'
import c from '@/components/consult.module.css'

export const metadata: Metadata = {
  title: 'Notice to the reader',
  description:
    'The Bar Council of India notice: this website is for information only, is not an advertisement or solicitation, and nothing on it is legal advice.',
  alternates: { canonical: '/notice/' },
}

export default function NoticePage() {
  const concept = conceptLink(SLUG)
  return (
    <Page>
      <header className="spread dark masthead withPic">
        <p className={`side ${c.crumb}`}>Disclaimer</p>
        <div className="body">
          <h1 className="title wide">Notice to the reader</h1>
          <p className={`lead ${c.lead}`}>
            The rules of the Bar Council of India do not permit advocates to advertise or to solicit work. This website
            is therefore not an advertisement, and it must not be read as one.
          </p>
          <Note label="The rule" className={c.leadNote}>
            Bar Council of India Rules, Part VI, Chapter II, Section IV, Rule 36.
          </Note>
        </div>
        <Still id="notice" sizes="(min-width: 62rem) 46rem, 100vw" className="mastPic" priority />
      </header>

      <section className="spread" aria-labelledby="n-ack">
        <h2 className="side" id="n-ack">
          What you confirm by reading on
        </h2>
        <div className="body">
          <ol className="steps">
            <li>That you are seeking information about {firm.name} of your own accord.</li>
            <li>That the firm and its members have not approached, invited or induced you to do so.</li>
            <li>That whatever you read or download here is for your own information and use.</li>
            <li>That nothing here creates the relationship of advocate and client.</li>
          </ol>
        </div>
      </section>

      <section className="spread" aria-labelledby="n-advice">
        <h2 className="side" id="n-advice">
          Not legal advice
        </h2>
        <div className="body prose">
          <p>
            The practice chapters and the notes of the practice finder describe the law in general terms, as it stood
            in {firm.feesAsAt}. Law changes, and it applies differently to different facts. Time limits in particular
            run from exact dates and documents, and can be shorter than a general statement suggests.
          </p>
          <p>
            Do not act, or refrain from acting, on the strength of this website alone. The firm accepts no liability
            for any step taken in reliance on it.
          </p>
        </div>
      </section>

      <section className="spread" aria-labelledby="n-client">
        <h2 className="side" id="n-client">
          When you become a client
        </h2>
        <div className="body prose">
          <p>
            Reading this website, using the finder, or sending a request through the consultation form does not make
            you a client. That begins only when the firm has checked for conflicts and confirmed in writing that it
            will act.
          </p>
          <p>
            Until then, please do not send confidential information or original documents. Anything sent before the
            firm has agreed to act may not be protected as a communication between advocate and client.
          </p>
          <Note label="Fees">The fees shown are indicative ranges for ordinary matters, not a quotation.</Note>
        </div>
      </section>

      <section className="spread" aria-labelledby="n-site">
        <h2 className="side" id="n-site">
          About this website
        </h2>
        <div className="body prose">
          <p>
            {concept.disclosure} {firm.name} was invented to show how a law firm’s website could be made: its partners,
            its chamber and its telephone number do not exist.
          </p>
          <p>
            The practice finder runs entirely in your browser. The consultation form checks what you type and then
            shows it back to you; nothing is transmitted or stored on a server. The site sets no cookies and loads
            nothing from other websites. It remembers only that you have read this notice, in your own browser.
          </p>
          <p className="gap1" style={{ textIndent: 0 }}>
            <a href={concept.href} title={concept.title}>
              {concept.label}
            </a>
            {' · '}
            <Link href="/">Return to the title page</Link>
          </p>
        </div>
      </section>
    </Page>
  )
}
