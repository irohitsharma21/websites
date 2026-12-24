import type { ReactNode } from 'react'
import Link from 'next/link'
import { firm, hours } from '@/content/firm'
import { typeset } from '@/lib/typeset'
import { Still } from './Still'
import s from './chambers.module.css'

/** The door, and beside it the one place on the page where the address, the hours and the telephone are given. */
export function Chambers({ children, more }: { children?: ReactNode; more: { href: string; label: string } }) {
  return (
    <section className={`dark ${s.chambers}`} aria-labelledby="h-chambers">
      <Still id="door" sizes="(min-width: 62rem) 55vw, 100vw" className={s.door} />
      <div className={s.words}>
        <h2 className={s.head} id="h-chambers">
          {firm.locality}, first floor.
        </h2>
        <p className={s.address}>
          {firm.name}, {firm.style}
          <br />
          {firm.locality}, {firm.city} {firm.pin}
        </p>
        <table className="table">
          <caption className="sr">Chambers hours and telephone</caption>
          <tbody>
            {hours.map((r) => (
              <tr key={r.days}>
                <th scope="row">{r.days}</th>
                <td className="num">{typeset(r.time)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">
                Telephone
                <span className="sub">A demonstration number</span>
              </th>
              <td className="num">{firm.phone}</td>
            </tr>
          </tbody>
        </table>
        <div className={s.near}>
          <p>
            A short walk from Humayun’s Tomb. The nearest Metro station is Sarai Kale Khan–Nizamuddin on the Pink Line, with Hazrat Nizamuddin
            railway station beside it.
          </p>
          {children}
        </div>
        <p className="actions noprint">
          <Link href="/consult/" className="btn">
            Request a consultation
          </Link>
          <Link href={more.href}>{more.label}</Link>
        </p>
      </div>
    </section>
  )
}
