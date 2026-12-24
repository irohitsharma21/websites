'use client'
import type { Row } from '@/content/school'
import s from './cards.module.css'

type Tone = 'maths' | 'words' | 'world' | 'play' | 'class' | 'pause' | 'evening'
function toneOf(subject: string): Tone {
  if (/Maths|Numbers/.test(subject)) return 'maths'
  if (/Games|Sports|Yoga|Art|Music|Dance|Clay|play|drawing|Sand|Puppet|Garden|Clubs|club/i.test(subject)) return 'play'
  if (/English|Hindi|Sanskrit|Phonics|Akshar|Reading|Story|Spelling|Handwriting|Rhymes|Show and tell|Library/.test(subject)) return 'words'
  if (/Science|Physics|Chemistry|Biology|EVS|Computer|knowledge|Social/.test(subject)) return 'world'
  return 'class'
}

/** One day as a run of cards. Changing the class or the day deals the cards again. */
export function PeriodCards({ rows, evening, day, dealKey }: { rows: Row[]; evening: Row[] | null; day: number; dealKey: string }) {
  const list: { time: string; what: string; tone: Tone }[] = []
  for (const r of rows) {
    if (r.fixed) list.push({ time: r.time, what: r.fixed, tone: 'pause' })
    else if (r.cells[day]) list.push({ time: r.time, what: r.cells[day], tone: toneOf(r.cells[day]) })
  }
  // On a half day, drop breaks that fall after the last class.
  while (list.length && list[list.length - 1].tone === 'pause') list.pop()
  const lastClass = rows.reduce((acc, r, i) => (!r.fixed && r.cells[day] ? i : acc), -1)
  const day1 = list.filter((c) => {
    const idx = rows.findIndex((r) => r.time === c.time)
    return idx <= lastClass
  })
  const eve = (evening ?? []).map((r) => ({ time: r.time, what: r.fixed ?? r.cells[day], tone: (r.fixed ? 'pause' : 'evening') as Tone }))
  const all = [...day1, ...eve]
  return (
    <ol className={s.deck} key={dealKey}>
      {all.map((c, i) => (
        <li key={c.time} className={s.card} data-tone={c.tone} style={{ animationDelay: `${i * 42}ms` }}>
          <span className={s.time}>{c.time}</span>
          <span className={s.what}>{c.what}</span>
        </li>
      ))}
    </ol>
  )
}
