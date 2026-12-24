// Everything the fictional gym says about itself lives here, so pages never drift apart.
export const gym = {
  name: 'Bhaar',
  full: 'Bhaar Strength Club',
  locality: 'Phase 7, Mohali',
  address: 'Phase 7, Sahibzada Ajit Singh Nagar (Mohali), Punjab 160061',
  phone: '+91 172 555 0111',
  hours: [
    { days: 'Monday to Saturday', time: '5:30 am – 10:30 pm' },
    { days: 'Sunday', time: '7:00 am – 1:00 pm' },
  ],
}

export const kit = [
  { n: '8', pic: 'rack', alt: 'A cobalt blue power rack with a loaded bar at squat height, a bench inside and plates on the back', what: 'power racks', note: 'Each with its own bar, bench and plate tree. Nobody waits for a squat.' },
  { n: '4', pic: 'platform', alt: 'A deadlift platform: plywood in the middle, black rubber each side, a loaded bar on it', what: 'deadlift platforms', note: 'Rubber and ply, so you can put the bar down like you mean it.' },
  { n: '2', pic: 'bench', alt: 'A competition bench with a loaded bar in the uprights', what: 'competition benches', note: 'Combo racks set to federation height, with a spotter step.' },
  { n: '20', pic: 'bars', alt: 'Nine barbells stored on end', what: 'barbells', note: 'Power bars, two deadlift bars, a squat bar and six 15 kg bars.' },
  { n: '1,400', pic: 'plates', alt: 'A row of Bhaar bumper plates in black, yellow and white', what: 'kg of plates', note: 'Rubber bumpers, checked on a scale. A 20 here weighs 20.' },
] as const

export const rules = [
  { text: 'Chalk is free. Use it.', pic: 'chalk', alt: 'A black bowl of chalk blocks on a stand' },
  { text: 'Put your plates back.', pic: 'plate', alt: 'A black 20 kg Bhaar plate' },
  { text: 'Ask before you film anyone.', pic: 'phone', alt: 'A phone with yellow tape crossed over its cameras' },
  { text: 'Spot when you are asked.', pic: 'spot', alt: 'A loaded bar resting on the padded safety arm of a rack' },
  { text: 'Loud lifts, quiet phones.', pic: 'quiet', alt: 'A kettlebell standing on a phone' },
] as const

export type ClassId = 'foundations' | 'barbell' | 'power' | 'oly' | 'women' | 'mobility'
export type Level = 'Beginner' | 'All levels' | 'Intermediate' | 'Advanced'

export const classes: Record<ClassId, { name: string; level: Level; blurb: string }> = {
  foundations: { name: 'Foundations', level: 'Beginner', blurb: 'Squat, press and deadlift from an empty bar. Six people, one coach.' },
  barbell: { name: 'Barbell Club', level: 'All levels', blurb: 'Your own programme, a coach on the floor checking every working set.' },
  power: { name: 'Powerlifting', level: 'Advanced', blurb: 'Competition squat, bench and deadlift with commands and meet-style warm-ups.' },
  oly: { name: 'Olympic Lifting', level: 'Intermediate', blurb: 'Snatch and clean & jerk on the platforms, positions first, weight second.' },
  women: { name: "Women's Barbell", level: 'Beginner', blurb: 'The Foundations lifts in a women-only hour, coached by Gurleen.' },
  mobility: { name: 'Mobility', level: 'All levels', blurb: 'Hips, ankles, shoulders. Forty-five slow minutes that make Monday easier.' },
}

export const coaches = [
  { id: 'gurleen', pic: 'watch', alt: 'A yellow stopwatch on a blue cord', name: 'Gurleen Sandhu', role: 'Head coach', line: 'Runs Foundations and Women’s Barbell. Will find the one cue that fixes your squat.' },
  { id: 'harman', pic: 'belt', alt: 'A black leather lifting belt with a steel lever buckle', name: 'Harman Gill', role: 'Powerlifting', line: 'Writes the team programmes and handles lifters on meet day.' },
  { id: 'kabir', pic: 'tape', alt: 'Two rolls of finger tape, white and blue', name: 'Kabir Bhatia', role: 'Olympic lifting', line: 'Coaches the snatch and the clean & jerk, and the patience both need.' },
  { id: 'tanvi', pic: 'bands', alt: 'Three resistance bands, blue, black and white', name: 'Tanvi Arora', role: 'Barbell Club', line: 'On the floor most evenings. Also takes Sunday mobility.' },
] as const
export type CoachId = (typeof coaches)[number]['id']
export const coachName = (id: CoachId) => coaches.find((c) => c.id === id)!.name

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const

export interface Session {
  id: string
  day: number // 0 = Monday
  start: number // minutes from midnight
  mins: number
  cls: ClassId
  coach: CoachId
  spots: number
}

function make(days: number[], hhmm: string, mins: number, cls: ClassId, coach: CoachId, spots: number): Session[] {
  const [h, m] = hhmm.split(':').map(Number)
  return days.map((day) => ({ id: `${DAYS[day].toLowerCase()}-${hhmm.replace(':', '')}-${cls}`, day, start: h * 60 + m, mins, cls, coach, spots }))
}

export const sessions: Session[] = [
  ...make([0, 2, 4], '06:00', 60, 'foundations', 'gurleen', 6),
  ...make([1, 3, 5], '06:00', 75, 'barbell', 'tanvi', 10),
  ...make([0, 1, 2, 3, 4], '07:15', 75, 'barbell', 'harman', 10),
  ...make([0, 2, 4], '09:30', 60, 'women', 'gurleen', 8),
  ...make([1, 3], '17:30', 60, 'foundations', 'gurleen', 6),
  ...make([0, 2, 4], '17:30', 75, 'oly', 'kabir', 8),
  ...make([0, 1, 2, 3, 4], '18:45', 75, 'barbell', 'tanvi', 10),
  ...make([0, 2, 4], '20:00', 90, 'power', 'harman', 8),
  ...make([1, 3], '20:00', 75, 'oly', 'kabir', 8),
  ...make([5], '08:00', 120, 'power', 'harman', 8),
  ...make([5], '10:30', 60, 'women', 'gurleen', 8),
  ...make([5], '17:30', 75, 'barbell', 'tanvi', 10),
  ...make([6], '08:00', 45, 'mobility', 'tanvi', 12),
  ...make([6], '09:30', 60, 'foundations', 'gurleen', 6),
].sort((a, b) => a.day - b.day || a.start - b.start)

export function clock(mins: number): string {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}
export const sessionLabel = (s: Session) => `${DAYS[s.day]} · ${clock(s.start)} · ${classes[s.cls].name}`

/** Monday-based weekday and minutes for a Date. */
export function nowParts(d: Date) {
  return { day: (d.getDay() + 6) % 7, mins: d.getHours() * 60 + d.getMinutes() }
}
/** The session running now (if any) and the next one to start, looking across the week. */
export function nowNext(d: Date, list: Session[] = sessions) {
  const { day, mins } = nowParts(d)
  const at = day * 1440 + mins
  let now: Session | null = null
  let next: Session | null = null
  let best = Infinity
  for (const s of list) {
    const st = s.day * 1440 + s.start
    if (at >= st && at < st + s.mins) now = now ?? s
    const wait = (st - at + 10080) % 10080
    if (wait > 0 && wait < best) {
      best = wait
      next = s
    }
  }
  return { now, next, waitMins: best === Infinity ? 0 : best }
}

export type PlanId = 'floor' | 'coached' | 'unlimited' | 'team' | 'foundations'
export interface Plan {
  id: PlanId
  name: string
  price: number
  per: string
  line: string
  includes: string[]
}
export const plans: Plan[] = [
  { id: 'floor', name: 'Open Floor', price: 2200, per: 'a month', line: 'The racks, platforms and bars, any hour we are open. No coaching.', includes: ['All opening hours', 'Chalk, belts and collars to borrow', 'One form check a month'] },
  { id: 'coached', name: 'Coached 3', price: 3800, per: 'a month', line: 'Any three coached classes a week, plus the open floor.', includes: ['3 classes a week', 'Open floor on other days', 'A written programme, updated monthly'] },
  { id: 'unlimited', name: 'Coached Unlimited', price: 4900, per: 'a month', line: 'Every class on the timetable and a programme written for you.', includes: ['Unlimited classes', 'Individual programme, reviewed every 4 weeks', 'Video review of your heavy sets'] },
  { id: 'team', name: 'Powerlifting Team', price: 6500, per: 'a month', line: 'Three team sessions a week, a meet plan and a coach in your corner on the day.', includes: ['3 team sessions, plus the open floor', 'Peaking plan for your meet', 'Meet-day handling within Tricity'] },
  { id: 'foundations', name: 'Foundations course', price: 4500, per: 'once, for 4 weeks', line: 'Twelve sessions that take you from an empty bar to training on your own.', includes: ['12 coached sessions, 6 people a group', 'Your starting weights and a 12-week plan', 'Counts as your first month'] },
]
export const planById = (id: PlanId) => plans.find((p) => p.id === id)!
export const terms = [
  'No joining fee and no lock-in. Pay by the month, stop by telling us.',
  'Pay for three months together and take 10% off.',
  'Students with a valid ID pay ₹500 less on any monthly plan.',
  'Your first session is a free trial, on any plan.',
]
