import type { Metadata } from 'next'
import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { PrintButton } from '@/components/PrintButton'
import { SPICE_WORD, courses, drinks, tasting } from '@/content/menu'
import { brand } from '@/content/site'
import s from './page.module.css'

export const metadata: Metadata = {
  title: 'The menu on one page',
  description: 'The full Saleeqa menu with prices, on one page that prints cleanly: kebabs, curries, dal, breads, rice, sweets and drinks.',
  alternates: { canonical: '/menu/' },
}

export default function MenuPage() {
  return (
    <div className={s.page}>
      <header className={s.head}>
        <div>
          <h1>The menu</h1>
          <p>{brand.name}, {brand.address}. Winter 2026.</p>
        </div>
        <div className={s.acts}>
          <PrintButton className="btn" />
          <Link href="/#menu" className="btn btn-line">See each dish on the table</Link>
        </div>
      </header>
      <p className={s.key}>
        <span><i className={s.v} /> vegetarian</span>
        <span><i className={s.nv} /> non-vegetarian</span>
        <span>J = Jain, (J) = Jain on request</span>
        <span>Heat is given as mild, medium or hot</span>
      </p>
      <div className={s.cols}>
        {courses.map((c) => (
          <section key={c.id} className={s.course}>
            <h2>{c.title} <span lang="hi">{c.hindi}</span></h2>
            <ul>
              {c.dishes.map((d) => (
                <li key={d.id}>
                  <p className={s.line}>
                    <i className={d.veg ? s.v : s.nv} aria-label={d.veg ? 'Vegetarian' : 'Non-vegetarian'} role="img" />
                    <strong>{d.name}</strong>
                    {d.jain && <em>{d.jain === true ? 'J' : '(J)'}</em>}
                    <span className={s.dots} aria-hidden="true" />
                    <span className="tnum">{formatINR(d.price)}</span>
                  </p>
                  <p className={s.desc}>{d.desc}</p>
                  <p className={s.meta}>{SPICE_WORD[d.spice]}{d.allergens.length ? ` · contains ${d.allergens.join(', ')}` : ''}{d.note ? ` · ${d.note}` : ''}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className={s.course}>
          <h2>To drink <span lang="hi">पीने को</span></h2>
          <ul>
            {drinks.map((d) => (
              <li key={d.name}>
                <p className={s.line}>
                  <i className={s.v} aria-label="Vegetarian" role="img" />
                  <strong>{d.name}</strong>
                  <span className={s.dots} aria-hidden="true" />
                  <span className="tnum">{formatINR(d.price)}</span>
                </p>
                <p className={s.desc}>{d.desc}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className={`${s.course} ${s.box}`}>
          <h2>{tasting.name}</h2>
          <p className={s.desc}>{tasting.line}</p>
          <p className={s.line}><strong>Per person</strong><span className={s.dots} aria-hidden="true" /><span className="tnum">{formatINR(tasting.price)}</span></p>
          <p className={s.line}><strong>Vegetarian</strong><span className={s.dots} aria-hidden="true" /><span className="tnum">{formatINR(tasting.vegPrice)}</span></p>
          <p className={s.meta}>Whole table only. Last order {tasting.lastOrder}.</p>
        </section>
      </div>
      <p className={s.foot}>Prices are in rupees. 5% GST is added to the bill; there is no service charge. One kitchen handles dairy, nuts, gluten, fish and mustard, so please tell us about any allergy. {brand.name} is a concept website: the restaurant is fictional.</p>
    </div>
  )
}
