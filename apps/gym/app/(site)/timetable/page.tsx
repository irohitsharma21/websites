import Timetable from '@/components/Timetable'
import { classes, sessions, type ClassId } from '@/content/gym'
import { Picture } from '@rohit/kit/picture'
import images from '@/content/images.json'
import s from '../inner.module.css'

export const metadata = { title: 'Class timetable', description: 'The weekly class timetable at Bhaar, Mohali: Foundations, Barbell Club, Powerlifting, Olympic Lifting, Women’s Barbell and Mobility. Filter by class, level and coach.' }

export default function Page() {
  return (
    <>
      <section className="onCobalt">
        <div className={`wrap pagehead ${s.head}`}>
          <h1 className="display">The week</h1>
          <p className="lede">{sessions.length} coached classes, Monday to Sunday. Filter them, see what is on right now, and pick one for your free trial.</p>
          <Picture img={images['kit/watch-chalk']} alt="" sizes="(min-width: 860px) 340px, 40vw" priority className={`${s.headPic} ${s.timetable}`} />
        </div>
      </section>
      <section className={s.body}>
        <div className="wrap">
          <Timetable />
        </div>
      </section>
      <section className={s.band}>
        <div className="wrap">
          <h2 className="display2">What each class is</h2>
          <dl className={s.defs}>
            {(Object.keys(classes) as ClassId[]).map((id) => (
              <div key={id}>
                <dt>
                  {classes[id].name} <span>{classes[id].level}</span>
                </dt>
                <dd>{classes[id].blurb}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  )
}
