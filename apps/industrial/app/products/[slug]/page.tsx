import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ValveDrawing } from '@/components/ValveDrawing'
import { AddToList, PrintButton } from '@/components/ProductActions'
import { CompareToggle } from '@/components/Lists'
import {
  bySlug, dimLegend, dimsFor, ENDS, inch, inchRange, MATERIALS, products, ratingsOf, SERVICES, sizeRange, testPressures, TYPES,
} from '@/content/products'
import s from '../../inner.module.css'

export const dynamicParams = false
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }))
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = bySlug((await params).slug)
  if (!p) return {}
  return {
    title: `${p.model} ${p.name}, ${p.rating}`,
    description: `${p.name}, ${p.rating}, ${sizeRange(p)}. ${p.summary} Made to ${p.design}.`,
    alternates: { canonical: `/products/${p.slug}/` },
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = bySlug((await params).slug)
  if (!p) notFound()
  const legend = dimLegend(p)
  const t = testPressures(p.rating)
  const related = products.filter((x) => x.model !== p.model && (x.type === p.type || x.material === p.material)).slice(0, 4)
  const rows: [string, string][] = [
    ['Type', `${TYPES[p.type]} valve`.replace('Y-strainer valve', 'Y-strainer')],
    ['Pattern', p.pattern],
    ['Body material', `${MATERIALS[p.material]}: ${p.grade}`],
    ['Size range', `${sizeRange(p)} (${inchRange(p)})`],
    ['Pressure rating', ratingsOf(p).join(', ')],
    ['End connections', p.ends.map((e) => ENDS[e]).join('; ')],
    ['End standard', p.endStd],
    ['Design standard', `Made to ${p.design}`],
    ['Face to face', p.faceToFace],
    ['Trim', p.trim],
    ['Temperature', p.temp],
    ['Operation', p.operation],
    ['Service', p.services.map((x) => SERVICES[x]).join(', ')],
  ]
  return (
    <div className={`wrap ${s.page}`}>
      <nav className={`${s.crumbs} no-print`} aria-label="Breadcrumb">
        <Link href="/products/">Catalogue</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/products/?type=${p.type}`}>{TYPES[p.type]}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{p.model}</span>
      </nav>
      <header className={s.title}>
        <h1>
          {p.model}
          <span>
            {p.name}, {p.rating}
          </span>
        </h1>
        <p>{p.summary}</p>
        <div className={`${s.tools} no-print`}>
          <CompareToggle model={p.model} label="Add to compare" />
          <PrintButton />
        </div>
      </header>

      <div className={s.sheetGrid}>
        <div className={s.col}>
          <figure className={`sheet ${s.fig}`}>
            <div className={`${s.figDraw} plot`}>
              <ValveDrawing kind={p.drawing} ends={p.drawEnds} label={`Sectional drawing of ${p.model}, ${p.name}, with dimension letters and numbered parts`} />
            </div>
            <dl className={s.legend}>
              <div>
                <dt>L</dt>
                <dd>{legend.L}</dd>
              </div>
              <div>
                <dt>H</dt>
                <dd>{legend.H}</dd>
              </div>
              {legend.W && (
                <div>
                  <dt>W</dt>
                  <dd>{legend.W}</dd>
                </div>
              )}
            </dl>
          </figure>

          <section className="sheet" aria-labelledby="moc">
            <h2 id="moc" className={s.blockTitle}>
              Materials of construction <small>numbers match the drawing</small>
            </h2>
            <table className="data">
              <thead>
                <tr>
                  <th scope="col" className={s.partNo}>
                    No.
                  </th>
                  <th scope="col">Part</th>
                  <th scope="col">Material</th>
                </tr>
              </thead>
              <tbody>
                {p.parts.map((x, i) => (
                  <tr key={x.part}>
                    <td>
                      <span className={s.bal}>{i + 1}</span>
                    </td>
                    <th scope="row">{x.part}</th>
                    <td>{x.material}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <div className={s.col}>
          <section className={`sheet no-print`} aria-labelledby="add">
            <h2 id="add" className={s.blockTitle}>
              Add to your RFQ list
            </h2>
            <AddToList model={p.model} sizes={p.sizes} ends={p.ends} />
          </section>

          <section className="sheet" aria-labelledby="spec">
            <h2 id="spec" className={s.blockTitle}>
              Specification
            </h2>
            <table className={`data ${s.kv}`}>
              <tbody>
                {rows.map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="sheet" aria-labelledby="ptest">
            <h2 id="ptest" className={s.blockTitle}>
              Pressure tests <small>{p.rating}, water at ambient temperature</small>
            </h2>
            <table className={`data ${s.kv}`}>
              <tbody>
                <tr>
                  <th scope="row">Working pressure</th>
                  <td>{t.cwp} bar at 38 °C</td>
                </tr>
                <tr>
                  <th scope="row">Shell test</th>
                  <td>{t.shell} bar</td>
                </tr>
                {p.type !== 'strainer' && (
                  <tr>
                    <th scope="row">Seat test</th>
                    <td>{t.seat} bar</td>
                  </tr>
                )}
                <tr>
                  <th scope="row">Procedure</th>
                  <td>{p.test}</td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>
      </div>

      <section className={`sheet ${s.related}`} aria-labelledby="dims" style={{ marginTop: 20 }}>
        <h2 id="dims" className={s.blockTitle}>
          Dimensions and weights <small>mm and kg, {p.ends[0] === 'flanged' ? 'flanged ends' : ENDS[p.ends[0]].toLowerCase()}</small>
        </h2>
        <div className="scroll" tabIndex={0} role="region" aria-label="Dimensions table">
          <table className={`data ${s.dimTable}`}>
            <thead>
              <tr>
                <th scope="col">DN</th>
                <th scope="col">Inch</th>
                <th scope="col" className="num">
                  L
                </th>
                <th scope="col" className="num">
                  H
                </th>
                {p.w && (
                  <th scope="col" className="num">
                    W
                  </th>
                )}
                <th scope="col" className="num">
                  Weight, kg
                </th>
              </tr>
            </thead>
            <tbody>
              {p.sizes.map((dn) => {
                const d = dimsFor(p, dn)
                return (
                  <tr key={dn}>
                    <th scope="row">{dn}</th>
                    <td>{inch(dn)}</td>
                    <td className="num">{d.l}</td>
                    <td className="num">{d.h}</td>
                    {p.w && <td className="num">{d.w}</td>}
                    <td className="num">{d.kg}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className={s.note}>
          For guidance only. A certified general arrangement drawing is issued with the order acknowledgement. This is a
          concept website: the figures are illustrative.
        </p>
      </section>

      <section className={`${s.related} no-print`} aria-labelledby="rel">
        <div className="head">
          <h2 id="rel">Related series</h2>
        </div>
        <ul className={s.relList}>
          {related.map((r) => (
            <li key={r.model} className="sheet">
              <Link href={`/products/${r.slug}/`}>
                <ValveDrawing kind={r.drawing} ends={r.drawEnds} variant="thumb" />
                <span>
                  <b className="model">{r.model}</b>
                  <span>
                    {r.name}, {r.rating}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
