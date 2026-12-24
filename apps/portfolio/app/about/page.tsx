import type { Metadata } from 'next'
import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import Banner from '../../components/Banner'
import Strip from '../../components/Strip'
import { commissions, person } from '../../content/site'
import p from '../page.module.css'

export const metadata: Metadata = {
  title: 'About and rates',
  description: 'How Ira Dhanoa works, what she takes on and what it costs. A concept portfolio: Ira is an invented photographer.',
}

export default function About() {
  return (
    <>
    <Banner id="offseason-03" word="How she works" size={11.4} tone="light" />
    <div className={p.page}>
      <p className={p.title}>She edits on paper, a day after the shoot, with a white pencil.</p>
      <div className={p.cols}>
        <div className={p.prose}>
          <p className={p.lead}>
            Ira Dhanoa lives in Landour, a thousand feet above Mussoorie, and works mostly on foot and mostly where the season has just ended.
          </p>
          <p>
            She learnt on a borrowed film camera, spent six years assisting on documentaries in Delhi, and came back to the hills in 2019. The habit of the
            contact sheet stayed: every job is printed small on one page, marked up by hand, and left overnight before anything is chosen.
          </p>
          <p>
            There is no portrait of her on this site. She would rather you looked at the pictures, and she does not exist: see the note at the end of this page.
          </p>
        </div>
        <ul className={p.how} aria-label="How she works">
          <li>
            <strong>One camera, two lenses, the light that is there.</strong> No flash at a wedding unless the family asks for it.
          </li>
          <li>
            <strong>A contact sheet within four days.</strong> You see everything, and choose with her rather than after her.
          </li>
          <li>
            <strong>Finished pictures in three weeks.</strong> Graded by hand, delivered as full-resolution files with twelve small prints.
          </li>
          <li>
            <strong>Captions on the day.</strong> Names, places and spellings are checked with the people in the picture before she leaves.
          </li>
        </ul>
      </div>

      <Strip ids={['offseason-05', 'hands-01', 'before-06', 'table-03']} label="Four frames from the sheet" />

      <section className={p.section} aria-labelledby="rates-h">
        <h2 id="rates-h" className={p.h2}>
          Rates for 2027
        </h2>
        <div className={p.tableWrap}>
          <table className={p.table}>
            <thead>
              <tr>
                <th scope="col">Work</th>
                <th scope="col">What it covers</th>
                <th scope="col" className={p.num}>
                  Fee
                </th>
              </tr>
            </thead>
            <tbody>
              {commissions.map((c) => (
                <tr key={c.name}>
                  <th scope="row">{c.name}</th>
                  <td>
                    {c.what} <span className={p.extra}>{c.extra}.</span>
                  </td>
                  <td className={p.num}>
                    <strong>{formatINR(c.price)}</strong>{' '}
                    <br />
                    {c.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={p.small}>
          Fees are before GST. Travel and stay outside Uttarakhand are charged at cost. Half is paid to hold a date; the rest on delivery.
        </p>
        <Link href="/enquire/" className="btn">
          Ask about a date
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12h15M13 5l7 7-7 7" />
          </svg>
        </Link>
      </section>

      <section className={p.note} aria-labelledby="note-h">
        <h2 id="note-h">A plain note about this site</h2>
        <p>
          {person.name} is an invented photographer, and this is a concept website by Rohit Sharma. None of the pictures were taken by her. Each one is a
          licensed stock photograph, credited to its real photographer in the full-screen view and on the <Link href="/credits/">credits page</Link>. The
          rates, the address and the phone number are fictional, and the enquiry form sends nothing.
        </p>
      </section>
    </div>
    </>
  )
}
