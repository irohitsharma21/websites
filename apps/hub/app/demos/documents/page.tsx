import type { Metadata } from 'next'
import Link from 'next/link'
import { owner } from '@rohit/kit/owner'
import { waLink } from '@/content/catalog'
import { SiteHeader } from '@/components/SiteHeader'
import { Demo } from '@/components/demos/documents/Demo'
import s from './page.module.css'

export const metadata: Metadata = {
  title: 'Ask your documents: a working demo',
  description: `Ask a question and watch the page find the answer in a shelf of sample documents, with the exact lines it used. A demo by ${owner.brand} of an assistant that answers from your own files.`,
  alternates: { canonical: '/demos/documents/' },
}

const GAINS = [
  { n: '01', t: 'The right answer, with its page.', d: 'Staff and customers get the line from your own policy or price list, and one tap shows where it is written.' },
  { n: '02', t: 'It says so when it does not know.', d: 'If your documents do not cover the question, it tells the person that, and can pass them to you.' },
  { n: '03', t: 'Your documents stay yours.', d: 'It answers only from the files you give it. Change a file and the answers change with it.' },
]
const HOW = [
  { t: 'Chunking', d: 'Each document is cut into short passages that keep their page number.' },
  { t: 'Retrieval', d: 'Words are stemmed, matched with synonyms and scored with BM25. A real build adds meaning-based search (embeddings) beside it.' },
  { t: 'A cut-off', d: 'If the best passages cover too little of the question, nothing is answered.' },
  { t: 'Grounded answer', d: 'Here the found lines are the answer. In a real build a language model words it, and must cite those lines.' },
]

export default function DocumentsDemo() {
  return (
    <>
      <SiteHeader current="/demos/documents/" />
      <main id="main" className={s.main} data-dusk>
        <Demo />
        <section className={s.gains} aria-labelledby="gainsH">
          <h2 id="gainsH" className={s.h2}>
            What this does <span>for a business</span>
          </h2>
          <ol className={s.gainList}>
            {GAINS.map((g) => (
              <li key={g.n}>
                <span className={s.gainN} aria-hidden="true">
                  {g.n}
                </span>
                <h3>{g.t}</h3>
                <p>{g.d}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className={s.how} aria-labelledby="howH">
          <h2 id="howH" className={s.howH}>
            How it works
          </h2>
          <ol className={s.howList}>
            {HOW.map((h) => (
              <li key={h.t}>
                <b>{h.t}</b>
                <span>{h.d}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className={s.cta}>
          <h2 className={s.ctaH}>
            Put your own files <span>on this shelf.</span>
          </h2>
          <p>Price lists, policies, manuals, contracts. Tell us what your staff or customers keep asking, and we will show you what it would take.</p>
          <div className={s.ctaRow}>
            <a className="btn" href={waLink()} target="_blank" rel="noopener noreferrer">
              Message us on WhatsApp
            </a>
            <Link className="btn btn--line" href="/">
              Back to the main site
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}
