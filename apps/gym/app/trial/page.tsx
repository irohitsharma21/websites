import TrialForm from '@/components/TrialForm'
import { gym } from '@/content/gym'
import s from '../inner.module.css'

export const metadata = { title: 'Book a free trial', description: 'Book a free trial session at Bhaar, Phase 7, Mohali: join any class, or come for a walk round and a go under an empty bar. Demo form.' }

export default function Page() {
  return (
    <>
      <section className="onCobalt">
        <div className="wrap pagehead">
          <h1 className="display">First one is free</h1>
          <p className="lede">Join any class on the timetable, or come for a walk round and a go under an empty bar. It takes a minute to book.</p>
        </div>
      </section>
      <section className={s.body}>
        <div className={`wrap ${s.split}`}>
          <TrialForm />
          <aside className={s.aside}>
            <h2 className="display2">On the day</h2>
            <ul>
              <li>Come ten minutes early. A coach will meet you at the chalk bowl by the door.</li>
              <li>Wear flat shoes or lift in socks. Running shoes are too soft to squat in.</li>
              <li>You will squat, press and pull with weights that feel easy. Nobody maxes out on day one.</li>
              <li>Afterwards we tell you which plan fits, and you go home and think about it.</li>
              <li>
                {gym.address}. <span className="num">{gym.hours[0].time}</span>, Monday to Saturday.
              </li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  )
}
