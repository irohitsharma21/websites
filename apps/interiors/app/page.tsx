import Link from 'next/link'
import type { ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'
import Studio from '@/components/Studio'
import Presets from '@/components/Presets'
import s from './home.module.css'

const img = images as unknown as Record<string, ImgEntry>

const services = [
  { name: 'A single room', what: 'Drawing room, bedroom, kitchen or study. Layout, finishes, lighting, furniture and a costed shopping list.', fee: '₹90–140 per sq ft', feeNote: 'design fee' },
  { name: 'The whole house', what: 'Every room drawn as one job, so floors, doors and switch plates agree with each other.', fee: '₹70–110 per sq ft', feeNote: 'design fee' },
  { name: 'Design and build', what: 'We also run the site: civil, electrical, carpentry, paint, and the snag list at the end.', fee: '₹1,600–2,800 per sq ft', feeNote: 'all in, by finish' },
]

const steps = [
  { when: 'Week 1', name: 'Site visit', what: 'We measure the room ourselves, photograph its light in the morning and the evening, and ask how you actually use it.' },
  { when: 'Weeks 2–3', name: 'Your room, rendered', what: 'Your room built to scale, in two or three directions like the one above. You change things in the picture, not on site.' },
  { when: 'Week 4', name: 'Drawings and a costed list', what: 'Electrical, carpentry and finish drawings, with every item priced and a named vendor against it.' },
  { when: 'Weeks 5–10', name: 'Site', what: 'One supervisor, a WhatsApp update every working evening, and payments tied to stages you can see.' },
  { when: 'Handover', name: 'Snag list, then keys', what: 'We walk the snag list with you, and come back after the first monsoon to check the wood and the paint.' },
]

export default function Home() {
  return (
    <main id="main">
      <Studio poster={img['room/default']} />

      <section className={s.section} aria-labelledby="h-presets">
        <div className={s.head}>
          <h2 id="h-presets" className={s.h2}>Or start from one of ours</h2>
          <p className={s.sub}>Three rooms we would happily build, named after the parts of Lucknow they remind us of.</p>
        </div>
        <Presets images={{ aminabad: img['room/aminabad'], qaiserbagh: img['room/qaiserbagh'], gomti: img['room/gomti'] }} />
      </section>

      <section className={`${s.section} ${s.method}`} aria-labelledby="h-method">
        <h2 id="h-method" className={s.h2}>Nothing here is a filter over a photograph.</h2>
        <div className={s.methodBody}>
          <p>The room was built to scale and lit three times: at eight in the morning, at one in the afternoon and at eight at night. Every wall finish, floor and fabric was then rendered under that light with its own shadows, and your choices put those layers together.</p>
          <p>For a client we build their room the same way, to their measurements, before anything is ordered. It is cheaper to change your mind here than after the tiles arrive.</p>
        </div>
        <dl className={s.facts}>
          <div><dt>Camera</dt><dd>One, fixed, 24 mm at 4 ft</dd></div>
          <div><dt>Hours</dt><dd>8 am, 1 pm, 8 pm</dd></div>
          <div><dt>Rendered layers</dt><dd>12, plus 3 floors</dd></div>
          <div><dt>Rooms you can make</dt><dd>144</dd></div>
        </dl>
      </section>

      <section className={s.section} id="studio" aria-labelledby="h-studio">
        <div className={s.head}>
          <h2 id="h-studio" className={s.h2}>One room at a time, or the whole house.</h2>
          <p className={s.sub}>A small studio in Gomti Nagar. We take on a few homes at a time so the person who drew your room is the person on your site.</p>
        </div>
        <ul className={s.services}>
          {services.map((v) => (
            <li key={v.name} className={s.service}>
              <h3>{v.name}</h3>
              <p>{v.what}</p>
              <p className={s.fee}><span>{v.fee}</span> {v.feeNote}</p>
            </li>
          ))}
        </ul>
        <p className={s.small}>Typical bands for Lucknow in 2026. Your quote comes after a site visit, in writing, line by line.</p>
      </section>

      <section className={s.section} id="process" aria-labelledby="h-process">
        <div className={s.head}>
          <h2 id="h-process" className={s.h2}>How a room gets done</h2>
          <p className={s.sub}>About ten weeks for one room. A whole house takes four to six months.</p>
        </div>
        <ol className={s.steps}>
          {steps.map((st) => (
            <li key={st.name} className={s.step}>
              <p className={s.when}>{st.when}</p>
              <div>
                <h3>{st.name}</h3>
                <p>{st.what}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${s.section} ${s.close}`} aria-labelledby="h-close">
        <h2 id="h-close" className={s.closeH}>Send us the room you made.</h2>
        <p className={s.sub}>Tell us the city, the size and roughly when. We reply with a time for a site visit.</p>
        <Link href="/enquiry/" className={s.closeBtn}>Start an enquiry <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  )
}
