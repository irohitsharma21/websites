import Link from 'next/link'
import { ValveDrawing } from '@/components/ValveDrawing'
import { Stage, type StagePart } from '@/components/Stage'
import { Crate } from '@/components/Crate'
import { TestGauge } from '@/components/TestGauge'
import { Arrow, HomeFinder } from '@/components/HomeFinder'
import { MATERIALS, products, sizeRange, TYPES, type MaterialKey, type TypeKey } from '@/content/products'
import s from './home.module.css'

const STANDARDS: { code: string; verb: 'Made to' | 'Tested to'; covers: string; models: string[] }[] = [
  { code: 'IS 778', verb: 'Made to', covers: 'Copper alloy gate, globe and check valves for water works', models: ['VG-PN16-BZ', 'VL-PN25-BZ', 'VC-PN16-BZ'] },
  { code: 'BS 5154', verb: 'Made to', covers: 'Copper alloy globe, check and gate valves', models: ['VL-PN25-BZ'] },
  { code: 'IS 14846', verb: 'Made to', covers: 'Sluice valves for water works', models: ['VG-PN16-CI'] },
  { code: 'BS EN 1171', verb: 'Made to', covers: 'Cast iron gate valves', models: ['VG-PN16-CI', 'VG-PN16-DI'] },
  { code: 'API 600', verb: 'Made to', covers: 'Steel gate valves, flanged and butt-welding ends, bolted bonnet', models: ['VG-150-CS', 'VG-300-CS', 'VG-600-CS'] },
  { code: 'API 602', verb: 'Made to', covers: 'Compact forged steel gate, globe and check valves', models: ['VG-800-FS', 'VL-800-FS', 'VC-800-FS'] },
  { code: 'API 6D', verb: 'Made to', covers: 'Pipeline ball valves', models: ['VQT-300-CS'] },
  { code: 'API 609', verb: 'Made to', covers: 'Butterfly valves, wafer and lug type', models: ['VB-PN16-DI'] },
  { code: 'API 594', verb: 'Made to', covers: 'Check valves, flanged and butt-welding ends', models: ['VS-150-CS', 'VS-300-CS'] },
  { code: 'API 598', verb: 'Tested to', covers: 'Shell, back seat and seat pressure tests on every steel valve', models: ['VG-150-CS', 'VL-150-CS', 'VS-150-CS', 'VQ-150-CS', 'VG-800-FS'] },
]

export default function Home() {
  const types = Object.keys(TYPES) as TypeKey[]
  const mats = Object.keys(MATERIALS) as MaterialKey[]
  const hero = products.find((p) => p.model === 'VG-150-CS')!
  const keys = ['body', 'bonnet', 'wedge', 'stem', 'seat', 'packing', 'bush', 'wheel'] as const
  const sides = ['l', 'l', 'l', 'r', 'r', 'r', 'l', 'r'] as const
  const stageParts: StagePart[] = hero.parts.map((x, i) => ({ key: keys[i], no: i + 1, name: x.part, material: x.material.replace('Cast steel ASTM', 'ASTM').replace('Stainless steel ASTM', 'Stainless ASTM'), side: sides[i] }))
  return (
    <>
      <Stage
        parts={stageParts}
        model={hero.model}
        slug={hero.slug}
      />

      <section className={`wrap ${s.hero}`}>
        <div className={s.lead}>
          <h2 className={s.h1}>
            {products.length} series. <span>Three questions find yours.</span>
          </h2>
          <HomeFinder />
          <p className={s.alt}>
            Know the model already? <Link href="/products/">Open the full catalogue</Link> or{' '}
            <Link href="/quote/">go to your RFQ list</Link>.
          </p>
        </div>
        <figure className={`sheet ${s.plate}`}>
          <div className={s.plateDraw}>
            <ValveDrawing kind={hero.drawing} ends={hero.drawEnds} label="Half-section drawing of the VG-150-CS cast steel gate valve with dimension letters L, H and W and numbered parts" />
          </div>
          <figcaption className={s.block}>
            <span className="model">{hero.model}</span>
            <span>The same valve, cut open. Class 150, {sizeRange(hero)}</span>
            <Link href={`/products/${hero.slug}/`}>
              Datasheet <Arrow />
            </Link>
          </figcaption>
        </figure>
      </section>

      <section className={`wrap ${s.section}`} aria-labelledby="range">
        <div className="head">
          <h2 id="range">The range at a glance</h2>
          <p>
            {products.length} series. Each cell opens the catalogue filtered to that type and body material.
          </p>
        </div>
        <div className="sheet">
          <table className={`data ${s.matrix}`}>
            <thead>
              <tr>
                <th scope="col">Type</th>
                {mats.map((m) => (
                  <th key={m} scope="col">
                    {MATERIALS[m]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {types.map((t) => (
                <tr key={t}>
                  <th scope="row">
                    <span className={s.thumb}>
                      <ValveDrawing kind={products.find((p) => p.type === t)!.drawing} ends={products.find((p) => p.type === t)!.drawEnds} variant="thumb" />
                    </span>
                    <Link href={`/products/?type=${t}`}>{TYPES[t]}</Link>
                  </th>
                  {mats.map((m) => {
                    const list = products.filter((p) => p.type === t && p.material === m)
                    return (
                      <td key={m} data-label={MATERIALS[m]} data-empty={list.length === 0}>
                        {list.length === 0 ? (
                          <span className={s.none} aria-label="Not made">
                            –
                          </span>
                        ) : (
                          <Link href={`/products/?type=${t}&body=${m}`} className={s.cell}>
                            <b>
                              DN {Math.min(...list.map((p) => p.sizes[0]))}–{Math.max(...list.map((p) => p.sizes[p.sizes.length - 1]))}
                            </b>
                            <span>{[...new Set(list.map((p) => p.rating))].join(', ')}</span>
                          </Link>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`wrap ${s.section}`} aria-labelledby="test">
        <div className="head">
          <h2 id="test">Every valve meets the gauge before it meets a crate</h2>
          <p>Pick a rating. The needle shows the shell test.</p>
        </div>
        <TestGauge />
      </section>

      <section className={`wrap ${s.section}`} aria-labelledby="std">
        <div className="head">
          <h2 id="std">Standards we work to</h2>
          <p>“Made to” and “tested to”, on purpose: no certification marks on this site.</p>
        </div>
        <div className="sheet scroll" tabIndex={0} role="region" aria-label="Standards table">
          <table className={`data ${s.std}`}>
            <thead>
              <tr>
                <th scope="col">Standard</th>
                <th scope="col">What it covers</th>
                <th scope="col">Series</th>
              </tr>
            </thead>
            <tbody>
              {STANDARDS.map((x) => (
                <tr key={x.code}>
                  <th scope="row">
                    <span className={s.verb}>{x.verb}</span> <span className="model">{x.code}</span>
                  </th>
                  <td>{x.covers}</td>
                  <td className={s.models}>
                    {x.models.map((m) => (
                      <Link key={m} href={`/products/${m.toLowerCase()}/`} className="model">
                        {m}
                      </Link>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={s.section} aria-labelledby="exp">
        <Crate as="h2" id="exp" word="CRATED" title="Buying from outside India" lede="Every valve leaves Jalandhar in a plywood case on skids, flanges capped, with its test certificates.">
          <Link href="/export/" className="btn btn-primary">
            Export terms in full <Arrow />
          </Link>
        </Crate>
        <div className="wrap">
        <div className={s.three}>
          <div>
            <h3>Price basis</h3>
            <p>We quote EXW Jalandhar, FCA Ludhiana dry port, FOB Nhava Sheva or Mundra, or CIF your port. Say which in the RFQ.</p>
          </div>
          <div>
            <h3>Packing</h3>
            <p>Seaworthy plywood cases on skids, flange faces capped, machined surfaces greased, bronze valves in cartons inside the case.</p>
          </div>
          <div>
            <h3>Inspection</h3>
            <p>Witness the pressure tests yourself, send an inspection agency of your choice, or accept our test certificates.</p>
          </div>
        </div>
        <div className={`sheet ${s.cta}`}>
          <p>
            <b>Send one list, get one quote.</b> Add series from the catalogue with size, ends and quantity, then send
            the list with your company details.
          </p>
          <Link href="/products/" className="btn btn-primary">
            Start a list in the catalogue <Arrow />
          </Link>
        </div>
        </div>
      </section>
    </>
  )
}
