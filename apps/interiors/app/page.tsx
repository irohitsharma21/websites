import Link from 'next/link'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'
import Studio from '@/components/Studio'
import BeforeAfter from '@/components/BeforeAfter'
import Looks from '@/components/Looks'
import s from './home.module.css'

const img = images as unknown as Record<string, ImgEntry>

const services = [
  { name: 'A single room', what: 'Layout, finishes, lighting, furniture and a costed shopping list.', fee: '₹90–140', unit: 'per sq ft, design fee' },
  { name: 'The whole house', what: 'Every room drawn as one job, so floors, doors and switch plates agree.', fee: '₹70–110', unit: 'per sq ft, design fee' },
  { name: 'Design and build', what: 'We run the site too: civil, electrical, carpentry, paint, snag list.', fee: '₹1,600–2,800', unit: 'per sq ft, all in' },
]

export default function Home() {
  return (
    <main id="main">
      <Studio poster={img['room/default']} />

      <section className={s.same} aria-labelledby="h-same">
        <h2 id="h-same" className={s.giant}><span>Same room.</span> <span>Same sofa.</span></h2>
        <BeforeAfter before={img['room/before']} after={img['room/after']} />
        <p className={s.sameNote}>One camera, 24 mm, fixed. Every wall, floor and fabric is rendered under the light of its hour, so you compare like with like.</p>
      </section>

      <section className={s.looksSec} aria-labelledby="h-looks">
        <h2 id="h-looks" className={s.looksHead}>Three rooms we would happily build</h2>
        <Looks images={{ aminabad: img['rooms/dining'], qaiserbagh: img['rooms/bedroom'], gomti: img['rooms/drawing'] }} />
      </section>

      <section className={s.board} id="process" aria-labelledby="h-board">
        <h2 id="h-board" className={s.boardHead}>Ten weeks, laid out on the board</h2>
        <ol className={s.tiles}>
          <li className={`${s.tile} ${s.tPaint}`}>
            <div className={s.paint} aria-hidden="true"><i style={{ background: '#D0D5C6' }} /><i style={{ background: '#EDE8DC' }} /><i style={{ background: '#D2A98A' }} /><i style={{ background: '#34503F' }} /></div>
            <p className={s.label}><b>Week 1</b> Site visit. We measure, photograph the light twice, and ask how you live.</p>
          </li>
          <li className={`${s.tile} ${s.tOak}`}>
            <Picture img={img['mat/oak']} alt="Oak herringbone sample" sizes="(max-width: 899px) 60vw, 26vw" className={s.mat} />
            <p className={s.label}><b>Weeks 2–3</b> Your room, rendered to scale. You change it in the picture.</p>
          </li>
          <li className={`${s.tile} ${s.tStone}`}>
            <Picture img={img['mat/stone']} alt="Cream marble sample" sizes="(max-width: 899px) 50vw, 20vw" className={s.mat} />
            <p className={s.label}><b>Week 4</b> Drawings and a costed list, every item priced.</p>
          </li>
          <li className={`${s.tile} ${s.tCloth}`}>
            <div className={s.cloth} aria-hidden="true" />
            <p className={s.label}><b>Weeks 5–10</b> Site. One supervisor, an update every working evening.</p>
          </li>
          <li className={`${s.tile} ${s.tWalnut}`}>
            <Picture img={img['mat/walnut']} alt="Walnut plank sample" sizes="(max-width: 899px) 70vw, 30vw" className={s.mat} />
            <p className={s.label}><b>Handover</b> Snag list walked with you. We return after the first monsoon.</p>
          </li>
        </ol>
      </section>

      <section className={s.fees} id="studio" aria-labelledby="h-studio">
        <div className={s.feesPic}>
          <Picture img={img['rooms/seat']} alt="The window seat in the Gomti room: moss cushion, drawers under it, the garden wall outside in early sun" sizes="(max-width: 899px) 180vw, 90vw" />
        </div>
        <div className={s.feesBody}>
          <h2 id="h-studio" className={s.feesHead}>One room at a time, or the whole house.</h2>
          <ul className={s.services}>
            {services.map((v) => (
              <li key={v.name} className={s.service}>
                <p className={s.fee}>{v.fee}<span>{v.unit}</span></p>
                <h3>{v.name}</h3>
                <p>{v.what}</p>
              </li>
            ))}
          </ul>
          <p className={s.small}>Typical bands for Lucknow in 2026. Your quote comes after a site visit, in writing, line by line.</p>
        </div>
      </section>

      <section className={s.close} aria-labelledby="h-close">
        <h2 id="h-close" className={s.closeH}>Send us the room you made.</h2>
        <Link href="/enquiry/" className={s.closeBtn}>Start an enquiry <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  )
}
