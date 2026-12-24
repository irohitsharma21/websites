import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { SLUG } from '@/site'
import { Mark } from './Header'
import s from './Chrome.module.css'

export function Footer() {
  const c = conceptLink(SLUG)
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.footGrid}`}>
        <div className={s.footBrand}>
          <p className={s.footName}>
            <Mark size={24} /> Varpal Valves
          </p>
          <p>Manufacturer and exporter of industrial valves.</p>
          <p>Focal Point Industrial Area, Jalandhar, Punjab 144004</p>
        </div>
        <dl className={s.footFacts}>
          <div>
            <dt>Sales desk</dt>
            <dd>+91 181 555 0120</dd>
          </div>
          <div>
            <dt>Works hours</dt>
            <dd>Mon–Sat, 9:00 am – 6:00 pm IST</dd>
          </div>
          <div>
            <dt>Enquiries</dt>
            <dd>
              <Link href="/quote/">Use the RFQ list</Link>
            </dd>
          </div>
        </dl>
        <ul className={`${s.footNav} no-print`}>
          <li>
            <Link href="/products/">Product catalogue</Link>
          </li>
          <li>
            <Link href="/compare/">Compare series</Link>
          </li>
          <li>
            <Link href="/export/">Export terms, packing, inspection</Link>
          </li>
          <li>
            <Link href="/quote/">Quote request list</Link>
          </li>
        </ul>
      </div>
      <div className={`wrap ${s.concept}`}>
        <p>{c.disclosure} Dimensions and data are illustrative.</p>
        <a href={c.href} title={c.title} target="_blank" rel="noopener">
          {c.label}
        </a>
      </div>
    </footer>
  )
}
