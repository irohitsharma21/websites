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
import { practiceBySlug, practices } from '@/content/practices'
import { situations } from '@/content/situations'
import { rupeeRange, typeset } from '@/lib/typeset'
import p from '../practice.module.css'

export const dynamicParams = false
export function generateStaticParams() {
  return practices.map((a) => ({ slug: a.slug }))
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = practiceBySlug((await params).slug)
  if (!a) return {}
  return { title: a.name, description: `${a.summary} What the firm does, where it is heard, time limits, papers to bring and how fees usually work.`, alternates: { canonical: `/practice/${a.slug}/` } }
}

export default async function PracticePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = practiceBySlug((await params).slug)
  if (!a) notFound()
  const i = practices.indexOf(a)
  const prev = practices[(i + practices.length - 1) % practices.length]
  const next = practices[(i + 1) % practices.length]
  const said = situations.filter((s) => s.practice === a.slug)
  const lower = a.name.charAt(0).toLowerCase() + a.name.slice(1)

  return (
    <Page current="practice">
      <article>
        <header className="spread dark masthead withPic">
          <p className={`side ${p.crumb} noprint`}>
            <Link href="/practice/">Practice areas</Link>
          </p>
          <div className="body">
            <h1 className="title">{a.name}</h1>
            <p className={`lead ${p.summary}`}>{a.summary}</p>
          </div>
          <Still id={a.slug} sizes="(min-width: 62rem) 46rem, 100vw" className="mastPic" priority />
        </header>

        <section className="spread" aria-labelledby="s-do">
          <h2 className="side" id="s-do">
            What we do
          </h2>
          <div className="body prose">
            <p className={p.opening}>{typeset(a.opening[0])}</p>
            <Note label={a.openingNote.label}>{a.openingNote.text}</Note>
            <p>{typeset(a.opening[1])}</p>
            <ul className="dash gap1">
              {a.work.map((x) => (
                <li key={x}>{typeset(x)}</li>
              ))}
            </ul>
            {a.workNote ? (
              <Note label={a.workNote.label} className="gap1">
                {a.workNote.text}
              </Note>
            ) : null}
          </div>
        </section>

        <section className="spread" aria-labelledby="s-said">
          <h2 className="side" id="s-said">
            What people usually come with
          </h2>
          <div className="body">
            <ul className={p.said} style={{ marginTop: 0 }}>
              {said.map((s) => (
                <li key={s.id}>
                  <Link prefetch={false} href={`/find/${s.id}/`} className="hang">
                    “{s.said}”
                  </Link>
                </li>
              ))}
            </ul>
            <Note label="First steps">Each sentence opens a short note: what is usually done first, the time limits, and the papers to bring.</Note>
          </div>
        </section>

        <section className="spread" aria-labelledby="s-heard">
          <h2 className="side" id="s-heard">
            Where it is heard
          </h2>
          <div className="body">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Court or forum</th>
                  <th scope="col">What it decides</th>
                </tr>
              </thead>
              <tbody>
                {a.forums.map((f) => (
                  <tr key={f.name}>
                    <th scope="row" style={{ width: '38%', paddingRight: '1.25rem' }}>
                      {typeset(f.name)}
                    </th>
                    <td>{typeset(f.what)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="spread tint" style={{ '--cover': COVERS[a.slug][0] } as CSSProperties} aria-labelledby="s-limits">
          <h2 className="side" id="s-limits">
            Time limits worth knowing
          </h2>
          <div className="body">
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
                {a.limits.map((l) => (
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
            <Note label={a.limitsNote.label}>{a.limitsNote.text}</Note>
            <p className="small muted gap">
              Stated in general terms. The limit in your matter depends on exact dates and documents, so take advice
              before relying on any of these.
            </p>
          </div>
        </section>

        <section className="spread keep" aria-labelledby="s-bring">
          <h2 className="side" id="s-bring">
            What to bring to a first meeting
          </h2>
          <div className="body">
            <ul className="dash">
              {a.bring.map((x) => (
                <li key={x}>{typeset(x)}</li>
              ))}
            </ul>
            <Note label="Copies will do">Bring photocopies or phone scans to the first meeting. Keep the originals safe at home until they are asked for.</Note>
          </div>
        </section>

        <section className="spread keep" aria-labelledby="s-fees">
          <h2 className="side" id="s-fees">
            How fees usually work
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
                {a.fees.map((f) => (
                  <tr key={f.work}>
                    <th scope="row">{typeset(f.work)}</th>
                    <td className="num">{rupeeRange(f.from, f.to)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Note label="Indicative">
              {`Ranges as at ${firm.feesAsAt}, for matters of ordinary complexity. You are given a written fee note before any work begins. Court fees, stamp duty and other expenses are extra, at cost.`}
            </Note>
            <p className={p.feeText}>{typeset(a.feeText)}</p>
          </div>
        </section>

        <section className="spread noprint" aria-label="Next steps">
          <div className="body">
            <p className="actions">
              <Link href={`/consult/?matter=${a.slug}`} className="btn">
                Request a consultation
              </Link>
              <PrintButton>Print this chapter</PrintButton>
            </p>
            <nav className={`${p.turn} gap2`} aria-label="Other practice areas">
              <p>
                <span>Previous chapter</span>
                <Link href={`/practice/${prev.slug}/`}>{prev.name}</Link>
              </p>
              <p>
                <span>Next chapter</span>
                <Link href={`/practice/${next.slug}/`}>{next.name}</Link>
              </p>
            </nav>
          </div>
        </section>
        <p className="printonly small" style={{ marginTop: '6mm' }}>
          Printed from the practice notes of {firm.name}: {lower}. General information as at {firm.feesAsAt}, not legal
          advice.
        </p>
      </article>
    </Page>
  )
}
