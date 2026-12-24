import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Note } from '@/components/Note'
import { Page } from '@/components/Page'
import { Still } from '@/components/Still'
import { PrintButton } from '@/components/PrintButton'
import { COVERS } from '@/content/covers'
import { firm } from '@/content/firm'
import { practiceBySlug } from '@/content/practices'
import { situationById, situations } from '@/content/situations'
import { typeset } from '@/lib/typeset'
import f from '../find.module.css'

// the family brief shows a will; these four are not about one, so they get the plain sealed paper
const PAPER = new Set(['mutual-divorce', 'contested-divorce', 'no-maintenance', 'child-custody'])

export const dynamicParams = false
export function generateStaticParams() {
  return situations.map((s) => ({ situation: s.id }))
}
export async function generateMetadata({ params }: { params: Promise<{ situation: string }> }): Promise<Metadata> {
  const s = situationById((await params).situation)
  if (!s) return {}
  return {
    title: `“${s.said}”`,
    description: `${s.reading} Usual first steps, time limits and papers to bring. General information, not legal advice.`,
    alternates: { canonical: `/find/${s.id}/` },
  }
}

export default async function NotePage({ params }: { params: Promise<{ situation: string }> }) {
  const s = situationById((await params).situation)
  if (!s) notFound()
  const area = practiceBySlug(s.practice)!
  const related = situations.filter((x) => x.practice === s.practice && x.id !== s.id).slice(0, 4)

  return (
    <Page current="find">
      <article>
        <header className="spread dark masthead withPic">
          <p className={`side ${f.crumb} noprint`}>
            <Link href="/find/">Practice finder</Link>
          </p>
          <div className="body">
            <h1 className={`title wide hang ${f.saidTitle}`}>“{s.said}”</h1>
            <p className={`lead ${f.belongs}`}>
              This is a matter of{' '}
              <Link href={`/practice/${area.slug}/`}>{area.name.charAt(0).toLowerCase() + area.name.slice(1)}</Link>, usually heard by{' '}
              {typeset(s.forum)}.
            </p>
            <Note label="Read this first" className={f.leadNote}>
              General information as at {firm.feesAsAt}, not legal advice. Your own dates and documents may change the
              answer.
            </Note>
          </div>
          <Still id={PAPER.has(s.id) ? 'notice' : s.practice} sizes="(min-width: 62rem) 46rem, 100vw" className="mastPic" priority />
        </header>

        <section className="spread" aria-labelledby="n-read">
          <h2 className="side" id="n-read">
            How we read it
          </h2>
          <div className="body">
            <p>{typeset(s.reading)}</p>
          </div>
        </section>

        <section className="spread" aria-labelledby="n-steps">
          <h2 className="side" id="n-steps">
            Usual first steps
          </h2>
          <div className="body">
            <ol className="steps">
              {s.steps.map((x) => (
                <li key={x}>{typeset(x)}</li>
              ))}
            </ol>
          </div>
        </section>

        <section className="spread keep tint" style={{ '--cover': COVERS[s.practice][0] } as CSSProperties} aria-labelledby="n-limits">
          <h2 className="side" id="n-limits">
            Time limits worth knowing
          </h2>
          <div className="body">
            {s.limits.length > 0 ? (
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">For</th>
                    <th scope="col" className="num">
                      The law allows
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {s.limits.map((l) => (
                    <tr key={l.what}>
                      <th scope="row">
                        {typeset(l.what)}
                        {l.note ? <span className="sub">{typeset(l.note)}</span> : null}
                      </th>
                      <td className="num">{typeset(l.limit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            {s.limits.length > 0 ? (
              <Note label="In general terms">Limits run from particular dates and can be shorter than they look. Do not count them yourself for anything that matters.</Note>
            ) : null}
            {s.limitText ? <p className={`${f.limitText} ${s.limits.length ? 'gap' : ''}`}>{typeset(s.limitText)}</p> : null}
          </div>
        </section>

        <section className="spread keep" aria-labelledby="n-bring">
          <h2 className="side" id="n-bring">
            Bring to the first meeting
          </h2>
          <div className="body">
            <ul className="dash">
              {s.bring.map((x) => (
                <li key={x}>{typeset(x)}</li>
              ))}
            </ul>
            <Note label="Copies will do">Photocopies or phone scans are enough at first. Keep the originals safe until they are asked for.</Note>
          </div>
        </section>

        <section className="spread" aria-label="Next steps">
          <div className="body">
            <p className={f.disclaimer}>
              <b>Not legal advice</b>
              This note describes what is usually done in a matter of this kind. It is not an opinion on your case, and
              reading it does not make you a client of the firm.
            </p>
            <p className="actions gap1 noprint">
              <Link href={`/consult/?about=${s.id}`} className="btn">
                Request a consultation about this
              </Link>
              <PrintButton>Print this note</PrintButton>
            </p>
          </div>
        </section>

        <section className="spread noprint" aria-labelledby="n-more">
          <h2 className="side" id="n-more">
            Close to this
          </h2>
          <div className="body">
            <ul className={f.related}>
              {related.map((x) => (
                <li key={x.id}>
                  <Link prefetch={false} href={`/find/${x.id}/`} className="hang">
                    “{x.said}”
                  </Link>
                </li>
              ))}
            </ul>
            <p className="gap small">
              <Link href={`/practice/${area.slug}/`}>The chapter on {area.name.charAt(0).toLowerCase() + area.name.slice(1)}</Link>
              {' · '}
              <Link href="/find/">All situations</Link>
            </p>
          </div>
        </section>
      </article>
    </Page>
  )
}
