// Trip builder logic: pure functions only, so the page, the share link and the enquiry summary can never disagree.
import { addOns, treks, type Trek, type TrekDay } from '../content/treks'

export type Fitness = 'new' | 'regular' | 'strong'
export interface TripState { trek: string; days: number; group: number; fitness: Fitness; month: number; addOns: string[] }

export const GROUP_MIN = 2
export const GROUP_MAX = 12
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3))
export const FITNESS: { id: Fitness; name: string; line: string }[] = [
  { id: 'new', name: 'New to trekking', line: 'You walk or play a sport now and then, and have not camped above 3,000 m.' },
  { id: 'regular', name: 'Regular walker', line: 'You can do 10 km with a day pack, or you have done a Himalayan trek before.' },
  { id: 'strong', name: 'Strong', line: 'You run, cycle or climb every week and have slept above 4,000 m.' },
]
export const DEFAULT_STATE: TripState = { trek: 'hampta-pass', days: 5, group: 6, fitness: 'regular', month: 9, addOns: [] }

export function trekOf(state: Pick<TripState, 'trek'>): Trek {
  return treks.find((t) => t.slug === state.trek) ?? treks[0]
}

/** null when the add-on can be chosen for this trek, otherwise the reason it cannot. */
export function addOnAvailable(trek: Trek, id: string): string | null {
  if (id === 'volvo' && trek.startTown && trek.startTown !== 'Manali') return `Not for this trek: it starts from ${trek.startTown}, not Manali.`
  return null
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(n)))

/** Make any state valid for its trek (days in range, group in range, add-ons that exist and apply). */
export function clampState(s: TripState): TripState {
  const trek = trekOf(s)
  return {
    trek: trek.slug,
    days: clamp(Number.isFinite(s.days) ? s.days : trek.days, trek.minDays, trek.maxDays),
    group: clamp(Number.isFinite(s.group) ? s.group : 6, GROUP_MIN, GROUP_MAX),
    fitness: FITNESS.some((f) => f.id === s.fitness) ? s.fitness : 'regular',
    month: clamp(Number.isFinite(s.month) ? s.month : trek.months[0], 1, 12),
    addOns: addOns.map((a) => a.id).filter((id) => s.addOns.includes(id) && !addOnAvailable(trek, id)),
  }
}

/** Switch trek: keep group, fitness and month, reset days to that trek's usual length. */
export function withTrek(s: TripState, slug: string): TripState {
  const trek = treks.find((t) => t.slug === slug) ?? treks[0]
  return clampState({ ...s, trek: trek.slug, days: trek.days })
}

// ---------- itinerary ----------
export interface PlanDay extends TrekDay { day: number; kind: 'walk' | 'road' | 'rest'; added?: boolean }

const segs = (title: string) => title.split('→').map((x) => x.trim())
const campOf = (d: TrekDay) => segs(d.title).pop()!.replace(/ by road$/, '')
const top = (d: TrekDay) => d.highM ?? d.altM

function merge(a: TrekDay, b: TrekDay): TrekDay {
  const sa = segs(a.title)
  const sb = segs(b.title)
  const title = (sa[sa.length - 1] === sb[0] ? [...sa, ...sb.slice(1)] : [...sa, ...sb]).join(' → ')
  const high = Math.max(top(a), top(b))
  return {
    title,
    km: a.km + b.km,
    hours: a.hours + b.hours,
    altM: b.altM,
    ...(high > b.altM ? { highM: high } : {}),
    note: `Two stages in one long day. ${a.note.split('. ')[0].replace(/\.$/, '')}. ${b.note.split('. ')[0].replace(/\.$/, '')}.`,
  }
}

export function itinerary(state: TripState): PlanDay[] {
  const s = clampState(state)
  const trek = trekOf(s)
  let days: (TrekDay & { added?: boolean; rest?: boolean })[] = trek.itinerary.map((d) => ({ ...d }))

  // Fewer days than usual: fold the road day out into the last walking day first, then the two shortest stages.
  for (let cut = trek.days - s.days; cut > 0 && days.length > 2; cut--) {
    const last = days.length - 1
    let at = -1
    if (days[last].km === 0 && days[last - 1].km > 0) at = last - 1
    else {
      let best = Infinity
      for (let i = 0; i < days.length - 1; i++) {
        const h = days[i].hours + days[i + 1].hours + (top(days[i]) === trek.maxAltM || top(days[i + 1]) === trek.maxAltM ? 100 : 0)
        if (h < best) { best = h; at = i }
      }
    }
    days.splice(at, 2, merge(days[at], days[at + 1]))
  }

  const hi = () => Math.max(1, days.findIndex((d) => top(d) === Math.max(...days.map(top))))
  // More days than usual: a spare day before the high point, then a slow day after it.
  for (let extra = s.days - trek.days, n = 0; extra > 0; extra--, n++) {
    const h = hi()
    if (n === 0) {
      const camp = days[h - 1]
      days.splice(h, 0, { title: `Spare day → ${campOf(camp)}`, km: 0, hours: 0, altM: camp.altM, added: true, rest: true, note: 'Kept in hand for weather at the high point. If the sky is clear we use it for a slow morning and a walk above camp without rucksacks.' })
    } else {
      const at = Math.min(hi() + 1, days.length - 1)
      const camp = days[at - 1]
      days.splice(at, 0, { title: `Slow day → ${campOf(camp)}`, km: 0, hours: 0, altM: camp.altM, added: true, rest: true, note: 'A late breakfast, a wash in the stream and tired legs given a day off before the walk out.' })
    }
  }
  if (s.addOns.includes('acclim')) {
    const h = hi()
    const camp = days[h - 1]
    days.splice(h, 0, { title: `Acclimatisation day → ${campOf(camp)}`, km: 3, hours: 2, altM: camp.altM, highM: camp.altM + 250, added: true, rest: true, note: 'Climb high, sleep low: two hours up towards the high point after breakfast, back to the same camp for lunch and an early night.' })
  }
  return days.map(({ rest, ...d }, i) => ({ ...d, day: i + 1, kind: rest || (d.km === 0 && d.hours === 0) ? 'rest' : d.km === 0 ? 'road' : 'walk' }))
}

// ---------- price ----------
export interface PriceLine { id: string; label: string; detail?: string; perPerson: number }
export interface Price { lines: PriceLine[]; subtotalPP: number; gstPP: number; perPerson: number; total: number; group: number; days: number }

/** Per-head multiplier against the standard group of six: the guide, cook and mules are shared costs. */
export const GROUP_FACTOR: Record<number, number> = { 2: 1.45, 3: 1.28, 4: 1.15, 5: 1.06, 6: 1, 7: 0.97, 8: 0.94, 9: 0.92, 10: 0.9, 11: 0.89, 12: 0.88 }
const r50 = (n: number) => Math.round(n / 50) * 50

export function price(state: TripState): Price {
  const s = clampState(state)
  const trek = trekOf(s)
  const plan = itinerary(s)
  const lines: PriceLine[] = [
    { id: 'base', label: `${trek.name}, ${trek.days} days`, detail: 'Guide, cook, tents or homestays, all meals on the trek, permits, road transfers', perPerson: trek.pricePP },
  ]
  const gf = GROUP_FACTOR[s.group] ?? 1
  if (gf !== 1) {
    lines.push({ id: 'group', label: `Group of ${s.group}`, detail: gf > 1 ? 'Guide, cook and mules shared by fewer people' : 'Shared costs split more ways', perPerson: r50(trek.pricePP * gf) - trek.pricePP })
  }
  const perDay = r50((trek.pricePP / trek.days) * 0.8)
  const delta = s.days - trek.days
  if (delta > 0) lines.push({ id: 'days', label: delta === 1 ? 'One spare day' : `${delta} extra days`, detail: 'Meals, camp and crew for the added days', perPerson: perDay * delta })
  if (delta < 0) lines.push({ id: 'days', label: delta === -1 ? 'One day shorter' : `${-delta} days shorter`, detail: 'Two stages walked as one', perPerson: r50(perDay * 0.5) * delta })
  const walking = plan.filter((d) => d.kind === 'walk').length
  for (const a of addOns) {
    if (!s.addOns.includes(a.id)) continue
    if (a.id === 'mule') lines.push({ id: a.id, label: a.name, detail: `${walking} walking days at ₹${a.pricePP} a day`, perPerson: a.pricePP * walking })
    else lines.push({ id: a.id, label: a.name, perPerson: a.pricePP })
  }
  const subtotalPP = lines.reduce((n, l) => n + l.perPerson, 0)
  const gstPP = Math.round(subtotalPP * 0.05)
  const perPerson = subtotalPP + gstPP
  return { lines, subtotalPP, gstPP, perPerson, total: perPerson * s.group, group: s.group, days: plan.length }
}

// ---------- advice ----------
export interface Advice { tone: 'ok' | 'note' | 'warn'; about: 'month' | 'fitness' | 'days' | 'group' | 'trek'; text: string }

const MONTH_NOTES: Record<string, Partial<Record<number, string>>> = {
  'hampta-pass': {
    6: 'June: the pass is still under snow. We carry microspikes and a rope for the climb, and the river crossings run high.',
    7: 'July is monsoon on the Kullu side: rain most afternoons till Balu ka Ghera, wet boulders and a strong nala. Lahaul, across the pass, stays dry.',
    8: 'August is monsoon on the Kullu side: rain most afternoons till Balu ka Ghera, wet boulders and a strong nala. Lahaul, across the pass, stays dry.',
    9: 'September is the steadiest month here: clear mornings, a low nala, and meadows turned gold.',
    10: 'We run it only till about 10 October. Nights at Shea Goru drop to −5 °C and early snow can shut the pass, so keep a spare day.',
  },
  'bhrigu-lake': {
    5: 'May: snow from above Rola Kholi and the lake is frozen. Gaiters and microspikes are part of the kit.',
    7: 'July is monsoon: the meadows are at their greenest and the views come and go with the cloud.',
    8: 'August is monsoon: the meadows are at their greenest and the views come and go with the cloud.',
  },
  'beas-kund': {
    7: 'July is monsoon in the Solang valley. The walk is still fine in rain, but carry a proper poncho.',
    8: 'August is monsoon in the Solang valley. The walk is still fine in rain, but carry a proper poncho.',
  },
  'pin-bhaba-pass': {
    6: 'Late June only: there is a lot of snow on the Kinnaur side of the pass and the crossing day is longer.',
    9: 'September: the river crossings are at their lowest, and nights at Phustirang go below freezing.',
  },
  'markha-valley': {
    6: 'June: Kongmaru La can still hold snow in the mornings, so we cross it early.',
    9: 'September: barley harvest in the villages, and cold nights at Nimaling (−5 °C).',
  },
  kedarkantha: {
    12: 'December: snow usually from Juda ka Talab upwards, and nights at base camp near −8 °C.',
    1: 'January: deep snow and the coldest nights of the season, down to −10 °C at base camp.',
    4: 'April: snow only near the summit, rhododendron in flower lower down.',
  },
  'valley-of-flowers': {
    7: 'Mid-July to mid-August is peak bloom. It will rain every day; that is the point.',
    8: 'Mid-July to mid-August is peak bloom. It will rain every day; that is the point.',
    9: 'September: fewer flowers, clearer skies. Hemkund Sahib closes for the year in early October.',
  },
}

export function inSeason(state: TripState): boolean {
  return trekOf(state).months.includes(state.month)
}

const alt = (n: number) => n.toLocaleString('en-IN')

export function advice(state: TripState): Advice[] {
  const s = clampState(state)
  const trek = trekOf(s)
  const out: Advice[] = []
  const month = MONTHS[s.month - 1]
  const season = trek.season.charAt(0).toLowerCase() + trek.season.slice(1)
  if (!trek.months.includes(s.month)) {
    const why =
      trek.slug === 'kedarkantha'
        ? 'We run it only as a snow trek.'
        : trek.slug === 'valley-of-flowers'
          ? 'The national park is shut outside the flowering season.'
          : s.month >= 11 || s.month <= 4
            ? 'The route is under snow and the camps are shut.'
            : 'There is too much old snow on the high ground that early.'
    out.push({ tone: 'warn', about: 'month', text: `We don’t run ${trek.name} in ${month}. ${why} The season is ${season}. You can still send the enquiry and we will suggest the closest dates.` })
  } else {
    const note = MONTH_NOTES[trek.slug]?.[s.month]
    if (note) out.push({ tone: /monsoon|only|rain every/.test(note) ? 'note' : 'ok', about: 'month', text: note })
  }

  if (s.fitness === 'new') {
    if (trek.grade === 'Difficult') out.push({ tone: 'warn', about: 'fitness', text: `${trek.name} is not a first trek: a ten-hour crossing day at ${alt(trek.maxAltM)} m with no easy way back. Do Hampta Pass or Bhrigu Lake first. We will gladly plan that instead.` })
    else if (trek.grade === 'Moderate') out.push({ tone: 'note', about: 'fitness', text: `Fine as a first trek if you prepare: four weeks of brisk walking or stairs, 45 minutes a day. ${trek.maxAltM >= 4000 ? 'Take the acclimatisation day, and let a mule carry your rucksack.' : 'Let a mule carry your rucksack and you will enjoy it more.'}` })
    else out.push({ tone: 'ok', about: 'fitness', text: 'A good first trek. Break in your shoes before you come; that is most of the preparation.' })
  } else if (s.fitness === 'regular') {
    if (trek.grade === 'Difficult') out.push({ tone: 'note', about: 'fitness', text: 'Within reach if you have been above 4,000 m before and can walk eight hours two days running. Start training six weeks ahead.' })
    else if (trek.grade === 'Moderate') out.push({ tone: 'ok', about: 'fitness', text: 'You will manage this well. The long day is tiring rather than technical.' })
  } else if (trek.grade === 'Easy') {
    out.push({ tone: 'ok', about: 'fitness', text: 'This will be a comfortable walk for you. If you want something harder, look at Hampta Pass or Pin Bhaba.' })
  }

  if (trek.maxAltM >= 4500 && !s.addOns.includes('acclim') && s.fitness !== 'strong' && s.days <= trek.days) {
    out.push({ tone: 'note', about: 'days', text: `The high point is ${alt(trek.maxAltM)} m. An extra acclimatisation day costs little and is the usual difference between enjoying the crossing and enduring it.` })
  }
  if (s.days < trek.days) out.push({ tone: 'note', about: 'days', text: 'A day shorter means two stages walked as one, with no slack for weather. We agree to it only for groups that have trekked together before.' })
  if (s.group <= 3) out.push({ tone: 'ok', about: 'group', text: `For ${s.group} people the guide, cook and mules are shared by fewer heads, so the price per person is higher. From four it drops quickly.` })
  if (s.group >= 9) out.push({ tone: 'ok', about: 'group', text: 'From nine people we send a second guide, included in the price. Twelve is the most we take on one trip.' })
  if (trek.slug === 'markha-valley') out.push({ tone: 'ok', about: 'trek', text: 'The price is from Leh to Leh; flights are not included. The first two days in Leh are for acclimatisation and cannot be skipped.' })
  if (trek.startTown && trek.startTown !== 'Manali' && trek.slug !== 'markha-valley') out.push({ tone: 'ok', about: 'trek', text: `This trip starts from ${trek.startTown}, not Manali. Our guide meets you there the evening before.` })
  return out
}

// ---------- share link ----------
export function encode(state: TripState): string {
  const s = clampState(state)
  const q = `t=${s.trek}&d=${s.days}&g=${s.group}&f=${s.fitness}&m=${s.month}`
  return s.addOns.length ? `${q}&a=${s.addOns.join(',')}` : q
}

export function decode(search: string | URLSearchParams): TripState {
  const p = typeof search === 'string' ? new URLSearchParams(search) : search
  const trek = treks.find((t) => t.slug === p.get('t')) ?? treks[0]
  const num = (k: string, fallback: number) => {
    const raw = p.get(k)
    const n = raw == null || raw === '' ? NaN : Number(raw)
    return Number.isFinite(n) ? n : fallback
  }
  const defaultMonth = trek.months.includes(DEFAULT_STATE.month) ? DEFAULT_STATE.month : trek.months[0]
  return clampState({
    trek: trek.slug,
    days: num('d', trek.days),
    group: num('g', DEFAULT_STATE.group),
    fitness: (p.get('f') as Fitness) ?? DEFAULT_STATE.fitness,
    month: num('m', defaultMonth),
    addOns: (p.get('a') ?? '').split(',').filter(Boolean),
  })
}

/** One line for the enquiry summary and the share text. */
export function describe(state: TripState): string {
  const s = clampState(state)
  const trek = trekOf(s)
  const p = price(s)
  return `${trek.name}, ${p.days} days, ${s.group} people, ${MONTHS[s.month - 1]}`
}
