import type { Metadata } from 'next'
import Link from 'next/link'
import { Finder } from '@/components/Finder'
import { Note } from '@/components/Note'
import { Page } from '@/components/Page'
import { Still } from '@/components/Still'
import { practices } from '@/content/practices'
import { situations } from '@/content/situations'
import f from './find.module.css'

export const metadata: Metadata = {
  title: 'Find where your matter belongs',
  description:
    'Describe what has happened in your own words, or choose the nearest sentence. The finder names the practice area, the usual first steps, time limits worth knowing and the papers to bring. General information, not legal advice.',
  alternates: { canonical: '/find/' },
}

export default function FindPage() {
  const entries = situations.map((s) => ({
    id: s.id,
    said: s.said,
    practice: practices.find((p) => p.slug === s.practice)!.name,
    forum: s.forum,
    need: s.need,
    w: s.w,
  }))
  const areas = Object.fromEntries(practices.map((p) => [p.slug, p.name]))
  return (
    <Page current="find">
      <section className={`spread dark burg masthead withPic ${f.top}`}>
        <p className={`side ${f.crumb}`}>Practice finder</p>
        <div className="body">
          <h1 className="title wide">What has happened?</h1>
          <p className={`lead ${f.lead}`}>
            Say it in your own words, or choose the nearest sentence below. You will get the practice area, the usual
            first steps, the time limits worth knowing, and the papers to bring.
          </p>
          <Note label="General information" className={f.leadNote}>
            This is what a clerk would tell you at the door. It is not legal advice, and it does not replace advice on
            your own dates and documents.
          </Note>
        </div>
        <Still id="bell" sizes="(min-width: 62rem) 46rem, 100vw" className="mastPic" priority />
        <div className={f.finder}>
          <Finder entries={entries} areas={areas} big />
        </div>
      </section>

      {practices.map((p) => {
        const list = situations.filter((s) => s.practice === p.slug)
        return (
          <section className={`spread ${f.group}`} key={p.slug} aria-labelledby={`g-${p.slug}`}>
            <h2 className={`side ${f.groupHead}`} id={`g-${p.slug}`}>
              <Still id={p.slug} sizes="(min-width: 76rem) 15rem, 9rem" className={f.groupPic} />
              {p.name}
            </h2>
            <div className="body">
              <ul className={f.said}>
                {list.map((s) => (
                  <li key={s.id}>
                    <Link prefetch={false} href={`/find/${s.id}/`} className="hang">
                      “{s.said}”
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )
      })}
    </Page>
  )
}
