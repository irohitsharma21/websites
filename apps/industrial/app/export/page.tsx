import type { Metadata } from 'next'
import Link from 'next/link'
import { Close, Crate } from '@/components/Crate'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Export terms, packing and inspection',
  description: 'How Varpal Valves quotes and ships outside India: Incoterms in plain words, packing, inspection, documents and lead times.',
  alternates: { canonical: '/export/' },
}

const INCO = [
  { term: 'EXW Jalandhar', we: 'Pack the goods and make them ready at our works.', you: 'Collection, Indian export clearance, freight, insurance.', risk: 'At our gate' },
  { term: 'FCA ICD Ludhiana', we: 'Deliver to the dry port at Ludhiana, cleared for export.', you: 'Rail to the sea port, ocean freight, insurance.', risk: 'At the dry port' },
  { term: 'FOB Nhava Sheva or Mundra', we: 'Inland haulage, export clearance, port charges, loading on the vessel.', you: 'Ocean freight, insurance, import clearance.', risk: 'On board the vessel' },
  { term: 'CIF your port', we: 'Everything in FOB, plus ocean freight and marine insurance to your port.', you: 'Unloading, import duty and clearance, delivery to site.', risk: 'On board the vessel' },
]
const LEAD = [
  { what: 'Bronze valves, DN 15 to DN 50', time: '2 to 3 weeks' },
  { what: 'Cast iron and ductile iron, to DN 300', time: '3 to 5 weeks' },
  { what: 'Forged steel, Class 800', time: '4 to 6 weeks' },
  { what: 'Cast steel, Class 150 and 300, to DN 300', time: '8 to 10 weeks' },
  { what: 'Cast steel above DN 300, Class 600, trunnion ball valves', time: '12 to 16 weeks' },
]

export default function ExportPage() {
  return (
    <>
      <Crate as="h1" word="EXPORT" title="Export terms, packing and inspection" lede="What a buyer outside India usually asks before the first order, answered in plain words." eager />
    <div className={`wrap ${s.page}`}>
      <div className={s.prose}>
        <section aria-labelledby="inco">
          <div className="head">
            <h2 id="inco">Price basis</h2>
            <p>Incoterms 2020. Choose one in the RFQ form.</p>
          </div>
          <div className="sheet">
            <table className={`data ${s.inco}`}>
              <thead>
                <tr>
                  <th scope="col">Term</th>
                  <th scope="col">We arrange and pay for</th>
                  <th scope="col">You arrange and pay for</th>
                  <th scope="col">Risk passes to you</th>
                </tr>
              </thead>
              <tbody>
                {INCO.map((r) => (
                  <tr key={r.term}>
                    <th scope="row">{r.term}</th>
                    <td data-label="We pay for">{r.we}</td>
                    <td data-label="You pay for">{r.you}</td>
                    <td data-label="Risk passes">{r.risk}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="pack">
          <div className="head">
            <h2 id="pack">Packing and marking</h2>
          </div>
          <div className={s.packCols}>
            <Close />
            <div>
              <h3>How the valves travel</h3>
              <ul>
                <li>Gate and globe valves are shipped closed, ball valves open, check valve discs blocked.</li>
                <li>Flange faces and weld ends are covered with plywood or plastic caps fixed by bolts, not tape.</li>
                <li>Machined surfaces get rust-preventive grease; steel valves are painted aluminium, iron valves blue.</li>
                <li>Seaworthy plywood cases on skids, lined with polythene, with silica gel inside. Bronze valves in cartons within the case.</li>
              </ul>
            </div>
            <div>
              <h3>What is marked on them</h3>
              <ul>
                <li>Cast on the body: size, pressure rating, body material and heat number, flow arrow where it applies.</li>
                <li>On the nameplate: model, serial number, trim, and the design standard the valve is made to.</li>
                <li>On each case: your order number, case number, gross and net weight, and lifting points.</li>
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="insp">
          <div className="head">
            <h2 id="insp">Inspection and documents</h2>
          </div>
          <div className={s.cols}>
            <div>
              <h3>Three ways to inspect</h3>
              <ul>
                <li>Accept our own test certificates. Every valve is pressure tested before packing.</li>
                <li>Visit and witness the tests. We give ten days’ notice of the test date.</li>
                <li>Send an inspection agency of your choice, at your cost. We book the test bay around their visit.</li>
              </ul>
            </div>
            <div>
              <h3>Papers that travel with the goods</h3>
              <ul>
                <li>Hydrostatic test certificate listing serial numbers.</li>
                <li>Material test certificates for body, bonnet and trim, type 3.1 to EN 10204, with heat numbers.</li>
                <li>Commercial invoice, packing list, certificate of origin and bill of lading.</li>
                <li>General arrangement drawing and a one-page installation and maintenance sheet.</li>
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="lead">
          <div className="head">
            <h2 id="lead">Usual lead times</h2>
            <p>From order acknowledgement to ready for dispatch.</p>
          </div>
          <div className="sheet">
            <table className="data">
              <thead>
                <tr>
                  <th scope="col">Product group</th>
                  <th scope="col">Lead time</th>
                </tr>
              </thead>
              <tbody>
                {LEAD.map((r) => (
                  <tr key={r.what}>
                    <th scope="row">{r.what}</th>
                    <td>{r.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: 16 }}>
            Ready to ask for prices? <Link href="/products/">Build an RFQ list in the catalogue</Link>.
          </p>
        </section>
      </div>
    </div>
    </>
  )
}
