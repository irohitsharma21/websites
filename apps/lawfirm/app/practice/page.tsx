import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Note } from '@/components/Note'
import { Page } from '@/components/Page'
import { Still } from '@/components/Still'
import { COVERS } from '@/content/covers'
import { practices } from '@/content/practices'
import { situations } from '@/content/situations'
import { typeset } from '@/lib/typeset'
import p from './practice.module.css'

export const metadata: Metadata = {
  title: 'Practice areas',
  description:
    'The seven kinds of work the firm does, in plain words: what each covers, where it is heard, and the situations clients usually bring.',
  alternates: { canonical: '/practice/' },
}

export default function PracticeIndex() {
  return (
    <Page current="practice" flush>
      <header className="spread dark masthead">
        <div className="body" style={{ gridColumn: undefined }}>
          <h1 className="title wide">Practice areas</h1>
          <p className={`lead ${p.lead}`}>
            Seven kinds of work, each described the way we would explain it across the desk: what it covers, where it is
            heard, what it usually costs, and what to bring.
          </p>
          <Note label="For information" className={p.leadNote}>
            These pages state the law in general terms, as at December 2026. They are not advice on your own facts.
          </Note>
        </div>
        <Still id="seven" sizes="(min-width: 80rem) 78rem, 100vw" className={`${p.seven} all`} priority />
      </header>

      {practices.map((a) => {
        const said = situations.filter((s) => s.practice === a.slug)
        return (
          <section className={p.area} key={a.slug} style={{ '--cover': COVERS[a.slug][0] } as CSSProperties} aria-labelledby={`a-${a.slug}`}>
            <div className={p.areaPic}>
              <Still id={a.slug} sizes="(min-width: 62rem) 42rem, 24rem" />
            </div>
            <div className={p.areaText}>
              <h2 id={`a-${a.slug}`}>
                <Link href={`/practice/${a.slug}/`} className={p.areaLink}>
                  {a.name}
                </Link>
              </h2>
              <p>{typeset(a.opening[0])}</p>
              <Note label="Heard at">{a.heardAt}</Note>
              <ul className={p.said}>
                {said.map((s) => (
                  <li key={s.id}>
                    <Link prefetch={false} href={`/find/${s.id}/`} className="hang">
                      “{s.said}”
                    </Link>
                  </li>
                ))}
              </ul>
              <p className={`${p.areaGo} noprint`}>
                <Link href={`/practice/${a.slug}/`} className="btn">
                  Read this chapter<span className="sr"> on {a.name.charAt(0).toLowerCase() + a.name.slice(1)}</span>
                </Link>
              </p>
            </div>
          </section>
        )
      })}
    </Page>
  )
}
