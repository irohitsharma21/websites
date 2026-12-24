import s from './Marquee.module.css'

const LIFTS = ['Squat', 'Bench', 'Deadlift', 'Press', 'Snatch', 'Clean & jerk', 'Row', 'Pull-up']

function Plate() {
  return (
    <svg className={s.plate} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="currentColor" />
      <circle cx="20" cy="20" r="8.5" fill="none" stroke="var(--ink)" strokeWidth="2.5" />
      <circle cx="20" cy="20" r="2.6" fill="var(--ink)" />
    </svg>
  )
}
function Row({ reverse, outline }: { reverse?: boolean; outline?: boolean }) {
  const list = reverse ? [...LIFTS].reverse() : LIFTS
  return (
    <div className={`${s.row} ${reverse ? s.rev : ''} ${outline ? s.outline : ''}`}>
      {[0, 1].map((k) => (
        <span key={k} className={s.set}>
          {list.map((l) => (
            <span key={l} className={s.item}>
              {l}
              <Plate />
            </span>
          ))}
        </span>
      ))}
    </div>
  )
}

/** The lifts, running past like plates being rolled across the floor. Decorative: the list is read out once. */
export default function Marquee() {
  return (
    <section className={s.band} aria-label="What we lift">
      <p className="sr">What we lift here: {LIFTS.join(', ')}.</p>
      <div aria-hidden="true">
        <Row />
        <Row reverse outline />
      </div>
    </section>
  )
}
