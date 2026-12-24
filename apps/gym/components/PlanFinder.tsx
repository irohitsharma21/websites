'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { formatINR } from '@rohit/kit/inr'
import Arrow from '@/components/Arrow'
import { DAYS, classes, clock, planById, sessions, type ClassId, type PlanId } from '@/content/gym'
import s from './PlanFinder.module.css'

type Goal = 'strong' | 'muscle' | 'compete' | 'oly' | 'own'
type Exp = 'none' | 'some' | 'mid' | 'lots'
const GOALS: { id: Goal; label: string }[] = [
  { id: 'strong', label: 'Get strong, starting from wherever I am' },
  { id: 'muscle', label: 'Build muscle and look like I lift' },
  { id: 'compete', label: 'Compete in powerlifting' },
  { id: 'oly', label: 'Learn the Olympic lifts' },
  { id: 'own', label: 'Train on my own, I just need the kit' },
]
const EXPS: { id: Exp; label: string }[] = [
  { id: 'none', label: 'Never touched a barbell' },
  { id: 'some', label: 'Under a year' },
  { id: 'mid', label: '1 to 3 years' },
  { id: 'lots', label: 'More than 3 years' },
]

interface Result {
  plan: PlanId
  then?: PlanId
  why: string
  cls: ClassId[]
  month: string[]
}

function decide(goal: Goal, exp: Exp, days: number): Result {
  const beginner = exp === 'none'
  if (beginner && goal !== 'own') {
    return {
      plan: 'foundations',
      then: goal === 'oly' || days <= 3 ? 'coached' : 'unlimited',
      why: 'Everyone who has not lifted before starts with Foundations. It is three sessions a week for four weeks, and it counts as your first month.',
      cls: ['foundations', 'women'],
      month: ['Week 1: squat, press and deadlift with an empty bar. We film one set of each.', 'Week 2: add weight every session, in small jumps. Learn to brace and to bail safely.', 'Week 3: first sets that feel heavy. Bench press comes in.', 'Week 4: find your starting weights and take home a 12-week plan.'],
    }
  }
  if (goal === 'own') {
    return {
      plan: 'floor',
      why: beginner
        ? 'Open Floor has no coaching, so if you have never lifted, add the Foundations course first. If you already know the lifts, this is all you need.'
        : 'You know what you are doing, so pay for the floor and nothing else. A coach will still check your form once a month.',
      cls: [],
      month: ['Week 1: a walk round, where things live, how the booking board works.', 'Week 2 onward: your own programme, any hour we are open.', 'Once in the month: a 20-minute form check with a coach, on the lift you choose.', 'End of month: stay, or move to a coached plan. No notice needed.'],
    }
  }
  if (goal === 'compete') {
    if (exp === 'some') {
      return {
        plan: 'unlimited',
        then: 'team',
        why: 'With under a year of lifting, a meet is about six months away. Build the base in Barbell Club first, then move across to the team.',
        cls: ['barbell', 'power'],
        month: ['Week 1: test a heavy five on squat, bench and deadlift.', 'Weeks 2 and 3: volume work, with competition commands on every bench set.', 'Week 4: retest, and a straight talk with Harman about a first meet date.', 'Then: join the team sessions when your lifts and your technique are ready.'],
      }
    }
    return {
      plan: 'team',
      why: 'Three team sessions a week with Harman, a programme that peaks for your meet, and somebody to call your attempts on the day.',
      cls: ['power'],
      month: ['Week 1: openers-style singles so the programme starts from real numbers.', 'Weeks 2 and 3: the first block. Monday squat, Wednesday bench, Friday deadlift, Saturday heavy.', 'Week 4: deload, video review, and a meet pencilled into the calendar.', 'Every session: commands, rack heights and warm-up timing as they are on the platform.'],
    }
  }
  if (goal === 'oly') {
    return {
      plan: days >= 4 ? 'unlimited' : 'coached',
      why: `Olympic Lifting runs five evenings a week with Kabir. ${days >= 4 ? 'At four days or more, Unlimited costs less per session and adds squats in Barbell Club.' : 'Three classes a week is the right dose while the positions are new.'}`,
      cls: days >= 4 ? ['oly', 'barbell'] : ['oly'],
      month: ['Week 1: positions with a stick and an empty bar. Overhead squat, hang snatch.', 'Week 2: snatch from the hang, clean from the hang, lots of pulls.', 'Week 3: lifts from the floor, light, every rep filmed from the side.', 'Week 4: first sessions where the bar feels fast. Front squat numbers recorded.'],
    }
  }
  const unlimited = days >= 4
  return {
    plan: unlimited ? 'unlimited' : 'coached',
    why: unlimited
      ? `At ${days} days a week, Unlimited is cheaper per session than Coached 3, and your programme is written for you.`
      : `${days === 2 ? 'Two' : 'Three'} coached sessions a week is enough to add weight to the bar every week for a long time.`,
    cls: goal === 'muscle' ? ['barbell'] : ['barbell', 'women'],
    month:
      goal === 'muscle'
        ? ['Week 1: test sets on squat, bench, row and press to place you on the programme.', 'Weeks 2 and 3: heavy basics first, then higher-rep work for the parts that lag.', 'Week 4: add a set to everything. Measurements and photos if you want them, kept private.', 'Throughout: a plain eating guide. Protein target, nothing to buy from us.']
        : ['Week 1: a heavy five on squat, press and deadlift, and a look at how you move.', 'Weeks 2 and 3: three lifts a session, a little more on the bar each time.', 'Week 4: retest. Most people add 10 to 20 kg to their squat in the first month back.', 'Throughout: a coach checks every working set, not only the first.'],
  }
}

function pick(cls: ClassId[], days: number) {
  if (!cls.length) return []
  const out: typeof sessions = []
  const used = new Set<number>()
  // Up to three days: Monday, Wednesday and Friday first, so there is a day to recover in between.
  const order = days <= 3 ? [...sessions].sort((a, b) => (a.day % 2) - (b.day % 2) || a.day - b.day || a.start - b.start) : sessions
  for (const prefer of [true, false]) {
    for (const x of order) {
      if (out.length >= days) break
      if (used.has(x.day) || !cls.includes(x.cls)) continue
      if (prefer && x.cls !== cls[0]) continue
      used.add(x.day)
      out.push(x)
    }
  }
  return out.sort((a, b) => a.day - b.day)
}

export default function PlanFinder() {
  const [goal, setGoal] = useState<Goal>('strong')
  const [exp, setExp] = useState<Exp>('none')
  const [days, setDays] = useState(3)
  const [budget, setBudget] = useState(5000)
  const r = useMemo(() => decide(goal, exp, days), [goal, exp, days])
  const plan = planById(r.plan)
  const then = r.then ? planById(r.then) : null
  const over = plan.price - budget
  const fits = (['floor', 'coached', 'unlimited', 'team'] as PlanId[]).map(planById).filter((p) => p.price <= budget).pop()
  const picks = useMemo(() => pick(r.cls, Math.min(days, r.plan === 'coached' || r.plan === 'foundations' || r.plan === 'team' ? 3 : days)), [r, days])

  const radio = <T extends string | number>(name: string, legend: string, opts: { id: T; label: string }[], val: T, set: (v: T) => void, cls?: string) => (
    <fieldset className={`${s.q} ${cls ?? ''}`}>
      <legend>{legend}</legend>
      <div className={s.opts}>
        {opts.map((o) => (
          <label key={String(o.id)} className={s.opt}>
            <input type="radio" name={name} checked={val === o.id} onChange={() => set(o.id)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )

  return (
    <div className={s.finder}>
      <form className={s.form} onSubmit={(e) => e.preventDefault()}>
        {radio('goal', 'What do you want from the gym?', GOALS, goal, setGoal)}
        {radio('exp', 'How long have you lifted?', EXPS, exp, setExp)}
        {radio('days', 'How many days a week can you train?', [2, 3, 4, 5].map((d) => ({ id: d, label: String(d) })), days, setDays, s.inline)}
        <div className={s.q}>
          <label htmlFor="pf-budget" className={s.legend}>
            What can you spend a month? <output htmlFor="pf-budget" className="num">{formatINR(budget)}</output>
          </label>
          <input id="pf-budget" className={s.range} type="range" min={2000} max={7000} step={100} value={budget} onChange={(e) => setBudget(Number(e.target.value))} style={{ ['--p' as string]: `${((budget - 2000) / 5000) * 100}%` }} aria-valuetext={`${formatINR(budget)} a month`} />
          <div className={s.scale} aria-hidden="true">
            <span>₹2,000</span>
            <span>₹7,000</span>
          </div>
        </div>
      </form>

      <section className={s.result} aria-live="polite" aria-label="Your plan">
        <p className={s.kicker}>Start with</p>
        <h2 className="display2" key={plan.id}>{plan.name}</h2>
        <p className={s.price}>
          <span className="num">{formatINR(plan.price)}</span> <small>{plan.per}</small>
        </p>
        {plan.id !== 'foundations' && (
          <p className={s.q3}>
            Or <span className="num">{formatINR(Math.round(plan.price * 3 * 0.9))}</span> for three months paid together.
          </p>
        )}
        <p className={s.why}>{r.why}</p>
        {then && (
          <p className={s.then}>
            After that: <strong>{then.name}</strong>, <span className="num">{formatINR(then.price)}</span> {then.per}.
          </p>
        )}
        {over > 0 ? (
          <p className={s.budget} data-over="">
            That is <span className="num">{formatINR(over)}</span> over the {formatINR(budget)} you set.{' '}
            {fits ? (
              <>
                Within it, <strong>{fits.name}</strong> at <span className="num">{formatINR(fits.price)}</span> fits: {fits.line.charAt(0).toLowerCase() + fits.line.slice(1)}
              </>
            ) : (
              <>Our lowest price is {formatINR(2200)} a month for Open Floor. Students pay ₹500 less.</>
            )}
          </p>
        ) : (
          <p className={s.budget}>
            {budget === plan.price ? 'Exactly on your budget.' : <>Inside your budget, with <span className="num">{formatINR(budget - plan.price)}</span> to spare.</>}
          </p>
        )}

        <h3 className={s.h3}>Your first month</h3>
        <ol className={s.month}>
          {r.month.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ol>

        {picks.length > 0 && (
          <>
            <h3 className={s.h3}>A week that would work</h3>
            <ul className={s.picks}>
              {picks.map((x) => (
                <li key={x.id}>
                  <span className="num">{DAYS[x.day]} {clock(x.start)}</span>
                  <span>{classes[x.cls].name}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <Link href={`/trial/?plan=${plan.id}`} className="btn signal">
          Book a free trial first <Arrow />
        </Link>
      </section>
    </div>
  )
}
