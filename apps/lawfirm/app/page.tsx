import type { CSSProperties } from 'react'
import Link from 'next/link'
import { Chambers } from '@/components/Chambers'
import { Desk } from '@/components/Desk'
import { Files, type FileItem } from '@/components/Files'
import { Finder } from '@/components/Finder'
import { Page } from '@/components/Page'
import { Proceeds, type DeskStop } from '@/components/Proceeds'
import { COVERS } from '@/content/covers'
import { firm } from '@/content/firm'
import { practices } from '@/content/practices'
import { situationById } from '@/content/situations'
import { areaNames, finderEntries } from '@/lib/finderData'
import { rupees } from '@/lib/typeset'
import h from './home.module.css'

const STOPS: DeskStop[] = [
  { desk: 'The clerk’s desk', word: 'Check', line: 'Before anyone hears your side, the other party’s name is checked against the firm’s clients.', stamp: 'No conflict' },
  { desk: 'A partner’s desk', word: 'Meet', line: `One meeting, ${rupees(firm.consultFee)} for up to ${firm.consultMinutes} minutes. You leave knowing where you stand and what each option costs.`, stamp: 'Advised' },
  { desk: 'The drafting desk', word: 'Agree', line: 'A fee note in writing before any work. Nothing is filed or sent until you have approved the draft.', stamp: 'Fee note signed' },
  { desk: 'The court desk', word: 'Appear', line: 'The same evening you are told what happened, the next date, and what we need from you.', stamp: 'Filed' },
]

/** the four sentences lying in the eighth file */
const ASK = ['legal-notice-received', 'tenant-not-paying', 'cheque-bounced', 'died-without-will']

function Sorts({ text, from }: { text: string; from: number }) {
  return (
    <>
      {[...text].map((ch, i) =>
        ch === ' ' ? (
          ' '
        ) : (
          <span key={i} className={h.sort} style={{ '--i': from + i } as CSSProperties}>
            {ch}
          </span>
        ),
      )}
    </>
  )
}

export default function Home() {
  const files: FileItem[] = practices.map((p) => ({ slug: p.slug, name: p.name, summary: p.summary, heardAt: p.heardAt, cover: COVERS[p.slug][0], stamp: COVERS[p.slug][1], tilt: COVERS[p.slug][2] }))
  files.push({
    slug: 'not-sure',
    name: 'Not sure which file is yours?',
    summary: '',
    heardAt: '',
    cover: '#ddd2bd',
    stamp: '?',
    tilt: 1.1,
    links: ASK.map((id) => ({ href: `/find/${id}/`, said: situationById(id)!.said })),
  })
  return (
    <Page poster bare>
      <section className={h.poster} aria-labelledby="poster-h">
        <div className={h.light} aria-hidden="true" />
        <p className={h.name} aria-hidden="true">
          <span className={h.nameA}>
            <Sorts text="Raizada" from={0} />
          </span>{' '}
          <span className={h.nameB}>
            <Sorts text="Kidwai" from={7} />
          </span>
          <span className={h.nameC}>
            <Sorts text="& Bhalla" from={13} />
          </span>
        </p>
        <div className={h.stageWrap}>
          <Desk />
        </div>
        <div className={h.copy}>
          <h1 className={h.headline} id="poster-h">
            <span className="sr">Raizada Kidwai &amp; Bhalla, Advocates &amp; Solicitors. </span>Most legal trouble is ordinary.
          </h1>
          <p className={h.sub}>
            A cheque that bounced. A tenant who will not leave. A will that was never made.
            <span className={h.subMore}> We are advocates in Nizamuddin East, and we explain each step before we take it.</span>
          </p>
          <p className={h.cta}>
            <a className={h.go} href="#finder">
              Tell us what has happened
            </a>
            <Link href="/consult/" className={h.also}>
              Request a consultation
            </Link>
          </p>
        </div>
      </section>

      <section className={`dark burg ${h.stage}`} id="finder" aria-labelledby="h-find">
        <h2 className={h.stageH} id="h-find">
          What has happened?
        </h2>
        <Finder entries={finderEntries()} areas={areaNames()} big />
        <p className={h.stageNote}>
          You get the practice area, the usual first steps, the time limits worth knowing and the papers to bring. General information from a
          clerk’s desk, not legal advice. <Link href="/find/">See all the situations</Link>
        </p>
      </section>

      <section className={`dark night ${h.table}`} aria-labelledby="h-practice">
        <h2 className={h.tableH} id="h-practice">
          Seven kinds of file come through this door.
        </h2>
        <p className={h.tableSub}>Open one.</p>
        <Files items={files} />
      </section>

      <section className={`dark ${h.proceeds}`} aria-labelledby="h-how">
        <h2 className={h.proceedsH} id="h-how">
          One file, four desks.
        </h2>
        <Proceeds stops={STOPS} />
      </section>

      <Chambers more={{ href: '/firm/', label: 'The firm, its people and its fees' }} />
    </Page>
  )
}
