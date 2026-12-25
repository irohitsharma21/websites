import Link from 'next/link'
import { Picture } from '@rohit/kit/picture'
import Arrow from '@/components/Arrow'
import Bells from '@/components/Bells'
import FloorClock from '@/components/FloorClock'
import Hang from '@/components/Hang'
import Land from '@/components/Land'
import LoadStage from '@/components/LoadStage'
import Marquee from '@/components/Marquee'
import Scrub from '@/components/Scrub'
import Today from '@/components/Today'
import { coaches, gym, kit, rules, terms } from '@/content/gym'
import images from '@/content/images.json'
import s from './page.module.css'

export default function Home() {
  return (
    <>
      <LoadStage
        intro={
          <>
            <h1 className={s.h1}>Bhaar means load.</h1>
            <p className={s.sub}>Strength gym · Phase 7, Mohali</p>
          </>
        }
        outro={
          <Link href="/trial/" className="btn signal">
            Book a free trial <Arrow />
          </Link>
        }
      />

      <Marquee />

      <section className={`${s.sec} ${s.dark} ${s.today}`}>
        <div className="wrap">
          <FloorClock className={s.clock} />
          <div className={`${s.head} ${s.todayHead}`}>
            <Land as="h2" className="display">On the floor today</Land>
            <p className="lede">Six to ten people a class, coached from the first warm-up set. Pick one to try it free.</p>
          </div>
          <Today />
        </div>
      </section>

      <section className={s.app}>
        <div className={`wrap ${s.appIn}`}>
          <div className={s.appText}>
            <Land as="h2" className="display">Train here? Book from your phone.</Land>
            <p className="lede">The members’ app shows every class as a barbell. It gets hotter as people book, and your plate is the white-hot one.</p>
            <Link href="/app/" className="btn signal">
              Open the app <Arrow />
            </Link>
          </div>
          <img className={s.appPic} src="/app/shot.webp" width={780} height={1200} loading="lazy" decoding="async" alt="The members’ app: a lifter seen through a thermal camera, above the time of the next class" />
        </div>
      </section>

      <section className={`${s.sec} ${s.blue}`}>
        <div className="wrap">
          <div className={s.priceH}>
            <Land as="h2" className="display">What it costs</Land>
            <p className="lede">The dearer the plan, the heavier the bell. Pick one up to try it free.</p>
          </div>
          <Bells />
          <div className={s.after}>
            <ul className={s.terms}>
              {terms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <Link href="/plans/" className="btn ink">
              Find my plan in four questions <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section className={`${s.sec} ${s.dark}`}>
        <div className={s.floor}>
          <div className={`wrap ${s.floorH}`}>
            <Land as="h2" className="display">What is on the floor</Land>
          </div>
          <img className={s.floorBar} src="/floor-bar.webp" width={1920} height={660} loading="lazy" decoding="async" alt="A steel barbell loaded with black 20 kg Bhaar plates" />
          <div className={`wrap ${s.floorP}`}>
            <p className="lede">No treadmills facing a television, no machines with a queue. This is everything we own.</p>
          </div>
        </div>
        <ul className={s.kit}>
          {kit.map((k) => (
            <Scrub as="li" key={k.what} to={0.3} className={s.kitItem}>
              <Land kind="stretch" className={`${s.kitN} num`}>{k.n}</Land>
              <p className={s.kitWhat}>{k.what}</p>
              <p className={s.kitNote}>{k.note}</p>
              <Picture img={images[`kit/${k.pic}`]} alt={k.alt} sizes="(min-width: 1100px) 28vw, 80vw" className={s.kitPic} />
            </Scrub>
          ))}
        </ul>
      </section>

      <section className={`${s.sec} ${s.rulesSec}`}>
        <div className="wrap">
          <Land as="h2" className={`display2 ${s.rulesH}`}>House rules</Land>
          <ol className={s.rules}>
            {rules.map((r) => (
              <Scrub as="li" key={r.text} to={r.pic === 'plate' ? 0.6 : 0.5} data-m={r.pic}>
                <p className={`display ${s.rule}`}>{r.text}</p>
                <Picture img={images[`kit/${r.pic}`]} alt={r.alt} sizes="(min-width: 900px) 300px, 38vw" className={s.rulePic} />
              </Scrub>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${s.sec} ${s.yellow}`}>
        <div className={`wrap ${s.coachHead}`}>
          <Land as="h2" className="display">Who coaches</Land>
          <p className="lede">Four coaches, all of whom still train here. This is what each one hangs by the door.</p>
        </div>
        <div className={s.rail}>
          <ul className={`wrap ${s.coaches}`}>
            {coaches.map((c, i) => (
              <li key={c.id}>
                <Hang className={s.hung} y="4%" swing={[1, 0.6, 0.9, 1.2][i]}>
                  <Picture img={images[`kit/${c.pic}`]} alt={c.alt} sizes="(min-width: 900px) 22vw, 44vw" />
                </Hang>
                <h3 className="display2">{c.name}</h3>
                <p className={s.role}>{c.role}</p>
                <p>{c.line}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${s.sec} ${s.blue} ${s.last}`}>
        <div className={`wrap ${s.lastIn}`}>
          <Land as="h2" className={`display ${s.lastH}`}>Your first session is free.</Land>
          <div className={s.float} aria-hidden="true">
            <span className={s.floatShade} />
            <div className={s.floatBell}>
              <Picture img={images['kit/bell-float']} alt="" sizes="(min-width: 980px) 36vw, 70vw" />
              <span className={`${s.zero} num`}>
                <span>₹</span>0
              </span>
            </div>
          </div>
          <div className={s.lastSide}>
            <p className="lede">
              Come to any class, or ask for a walk round and a go under an empty bar. {gym.locality}, open from <span className="num">5:30 am</span>, Sundays from <span className="num">7:00 am</span>.
            </p>
            <Link href="/trial/" className="btn signal">
              Book a free trial <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
