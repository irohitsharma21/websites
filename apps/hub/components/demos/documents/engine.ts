// A small, real retrieval engine that runs in the browser: split into passages, tokenise, stem, score with BM25,
// then build the answer from the best lines of the best passages. No model is called and nothing leaves the page.

export const COMPANY = 'Teen Baje Couriers'

export type Doc = { code: string; title: string; tone: string; pages: { head: string; lines: string[] }[][] }
export type Passage = { id: string; doc: number; page: number; head: string; lines: string[] }
export type Scored = { p: Passage; score: number; pct: number }
export type AnswerLine = { text: string; doc: number; page: number; pid: string; line: number }
export type Result = { q: string; terms: string[]; ranked: Scored[]; pulled: Scored[]; answer: AnswerLine[]; found: boolean; coverage: number }

export const DOCS: Doc[] = [
  {
    code: 'RF',
    title: 'Refunds & Claims',
    tone: '#ffb52e',
    pages: [
      [
        { head: 'Lost parcel', lines: ['If a parcel is lost, we refund the full delivery charge and the declared value, up to ₹5,000.', 'For a parcel declared above ₹5,000, the extra amount is paid only if you bought Safe Cover at booking.', 'A parcel counts as lost when it has had no scan for 10 days.'] },
        { head: 'Damaged parcel', lines: ['Report damage within 48 hours of delivery, with two photographs of the box and the item.', 'We then pay for the damage: the repair cost or the declared value, whichever is lower.', 'Glass, liquids and plants travel at the sender’s risk unless we packed them at our counter.'] },
      ],
      [
        { head: 'Late delivery', lines: ['If an Express parcel arrives late, after the promised day, we refund 50% of the delivery charge.', 'Standard parcels have no late refund.', 'A delay caused by a wrong address, a closed shop or heavy rain is not counted.'] },
        { head: 'How refunds are paid', lines: ['An approved refund goes back to the original payment method within 7 working days.', 'Cash bookings are refunded by bank transfer.', 'Raise a claim from the tracking page or at any counter, with your tracking number.'] },
      ],
    ],
  },
  {
    code: 'PR',
    title: 'Price Sheet 2026',
    tone: '#f08a4b',
    pages: [
      [
        { head: 'Standard, within the city', lines: ['Standard delivery within the city costs ₹60 for a parcel up to 1 kg.', 'Each extra kilogram costs ₹15.', 'Standard parcels are delivered in 2 to 3 working days.'] },
        { head: 'Express, within the city', lines: ['Express delivery within the city costs ₹110 for a parcel up to 1 kg.', 'Each extra kilogram costs ₹25.', 'An Express parcel booked before 3 pm is delivered the same day.'] },
      ],
      [
        { head: 'Between cities', lines: ['Between cities, Standard delivery costs ₹140 for a parcel up to 1 kg, and ₹40 for each extra kilogram.', 'Between-city parcels take 3 to 5 working days.', 'There is no Express service between cities.'] },
        { head: 'Extras', lines: ['Safe Cover costs 2% of the declared value, with a minimum of ₹30.', 'Cash on delivery adds ₹35 to each parcel.', 'Pickup from your door is free for 3 or more parcels; otherwise it costs ₹20.'] },
      ],
      [{ head: 'Business accounts', lines: ['A shop that sends more than 100 parcels a month gets 12% off every rate.', 'Bills are raised on the 1st of each month and are due within 15 days.'] }],
    ],
  },
  {
    code: 'AR',
    title: 'Areas & Timings',
    tone: '#8fb8e6',
    pages: [
      [
        { head: 'Delivery areas', lines: ['We pick up and deliver in Indore, Ujjain, Dewas and Pithampur.', 'Between-city parcels go to Bhopal, Jabalpur and Gwalior.'] },
        { head: 'Counter timings', lines: ['Counters are open from 9 am to 8 pm, Monday to Saturday.', 'On Sunday only the main counter in Indore is open, from 10 am to 2 pm.', 'All counters are closed on Holi, Diwali and Republic Day.'] },
      ],
      [
        { head: 'Size and weight limits', lines: ['The heaviest single parcel we carry is 30 kg.', 'No side of a parcel may be longer than 120 cm.', 'Heavier loads need a business booking made a day ahead.'] },
        { head: 'What we do not carry', lines: ['We do not carry cash, jewellery, gas cylinders, fireworks or live animals.', 'Medicines that must stay cold are not accepted.'] },
        { head: 'Delivery attempts', lines: ['We try to deliver a parcel 3 times.', 'After the third attempt it waits at the nearest counter for 7 days.', 'After that it returns to the sender, at the sender’s cost.'] },
      ],
    ],
  },
  {
    code: 'HR',
    title: 'Staff Leave Policy',
    tone: '#b7d48a',
    pages: [
      [
        { head: 'Paid leave and sick leave', lines: ['Every full-time employee gets 18 days of paid leave a year, and 8 days of sick leave.', 'The leave year runs from 1 April to 31 March.', 'Up to 6 unused paid-leave days carry over to the next year.'] },
        { head: 'How to apply', lines: ['Apply for planned leave at least 5 days ahead, in the staff app.', 'Sick leave of more than 2 days needs a doctor’s note.', 'A rider who cannot come must tell the hub supervisor before 7 am.'] },
      ],
      [
        { head: 'Festival season', lines: ['No planned leave is approved between 15 October and 15 November, our busiest weeks.', 'Staff who work on Diwali day are paid double.'] },
        { head: 'New parents', lines: ['Mothers get 26 weeks of paid maternity leave.', 'Fathers get 10 days of paid leave, to be taken within 3 months of the birth.'] },
      ],
    ],
  },
  {
    code: 'PK',
    title: 'Packing & Tracking',
    tone: '#d9a78c',
    pages: [
      [
        { head: 'Packing a parcel', lines: ['Use a box with at least 5 cm of padding on every side.', 'Tape every seam twice.', 'Write the receiver’s phone number on two sides of the box.'] },
        { head: 'Fragile items', lines: ['We pack fragile items for you at any counter for ₹40 a box.', 'Mark the box FRAGILE on the top and on one side.'] },
      ],
      [
        { head: 'Tracking', lines: ['Every parcel gets a 10-digit tracking number by SMS.', 'The scan updates at pickup, at the hub, when the parcel is out for delivery, and at delivery.'] },
        { head: 'Receiving a parcel', lines: ['The receiver must show the 4-digit code sent to their phone to collect a parcel.', 'If the receiver is away, a neighbour can collect it with the same code.'] },
      ],
    ],
  },
]

export const PASSAGES: Passage[] = DOCS.flatMap((d, di) =>
  d.pages.flatMap((pg, pi) => pg.map((x, xi) => ({ id: `${d.code}-${pi + 1}-${xi + 1}`, doc: di, page: pi + 1, head: x.head, lines: x.lines }))),
)

const STOP = new Set(
  'a an the is are was were be been do does did i you we my your our it its to of in on at for and or if with by from as can could will would should shall what when which who whom how many there this that these those any some have has had get gets got me us am not no so than then per up out about after before into need want please tell know now just also very too here they them their he she his her one may might must only each every all more most made make take taken go goes come comes thing things happen happens way ok hi hello thanks someone something anything kindly actually really went gone whats im ive dont does today'.split(' '),
)

const PHRASES: [RegExp, string][] = [
  [/how much/g, ' cost '],
  [/same[- ]day/g, ' express '],
  [/cash on delivery/g, ' cod '],
  [/pick(ed|s)? up/g, ' pickup '],
  [/money back/g, ' refund '],
  [/time off|days? off/g, ' leave '],
  [/% off/g, ' discount '],
  [/between[- ]cit(y|ies)|another city|other cit(y|ies)|outstation|inter[- ]?city/g, ' intercity '],
  [/within the city|in the city|inside the city|local(ly)?/g, ' incity '],
  [/not (carry|accepted|allowed)/g, ' banned '],
]

function stem(w: string): string {
  if (w.length > 4 && w.endsWith('ies')) w = w.slice(0, -3) + 'y'
  else if (w.length > 4 && w.endsWith('ied')) w = w.slice(0, -3) + 'y'
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1)
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3)
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2)
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1)
  return w
}

// Words that mean the same thing here are folded into one.
const GROUPS: string[][] = [
  ['cost', 'price', 'charge', 'rate', 'fee', 'tariff', 'expensive', 'pricing'],
  ['refund', 'compensation', 'reimburse', 'reimbursement', 'compensate'],
  ['lost', 'missing', 'lose', 'vanished', 'disappeared', 'misplaced'],
  ['damage', 'broken', 'break', 'breaks', 'broke', 'cracked', 'smashed', 'damaged', 'spoiled'],
  ['late', 'delay', 'delayed'],
  ['leave', 'holiday', 'vacation'],
  ['open', 'timing', 'hour', 'shut', 'timings'],
  ['send', 'ship', 'courier', 'dispatch', 'shipping'],
  ['weight', 'heavy', 'heaviest', 'weigh', 'heavier'],
  ['kg', 'kilo', 'kilogram'],
  ['fragile', 'glass', 'breakable', 'delicate'],
  ['sick', 'ill', 'unwell'],
  ['staff', 'employee', 'worker', 'team'],
  ['maternity', 'pregnant', 'pregnancy', 'mother', 'mom'],
  ['father', 'paternity', 'dad'],
  ['cover', 'insurance', 'insure', 'insured'],
  ['track', 'trace', 'tracking'],
  ['express', 'fast', 'quick', 'urgent', 'fastest'],
  ['standard', 'normal', 'regular', 'ordinary'],
  ['discount', 'bulk', 'wholesale'],
  ['area', 'where', 'place', 'location', 'town'],
  ['limit', 'maximum', 'max', 'biggest', 'largest'],
  ['business', 'shop', 'store'],
  ['attempt', 'try', 'tried', 'retry'],
  ['size', 'long', 'longer', 'length', 'big'],
  ['banned', 'prohibited', 'forbidden', 'restricted', 'allowed'],
  ['deliver', 'delivery'],
  ['claim', 'report', 'complain', 'complaint'],
  ['pay', 'paid', 'payment'],
  ['bill', 'invoice'],
  ['receiver', 'recipient', 'receive', 'receiving', 'collect'],
  ['pack', 'packing', 'wrap'],
  ['parcel', 'package', 'packet', 'shipment', 'consignment'],
  ['door', 'home', 'doorstep', 'house'],
  ['away', 'nobody', 'absent', 'unavailable'],
]
const SYN = new Map<string, string>()
for (const g of GROUPS) for (const w of g) SYN.set(stem(w), g[0])

export function tokens(text: string): string[] {
  let t = text.toLowerCase().replace(/[’']/g, '')
  for (const [re, to] of PHRASES) t = t.replace(re, to)
  const out: string[] = []
  for (const raw of t.split(/[^a-z0-9]+/)) {
    if (!raw || STOP.has(raw) || /^\d+$/.test(raw)) continue
    const st = stem(raw)
    if (STOP.has(st)) continue
    out.push(SYN.get(st) ?? st)
  }
  return out
}

type Row = { p: Passage; tf: Map<string, number>; len: number; lines: Set<string>[]; head: Set<string> }
const INDEX: Row[] = PASSAGES.map((p) => {
  const head = tokens(p.head)
  const title = tokens(DOCS[p.doc].title)
  const lines = p.lines.map((l) => new Set(tokens(l)))
  const all = [...head, ...head, ...title, ...p.lines.flatMap((l) => tokens(l))]
  const tf = new Map<string, number>()
  for (const w of all) tf.set(w, (tf.get(w) ?? 0) + 1)
  return { p, tf, len: all.length, lines, head: new Set(head) }
})
const N = INDEX.length
const AVG = INDEX.reduce((a, r) => a + r.len, 0) / N
const DF = new Map<string, number>()
for (const r of INDEX) for (const w of r.tf.keys()) DF.set(w, (DF.get(w) ?? 0) + 1)
const idf = (w: string) => Math.log(1 + (N - (DF.get(w) ?? 0) + 0.5) / ((DF.get(w) ?? 0) + 0.5))
const K1 = 1.4
const B = 0.6

function bm25(r: Row, terms: string[]): number {
  let s = 0
  for (const w of terms) {
    const f = r.tf.get(w)
    if (!f) continue
    s += (idf(w) * f * (K1 + 1)) / (f + K1 * (1 - B + (B * r.len) / AVG))
  }
  return s
}

export const MIN_SCORE = 1.6
export const MIN_COVERAGE = 0.6

export function ask(q: string): Result {
  const terms = [...new Set(tokens(q))]
  const scored = INDEX.map((r) => ({ r, score: bm25(r, terms) })).sort((a, b) => b.score - a.score)
  const top = scored[0]?.score ?? 0
  const ranked: Scored[] = scored.map((x) => ({ p: x.r.p, score: x.score, pct: top > 0 ? x.score / top : 0 }))
  const best = scored.filter((x) => x.score > 0 && x.score >= top * 0.5).slice(0, 3)
  // How much of the question (weighted by how rare each word is) the pulled passages actually cover.
  const total = terms.reduce((a, w) => a + idf(w), 0)
  const hit = terms.filter((w) => best.some((x) => x.r.tf.has(w))).reduce((a, w) => a + idf(w), 0)
  const coverage = total > 0 ? hit / total : 0
  const found = terms.length > 0 && top >= MIN_SCORE && coverage >= MIN_COVERAGE
  const answer: AnswerLine[] = []
  if (found) {
    const lineScore = (r: Row, i: number) => terms.filter((w) => r.lines[i].has(w)).reduce((a, w) => a + idf(w), 0)
    let lead = 0
    let leadWords = new Set<string>()
    best.forEach((x, bi) => {
      const ls = x.r.p.lines.map((_, i) => ({ i, s: lineScore(x.r, i) })).sort((a, b) => b.s - a.s || a.i - b.i)
      if (bi === 0) {
        lead = ls[0].s
        leadWords = new Set(terms.filter((w) => x.r.lines[ls[0].i].has(w)))
        const keep = ls.filter((l, k) => k === 0 || (k === 1 && l.s > 0 && l.s >= lead * 0.5)).sort((a, b) => a.i - b.i)
        for (const l of keep) answer.push({ text: x.r.p.lines[l.i], doc: x.r.p.doc, page: x.r.p.page, pid: x.r.p.id, line: l.i })
      } else if (answer.length < 3 && x.score >= top * 0.6) {
        // a line from another passage is added only if it shares the words the leading line answered with
        const shared = (i: number) => terms.filter((w) => leadWords.has(w) && x.r.lines[i].has(w)).reduce((a, w) => a + idf(w), 0)
        const alt = x.r.p.lines.map((_, i) => ({ i, s: shared(i) })).sort((a, b) => b.s - a.s || a.i - b.i)[0]
        if (alt.s > 0 && alt.s >= lead * 0.7) answer.push({ text: x.r.p.lines[alt.i], doc: x.r.p.doc, page: x.r.p.page, pid: x.r.p.id, line: alt.i })
      }
    })
  }
  const pulled = found ? ranked.slice(0, best.length) : []
  return { q, terms, ranked, pulled, answer, found, coverage }
}

export const SUGGESTED = [
  'My parcel arrived broken. What do I do?',
  'How much is same-day delivery in the city?',
  'How many sick days do staff get?',
  'Are you open on Sunday?',
  'What does Safe Cover cost, and when do I need it?',
  'Do you deliver to Dubai?',
]
