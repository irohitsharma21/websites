import type { CSSProperties } from 'react'
import Link from 'next/link'
import { Desk } from '@/components/Desk'
import { Files, type FileItem } from '@/components/Files'
import { Finder } from '@/components/Finder'
import { Note } from '@/components/Note'
import { Page } from '@/components/Page'
import { Proceeds, type DeskStop } from '@/components/Proceeds'
import { COVERS } from '@/content/covers'
import { firm, hours } from '@/content/firm'
import { practices } from '@/content/practices'
import { areaNames, finderEntries } from '@/lib/finderData'
import { rupees, typeset } from '@/lib/typeset'
import h from './home.module.css'

const STOPS: DeskStop[] = [
  { desk: 'The clerk’s desk', word: 'Check', line: 'Before anyone hears your side, the other party’s name is checked against the firm’s clients.', stamp: 'No conflict' },
  { desk: 'A partner’s desk', word: 'Meet', line: `One meeting, ${rupees(firm.consultFee)} for up to ${firm.consultMinutes} minutes. You leave knowing where you stand and what each option costs.`, stamp: 'Advised' },
  { desk: 'The drafting desk', word: 'Agree', line: 'A fee note in writing before any work. Nothing is filed or sent until you have approved the draft.', stamp: 'Fee note signed' },
  { desk: 'The court desk', word: 'Appear', line: 'The same evening you are told what happened, the next date, and what we need from you.', stamp: 'Filed' },
]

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
  return (
    <Page poster>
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

      <section className={`spread ${h.chambersSec}`} aria-labelledby="h-chambers">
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
            A short walk from Humayun’s Tomb. The nearest Metro station is Sarai Kale Khan–Nizamuddin on the Pink Line. The telephone number is a
            demonstration number.
          </Note>
          <p className="actions gap1">
            <Link href="/consult/" className="btn">
              Request a consultation
            </Link>
            <Link href="/firm/">The firm, its people and its fees</Link>
          </p>
        </div>
      </section>
    </Page>
  )
}
