// One source for every fact on the site, so the first screen, the estimator, the timetable and the
// admissions page can never disagree. The school is fictional; these are plain facts about it.

export const school = {
  name: 'Sheesham Grove School',
  short: 'Sheesham Grove',
  coaching: 'Sheesham Grove Coaching Centre',
  locality: 'Shastri Nagar',
  city: 'Meerut',
  address: 'Shastri Nagar, Meerut, Uttar Pradesh 250004',
  phone: '+91 121 555 0118',
  session: '2027–28',
  office: 'Monday to Saturday, 8:30 am to 2:30 pm',
  formDeadline: 'Saturday, 30 Jan 2027',
}

export const classNames = [
  'Nursery',
  'LKG',
  'UKG',
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
] as const

/* ───────────── Fees ───────────── */

export type FeeGroupId = 'pre' | 'pri' | 'mid' | 'sec'
export interface FeeGroup {
  id: FeeGroupId
  label: string
  tuition: number // per term, three terms a year
  annual: number // activity and examination charge, once a year with term 1
  size: string
}
export const feeGroups: FeeGroup[] = [
  { id: 'pre', label: 'Nursery, LKG and UKG', tuition: 11400, annual: 3600, size: '24 children, a teacher and a helper' },
  { id: 'pri', label: 'Classes 1 to 5', tuition: 13800, annual: 4800, size: '30 children to a section' },
  { id: 'mid', label: 'Classes 6 to 8', tuition: 16500, annual: 6000, size: '32 children to a section' },
  { id: 'sec', label: 'Classes 9 and 10', tuition: 19800, annual: 7200, size: '32 children to a section' },
]
export function feeGroupOf(classIndex: number): FeeGroup {
  if (classIndex <= 2) return feeGroups[0]
  if (classIndex <= 7) return feeGroups[1]
  if (classIndex <= 10) return feeGroups[2]
  return feeGroups[3]
}

export const oneTime = { admission: 8000, deposit: 5000 }

export interface Zone {
  id: string
  label: string
  areas: string
  perTerm: number
}
export const zones: Zone[] = [
  { id: 'none', label: 'No bus', areas: 'We drop and pick up ourselves', perTerm: 0 },
  { id: 'a', label: 'Zone A, up to 4 km', areas: 'Shastri Nagar, Jagriti Vihar, Tejgarhi, Medical College', perTerm: 2700 },
  { id: 'b', label: 'Zone B, 4 to 8 km', areas: 'Garh Road, Saket, Civil Lines, Ganga Nagar, Begum Bridge', perTerm: 3600 },
  { id: 'c', label: 'Zone C, 8 to 12 km', areas: 'Pallavpuram, Kanker Khera, Partapur, Mawana Road', perTerm: 4500 },
]

export const siblings = [
  { id: 'none', label: 'No brother or sister here', pct: 0 },
  { id: 'second', label: 'Second child at the school', pct: 10 },
  { id: 'third', label: 'Third child at the school', pct: 15 },
]

export const coachingPlans = [
  { id: 'none', label: 'No coaching', note: 'Day school only', mid: 0, sec: 0 },
  { id: 'two', label: 'Maths and Science', note: 'Four evenings a week', mid: 4500, sec: 6000 },
  { id: 'three', label: 'Maths, Science and English', note: 'Six evenings a week', mid: 6300, sec: 8100 },
]
/** What a student from another school pays per term (shown on the coaching page). */
export const coachingOutside = { two: { mid: 5700, sec: 7500 }, three: { mid: 7800, sec: 9900 } }

export const included = [
  'Worksheets, craft material and the school diary',
  'Library, computer lab and science lab use',
  'Games periods, yoga and the Saturday clubs',
  'Two parent–teacher meetings a term and the report cards',
]
export const notIncluded = [
  'Uniform: about ₹2,900 for two summer sets and a sweater, from either of two shops on Garh Road',
  'Textbooks and notebooks: ₹1,800 to ₹3,400 by class; the list is given with the admission letter',
  'Lunch: children bring a tiffin from home',
  'Day trips: charged at cost, only with your written consent',
]

/* ───────────── Admissions ───────────── */

export interface Step {
  when: string
  title: string
  body: string
  bring?: string
}
export const steps: Step[] = [
  {
    when: 'Any working day, 9:00 am to 12:30 pm',
    title: 'Visit and ask everything',
    body: 'Walk through the classrooms while school is on. The admissions desk is the first room on the left after the gate. A visit takes about 40 minutes and needs no appointment, though booking one means somebody is free to walk with you.',
  },
  {
    when: 'By Saturday, 30 Jan 2027',
    title: 'Hand in the form',
    body: 'The form is two pages. Collect it from the desk or fill it there. The registration charge is ₹300, paid at the office, and is not adjusted against fees.',
    bring: 'The documents in the checklist below',
  },
  {
    when: 'Monday, 8 Feb to Saturday, 20 Feb 2027',
    title: 'A 20-minute meeting',
    body: 'Nursery to Class 2: a relaxed conversation with the child and both parents, no test. Classes 3 to 9: a 45-minute paper in English and Maths from the previous class, only to see where to begin, and then the conversation.',
  },
  {
    when: 'Within 5 working days of the meeting',
    title: 'You hear from us, either way',
    body: 'We phone every family, including those we cannot offer a seat. If the class is full, we tell you your number on the waiting list.',
  },
  {
    when: 'By Wednesday, 10 Mar 2027',
    title: 'Confirm the seat',
    body: 'Pay the admission fee, the refundable deposit and the first term at the office by cheque, bank transfer or UPI. The seat is held for 7 days from the offer.',
  },
  {
    when: 'Saturday, 27 Mar 2027, 10:00 am',
    title: 'Orientation, then the first day',
    body: 'Meet the class teacher, collect the diary and bus card, and see the classroom. The session begins on Thursday, 1 Apr 2027.',
  },
]

export const seats = [
  { cls: 'Nursery', age: '3 years', open: 48 },
  { cls: 'LKG', age: '4 years', open: 10 },
  { cls: 'UKG', age: '5 years', open: 6 },
  { cls: 'Class 1', age: '6 years', open: 12 },
  { cls: 'Class 2', age: '7 years', open: 5 },
  { cls: 'Class 3', age: '8 years', open: 4 },
  { cls: 'Class 4', age: '9 years', open: 4 },
  { cls: 'Class 5', age: '10 years', open: 6 },
  { cls: 'Class 6', age: '11 years', open: 16 },
  { cls: 'Class 7', age: '12 years', open: 3 },
  { cls: 'Class 8', age: '13 years', open: 3 },
  { cls: 'Class 9', age: '14 years', open: 8 },
  { cls: 'Class 10', age: '', open: 0 },
]

export type DocFor = 'all' | 'pre' | 'c1' | 'c2plus' | 'sibling'
export interface Doc {
  id: string
  label: string
  detail: string
  for: DocFor
}
export const documents: Doc[] = [
  { id: 'birth', label: 'Birth certificate', detail: 'One photocopy. Bring the original to be seen and returned.', for: 'all' },
  { id: 'photos', label: 'Photographs', detail: 'Four passport-size of the child, one of each parent or guardian.', for: 'all' },
  { id: 'address', label: 'Proof of address', detail: 'Any one: electricity bill, rent agreement or passport.', for: 'all' },
  { id: 'immun', label: 'Immunisation card', detail: 'A photocopy of the pages with the vaccination record.', for: 'pre' },
  { id: 'report', label: 'Last report card', detail: 'From the present school. A photocopy is enough.', for: 'c1' },
  { id: 'tc', label: 'Transfer certificate', detail: 'Can follow within 30 days of joining if the present school issues it late.', for: 'c2plus' },
  { id: 'medical', label: 'Medical note, if any', detail: 'Allergies, regular medicines or anything the class teacher should know.', for: 'all' },
  { id: 'sibling', label: 'Copy of the sibling’s ID card', detail: 'Only if you are claiming the sibling concession.', for: 'sibling' },
]

/* ───────────── Timetable ───────────── */

export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
export type TtGroup = 'pre' | 'p12' | 'p35' | 'mid' | 'sec'
export function ttGroupOf(i: number): TtGroup {
  if (i <= 2) return 'pre'
  if (i <= 4) return 'p12'
  if (i <= 7) return 'p35'
  if (i <= 10) return 'mid'
  return 'sec'
}
const firstOfGroup: Record<TtGroup, number> = { pre: 0, p12: 3, p35: 5, mid: 8, sec: 11 }

interface Slot {
  from: string
  to: string
  fixed?: string // assembly, breaks
}
const mainSlots: Slot[] = [
  { from: '7:40', to: '8:00', fixed: 'Assembly' },
  { from: '8:00', to: '8:40' },
  { from: '8:40', to: '9:20' },
  { from: '9:20', to: '10:00' },
  { from: '10:00', to: '10:15', fixed: 'Short break' },
  { from: '10:15', to: '10:55' },
  { from: '10:55', to: '11:35' },
  { from: '11:35', to: '12:05', fixed: 'Lunch' },
  { from: '12:05', to: '12:45' },
  { from: '12:45', to: '1:20' },
  { from: '1:20', to: '1:50' },
]
const preSlots: Slot[] = [
  { from: '8:00', to: '8:20', fixed: 'Circle time' },
  { from: '8:20', to: '8:55' },
  { from: '8:55', to: '9:30' },
  { from: '9:30', to: '9:55', fixed: 'Snack and play' },
  { from: '9:55', to: '10:30' },
  { from: '10:30', to: '11:05' },
  { from: '11:05', to: '11:40' },
  { from: '11:40', to: '12:10', fixed: 'Story and pack-up' },
]
const eveningSlots: Slot[] = [
  { from: '4:30', to: '4:45', fixed: 'Doubt desk' },
  { from: '4:45', to: '5:45' },
  { from: '5:45', to: '5:55', fixed: 'Break' },
  { from: '5:55', to: '6:55' },
]

const weekdays: Record<TtGroup, string[][]> = {
  pre: [
    ['Phonics', 'Numbers', 'Art and colour', 'Rhymes', 'Outdoor play'],
    ['Numbers', 'Akshar (Hindi sounds)', 'Clay and blocks', 'Music', 'Outdoor play'],
    ['Phonics', 'Numbers', 'Story time', 'Free drawing', 'Sand and water'],
    ['Akshar (Hindi sounds)', 'Phonics', 'Numbers', 'Dance', 'Outdoor play'],
    ['Numbers', 'Phonics', 'Show and tell', 'Puppet theatre', 'Garden time'],
  ],
  p12: [
    ['English', 'Maths', 'Hindi', 'EVS', 'Art and craft', 'Games', 'Reading', 'Rhymes and music'],
    ['Maths', 'English', 'EVS', 'Hindi', 'Games', 'Computer', 'Handwriting', 'Story hour'],
    ['Hindi', 'Maths', 'English', 'EVS', 'Music', 'Library', 'Art and craft', 'Games'],
    ['English', 'Hindi', 'Maths', 'Games', 'EVS', 'Dance', 'Maths practice', 'Class time'],
    ['Maths', 'EVS', 'English', 'Hindi', 'Yoga', 'Art and craft', 'Spellings', 'Show and tell'],
  ],
  p35: [
    ['Maths', 'English', 'Science', 'Hindi', 'Social Studies', 'Computer', 'Games', 'Reading'],
    ['English', 'Maths', 'Hindi', 'Science', 'Art and craft', 'Social Studies', 'Library', 'Music'],
    ['Hindi', 'Science', 'Maths', 'English', 'Games', 'General knowledge', 'Maths practice', 'Dance'],
    ['Maths', 'Social Studies', 'English', 'Hindi', 'Science', 'Yoga', 'Computer', 'Class time'],
    ['Science', 'Maths', 'English', 'Social Studies', 'Hindi', 'Art and craft', 'Games', 'Clubs'],
  ],
  mid: [
    ['Maths', 'Science', 'English', 'Social Science', 'Hindi', 'Sanskrit', 'Computer', 'Games'],
    ['Science', 'Maths', 'Hindi', 'English', 'Social Science', 'Art', 'Sanskrit', 'Library'],
    ['English', 'Maths', 'Science', 'Sanskrit', 'Hindi', 'Social Science', 'Games', 'Maths practice'],
    ['Maths', 'English', 'Social Science', 'Science lab', 'Science lab', 'Hindi', 'Computer', 'Yoga'],
    ['Hindi', 'Science', 'Maths', 'Social Science', 'English', 'Sanskrit', 'Games', 'Clubs'],
  ],
  sec: [
    ['Maths', 'Physics', 'English', 'Social Science', 'Hindi', 'Chemistry', 'Computer', 'Games'],
    ['Chemistry', 'Maths', 'Biology', 'English', 'Social Science', 'Hindi', 'Maths practice', 'Library'],
    ['Physics', 'Maths', 'English', 'Hindi', 'Biology', 'Social Science', 'Games', 'Computer'],
    ['Maths', 'Science lab', 'Science lab', 'English', 'Social Science', 'Hindi', 'Chemistry', 'Yoga'],
    ['Biology', 'Maths', 'Social Science', 'English', 'Physics', 'Hindi', 'Games', 'Clubs'],
  ],
}
const saturdays: Record<Exclude<TtGroup, 'pre'>, string[]> = {
  p12: ['Class teacher time', 'Art club', 'Games', 'Story and library', 'Music'],
  p35: ['Class teacher time', 'Clubs', 'Games', 'Library', 'Weekly quiz'],
  mid: ['Class teacher time', 'Clubs', 'Sports', 'Library', 'Weekly test'],
  sec: ['Class teacher time', 'Clubs', 'Sports', 'Library', 'Weekly test'],
}
const evenings: Record<'mid' | 'sec', string[][]> = {
  mid: [
    ['Maths', 'Science'],
    ['English', 'Maths'],
    ['Science', 'Maths'],
    ['Maths', 'English'],
    ['Science', 'Maths'],
    ['Weekly test', 'Test discussion'],
  ],
  sec: [
    ['Maths', 'Physics'],
    ['Chemistry', 'Maths'],
    ['Biology', 'English'],
    ['Maths', 'Physics'],
    ['Chemistry', 'Maths'],
    ['Weekly test', 'Test discussion'],
  ],
}

export interface Row {
  time: string
  fixed?: string
  /** One entry per day, Monday first; '' means no class in that slot on that day. */
  cells: string[]
}
function span(s: Slot, pm = false): string {
  return `${s.from}–${s.to}${pm ? ' pm' : ''}`
}

/** The week for one class. Classes in the same stage share subjects but not the same order of days. */
export function weekFor(classIndex: number): { rows: Row[]; saturday: boolean; ends: string } {
  const g = ttGroupOf(classIndex)
  const k = classIndex - firstOfGroup[g]
  const slots = g === 'pre' ? preSlots : mainSlots
  const rows: Row[] = []
  let p = 0
  for (const s of slots) {
    if (s.fixed) {
      rows.push({ time: span(s), fixed: s.fixed, cells: [] })
      continue
    }
    const cells: string[] = []
    for (let d = 0; d < 5; d++) cells.push(weekdays[g][(d + k) % 5][p])
    if (g !== 'pre') cells.push(p < 5 ? saturdays[g][p] : '')
    rows.push({ time: span(s), cells })
    p++
  }
  return { rows, saturday: g !== 'pre', ends: g === 'pre' ? '12:10 pm' : '1:50 pm' }
}
export function eveningFor(classIndex: number): Row[] | null {
  const g = ttGroupOf(classIndex)
  if (g !== 'mid' && g !== 'sec') return null
  const k = classIndex - firstOfGroup[g]
  let p = 0
  return eveningSlots.map((s) => {
    if (s.fixed) return { time: span(s, true), fixed: s.fixed, cells: [] }
    const cells: string[] = []
    for (let d = 0; d < 5; d++) cells.push(evenings[g][(d + k) % 5][p])
    cells.push(evenings[g][5][p])
    p++
    return { time: span(s, true), cells }
  })
}

/* ───────────── Calendar 2027–28 ───────────── */

export type EventKind = 'term' | 'holiday' | 'exam' | 'parents' | 'event'
export interface CalEvent {
  date: string // as shown
  sort: string // yyyy-mm-dd of the first day
  title: string
  note?: string
  kind: EventKind
}
export const kinds: { id: EventKind | 'all'; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'holiday', label: 'Holidays' },
  { id: 'exam', label: 'Tests and exams' },
  { id: 'parents', label: 'Parent meetings' },
  { id: 'event', label: 'Events' },
]
export const calendar: CalEvent[] = [
  { date: '27 Mar 2027', sort: '2027-03-27', title: 'Orientation for new families', note: '10:00 am, in the child’s classroom', kind: 'parents' },
  { date: '1 Apr 2027', sort: '2027-04-01', title: 'Session 2027–28 begins', note: 'Term 1 fees are due by 10 Apr', kind: 'term' },
  { date: '15 May 2027', sort: '2027-05-15', title: 'Parent–teacher meeting', note: '8:30 to 11:30 am', kind: 'parents' },
  { date: '22 May – 30 Jun 2027', sort: '2027-05-22', title: 'Summer break', note: 'School reopens on Thursday, 1 Jul', kind: 'holiday' },
  { date: '26 – 31 Jul 2027', sort: '2027-07-26', title: 'First periodic test', note: 'Classes 3 to 10, one paper a day', kind: 'exam' },
  { date: '1 Aug 2027', sort: '2027-08-01', title: 'Term 2 begins', note: 'Fees are due by 10 Aug', kind: 'term' },
  { date: '15 Aug 2027', sort: '2027-08-15', title: 'Independence Day', note: 'Flag hoisting at 8:00 am, then home', kind: 'event' },
  { date: '13 – 25 Sep 2027', sort: '2027-09-13', title: 'Half-yearly examination', note: 'Classes 1 to 10', kind: 'exam' },
  { date: '2 Oct 2027', sort: '2027-10-02', title: 'Parent–teacher meeting and half-yearly reports', note: '8:30 to 11:30 am', kind: 'parents' },
  { date: '7 – 10 Oct 2027', sort: '2027-10-07', title: 'Dussehra break', kind: 'holiday' },
  { date: '27 Oct – 1 Nov 2027', sort: '2027-10-27', title: 'Diwali break', note: 'School reopens on Tuesday, 2 Nov', kind: 'holiday' },
  { date: '20 Nov 2027', sort: '2027-11-20', title: 'Sports day', note: 'On the school ground, parents welcome from 9:00 am', kind: 'event' },
  { date: '1 Dec 2027', sort: '2027-12-01', title: 'Term 3 begins', note: 'Fees are due by 10 Dec', kind: 'term' },
  { date: '6 – 11 Dec 2027', sort: '2027-12-06', title: 'Second periodic test', note: 'Classes 3 to 10', kind: 'exam' },
  { date: '18 Dec 2027', sort: '2027-12-18', title: 'Chhaon, the annual evening', note: 'Music, plays and the art room open to families, 4:00 pm', kind: 'event' },
  { date: '1 – 10 Jan 2028', sort: '2028-01-01', title: 'Winter break', note: 'School reopens on Tuesday, 11 Jan', kind: 'holiday' },
  { date: '26 Jan 2028', sort: '2028-01-26', title: 'Republic Day', note: 'Assembly at 8:00 am', kind: 'event' },
  { date: '21 Feb – 4 Mar 2028', sort: '2028-02-21', title: 'Annual examination', note: 'Classes 1 to 9', kind: 'exam' },
  { date: '18 Mar 2028', sort: '2028-03-18', title: 'Report cards and parent–teacher meeting', note: '8:30 to 11:30 am', kind: 'parents' },
  { date: '19 – 31 Mar 2028', sort: '2028-03-19', title: 'Session break', note: 'The new session begins on Saturday, 1 Apr', kind: 'holiday' },
]

/* ───────────── Coaching ───────────── */

export const coaching = {
  hours: '4:30 to 7:00 pm, Monday to Saturday',
  batch: 18,
  evening: [
    { t: '4:30 pm', what: 'Doubt desk', body: 'Fifteen minutes with the teacher for yesterday’s homework, before anything new is started.' },
    { t: '4:45 pm', what: 'First session', body: 'One subject for a full hour: the idea, worked examples, then problems done in the room.' },
    { t: '5:45 pm', what: 'Break', body: 'Ten minutes. Tea and biscuits are on the school.' },
    { t: '5:55 pm', what: 'Second session', body: 'The second subject of the day. Homework is small: six to eight problems.' },
    { t: '7:00 pm', what: 'Home', body: 'The evening bus covers Zones A and B. A guard stays at the gate until the last child has left.' },
  ],
}
