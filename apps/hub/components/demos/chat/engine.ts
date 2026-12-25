// The whole "assistant" of the chat demo: a fixed set of answers and a small order flow.
// Nothing here calls a model or the network. The shop is made up.

export const SHOP = {
  name: 'Do Taar Mithai',
  short: 'DT',
  hours: '9 am to 9 pm, all seven days',
  address: 'Shop 7, Halwai Gali, near the old clock tower',
}

export interface Item {
  id: string
  name: string
  perKg: number
  re: RegExp
}
export const ITEMS: Item[] = [
  { id: 'kaju', name: 'Kaju katli', perKg: 1100, re: /kaju|katli|barfi/ },
  { id: 'besan', name: 'Besan laddu', perKg: 520, re: /besan/ },
  { id: 'moti', name: 'Motichoor laddu', perKg: 560, re: /motichoor|motichur|moti choor|boondi|laddu|ladoo|laddoo/ },
  { id: 'gulab', name: 'Gulab jamun', perKg: 480, re: /gulab|jamun/ },
  { id: 'milk', name: 'Milk cake', perKg: 640, re: /milk ?cake|kalakand/ },
]
const QTYS = [
  { g: 250, label: '250 g', re: /\b250\b|\bpav\b|quarter/ },
  { g: 500, label: '500 g', re: /\b500\b|half|aadha|adha/ },
  { g: 1000, label: '1 kg', re: /\b(1|one|ek)\s?(kg|kilo)|\bkilo\b|\bkg\b/ },
]

export const rupees = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

export interface Order {
  no: string
  item: string
  qty: string
  amount: string
  day: string
  time: string
  name: string
  status: 'new' | 'changed' | 'cancelled'
}
export interface Bubble {
  who: 'a' | 'c' | 'sys'
  text?: string
  prices?: boolean
  card?: Order
  cardTitle?: string
}
export type BoardEvent =
  | { type: 'answered'; label: string }
  | { type: 'order'; order: Order }
  | { type: 'changed'; order: Order }
  | { type: 'cancelled'; order: Order }
  | { type: 'handed'; on: boolean }
  | { type: 'missed'; text: string }

type Step = 'idle' | 'item' | 'qty' | 'day' | 'time' | 'name' | 'cancel' | 'handed'
export interface Ctx {
  step: Step
  changing: boolean
  draft: { item?: Item; g?: number; qty?: string; day?: string; dayOffset?: number; time?: string }
  order: Order | null
  count: number
}
export const startCtx = (): Ctx => ({ step: 'idle', changing: false, draft: {}, order: null, count: 100 })

export const GREETING = `Namaste! This is ${SHOP.name}. I am the shop's automated assistant. Ask me about timings, prices, or order a box for pickup. English ya Hinglish, dono chalega.`
export const START_CHIPS = ['Order a box', 'Price list', 'Kab tak khule ho?', 'Where is the shop?', 'Talk to a person']

const norm = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\s:.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const RE = {
  human: /person|human|staff|owner|insaan|aadmi|kisi se baat|baat kar|baat karni|agent|someone|real|manager|call me|complain/,
  cancel: /cancel|radd|nahi chahiye|hata do|drop it|mat bhej/,
  change: /change|badal|reschedule|shift|edit|different time|different day|move it/,
  order: /order|book|pack|chahiye|buy|kharid|lena|leni|mangwa/,
  hours: /timing|hours|\bopen|close|khul|\bband\b|baje|kab tak|kab se|sunday|what time/,
  price: /price|rate|cost|kitne|kitna|daam|how much|menu|list|bhav|charges/,
  address: /address|where|location|kahan|kaha|\bpata\b|map|direction|reach|landmark/,
  pay: /pay|upi|card|cash|advance|paisa|payment/,
  hi: /^(hi|hii|hello|hey|namaste|namaskar|hlo|good (morning|evening|afternoon))\b/,
  thanks: /thank|shukriya|dhanyavad|thx|great|badhiya/,
  yes: /\b(yes|haan|han|ha|ji|sure|ok|okay|kar do|confirm)\b/,
  no: /\b(no|nahi|nahin|keep|mat|rehne)\b/,
  back: /back|assistant|bot|wapas/,
}

const findItem = (t: string) => ITEMS.find((i) => i.re.test(t))
const findQty = (t: string) => QTYS.find((q) => q.re.test(t))

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const dayLabel = (offset: number, now: Date) => {
  const d = new Date(now)
  d.setDate(d.getDate() + offset)
  const date = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
  return offset === 0 ? `Today, ${date}` : offset === 1 ? `Tomorrow, ${date}` : date
}
function findDay(t: string, now: Date): number | null {
  if (/day after|parso/.test(t)) return 2
  if (/today|aaj|abhi/.test(t)) return 0
  if (/tomorrow|\bkal\b|tmrw/.test(t)) return 1
  for (let i = 0; i < 7; i++) {
    if (t.includes(DAYS[i]) || new RegExp(`\\b${DAYS[i].slice(0, 3)}\\b`).test(t)) return (i - now.getDay() + 7) % 7
  }
  return null
}
/** Minutes after midnight, or null. "5", "5 pm", "5:30", "shaam 5 baje", "11 am". */
function findTime(t: string): number | null {
  const m = t.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m|p\.m|baje)?/)
  if (!m) return null
  let h = Number(m[1])
  const min = m[2] ? Number(m[2]) : 0
  if (h > 23 || min > 59) return null
  const mer = m[3] ?? ''
  if (/pm|p\.m/.test(mer) || /shaam|sham|evening|raat|dopahar|afternoon/.test(t)) {
    if (h < 12) h += 12
  } else if (/am|a\.m/.test(mer) || /subah|morning/.test(t)) {
    if (h === 12) h = 0
  } else if (h >= 1 && h <= 8) h += 12
  return h * 60 + min
}
const timeLabel = (mins: number) => {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${((h + 11) % 12) + 1}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`
}
const OPEN = 9 * 60
const LAST = 20 * 60 + 30

function cleanName(raw: string): string | null {
  const n = raw
    .replace(/^(my name is|mera naam|naam|name|i am|i'm|this is|main)\s+/i, '')
    .replace(/\s+(hai|hoon|hu)\.?$/i, '')
    .replace(/[^\p{L}\s.'-]/gu, '')
    .trim()
  if (n.length < 2 || n.length > 30) return null
  return n.replace(/\b\p{L}/gu, (c) => c.toUpperCase())
}

export interface Turn {
  ctx: Ctx
  replies: Bubble[]
  chips: string[]
  events: BoardEvent[]
}

const IDLE_CHIPS = (c: Ctx) =>
  c.order && c.order.status !== 'cancelled' ? ['Change the time', 'Cancel my order', 'Price list', 'Talk to a person'] : START_CHIPS

function prompt(c: Ctx, now: Date): { text: string; chips: string[] } {
  const d = c.draft
  switch (c.step) {
    case 'item':
      return { text: 'Which sweet should I pack?', chips: ITEMS.map((i) => i.name) }
    case 'qty':
      return { text: `${d.item!.name} is ${rupees(d.item!.perKg)} a kg. How much?`, chips: QTYS.map((q) => q.label) }
    case 'day': {
      const late = now.getHours() * 60 + now.getMinutes() > LAST - 30
      return { text: 'Which day will you pick it up?', chips: [...(late ? [] : ['Today']), 'Tomorrow', 'Day after'] }
    }
    case 'time':
      return { text: `What time on ${d.day}? We are open ${SHOP.hours.split(',')[0]}.`, chips: ['11 am', '1 pm', '4 pm', '6 pm', '8 pm'] }
    case 'name':
      return { text: 'Last thing: what name should I write on the box?', chips: [] }
    default:
      return { text: '', chips: IDLE_CHIPS(c) }
  }
}

/** One turn of the conversation. Pure: same input, same answer. */
export function respond(input: string, prev: Ctx, now: Date): Turn {
  const t = norm(input)
  const c: Ctx = { ...prev, draft: { ...prev.draft } }
  const replies: Bubble[] = []
  const events: BoardEvent[] = []
  const say = (text: string, extra: Partial<Bubble> = {}) => replies.push({ who: 'a', text, ...extra })
  const done = (chips?: string[]): Turn => ({ ctx: c, replies, chips: chips ?? prompt(c, now).chips, events })
  const ask = () => {
    const p = prompt(c, now)
    say(p.text)
    return done(p.chips)
  }
  const live = c.order && c.order.status !== 'cancelled' ? c.order : null
  const inFlow = ['item', 'qty', 'day', 'time', 'name'].includes(c.step)

  // staff has the chat: the assistant stays quiet until it is handed back
  if (c.step === 'handed') {
    if (RE.back.test(t)) {
      c.step = 'idle'
      events.push({ type: 'handed', on: false })
      say('I am back. What else can I help with?')
      return done()
    }
    replies.push({ who: 'sys', text: 'The assistant stays quiet while staff has this chat. In this demo nobody is on the other side.' })
    return done(['Back to the assistant'])
  }

  if (RE.human.test(t)) {
    c.step = 'handed'
    c.draft = {}
    c.changing = false
    events.push({ type: 'handed', on: true })
    say('Sure. I have flagged this chat for the shop staff, with everything above, so you do not have to repeat it. They reply right here during shop hours.')
    replies.push({ who: 'sys', text: 'Handed to staff. Demo: nobody is on the other side, so bring the assistant back when you like.' })
    return done(['Back to the assistant'])
  }

  if (c.step === 'cancel') {
    if (RE.no.test(t) && !/cancel/.test(t)) {
      c.step = 'idle'
      say(`Okay, order ${live?.no} stays as it is.`)
      return done()
    }
    if (RE.yes.test(t) || RE.cancel.test(t)) {
      c.step = 'idle'
      if (live) {
        c.order = { ...live, status: 'cancelled' }
        events.push({ type: 'cancelled', order: c.order })
        say(`Done. Order ${live.no} is cancelled and the shop has been told. Nothing to pay.`)
      }
      return done()
    }
    say('Please say yes to cancel, or no to keep it.')
    return done(['Yes, cancel it', 'No, keep it'])
  }

  // filling the order, one answer at a time
  if (inFlow) {
    if (RE.cancel.test(t)) {
      const was = c.changing
      c.step = 'idle'
      c.draft = {}
      c.changing = false
      say(was ? `Okay, no change. Order ${live?.no} stays as it was.` : 'Okay, I have dropped that. Nothing was booked.')
      return done()
    }
    const item = findItem(t)
    const qty = findQty(t)
    if (c.step === 'item' && item) {
      c.draft.item = item
      c.step = 'qty'
      if (qty) {
        c.draft.g = qty.g
        c.draft.qty = qty.label
        c.step = 'day'
      }
      return ask()
    }
    if (c.step === 'qty' && qty) {
      c.draft.g = qty.g
      c.draft.qty = qty.label
      c.step = 'day'
      return ask()
    }
    if (c.step === 'day') {
      const off = findDay(t, now)
      if (off !== null) {
        if (off === 0 && now.getHours() * 60 + now.getMinutes() > LAST - 30) {
          say('Today is nearly over for pickups. Tomorrow or the day after?')
          return done(['Tomorrow', 'Day after'])
        }
        c.draft.dayOffset = off
        c.draft.day = dayLabel(off, now)
        c.step = 'time'
        return ask()
      }
    }
    if (c.step === 'time') {
      const mins = findTime(t)
      if (mins !== null) {
        if (mins < OPEN || mins > LAST) {
          say(`We are open ${SHOP.hours.split(',')[0]}, so pickup is between 9 am and 8:30 pm. What time suits you?`)
          return done(prompt(c, now).chips)
        }
        if (c.draft.dayOffset === 0 && mins <= now.getHours() * 60 + now.getMinutes()) {
          say('That time has already passed today. A later time?')
          return done(prompt(c, now).chips)
        }
        c.draft.time = timeLabel(mins)
        if (c.changing && live) {
          c.order = { ...live, day: c.draft.day!, time: c.draft.time, status: 'changed' }
          c.step = 'idle'
          c.changing = false
          c.draft = {}
          events.push({ type: 'changed', order: c.order })
          say('Changed. The shop sees the new time now.', { card: c.order, cardTitle: 'Order updated' })
          return done()
        }
        c.step = 'name'
        return ask()
      }
    }
    if (c.step === 'name' && !RE.price.test(t) && !RE.hours.test(t) && !RE.address.test(t)) {
      const name = cleanName(input)
      if (name) {
        const d = c.draft
        c.count += 1
        c.order = {
          no: `DT-${c.count}`,
          item: d.item!.name,
          qty: d.qty!,
          amount: rupees((d.item!.perKg * d.g!) / 1000),
          day: d.day!,
          time: d.time!,
          name,
          status: 'new',
        }
        c.step = 'idle'
        c.draft = {}
        events.push({ type: 'order', order: c.order })
        say(`Booked, ${name.split(' ')[0]}. Your box will be ready.`, { card: c.order, cardTitle: 'Order confirmed' })
        say('Pay at the counter when you collect. To change or cancel, just tell me here.')
        return done()
      }
      say('I did not catch the name. Please type just the name for the box.')
      return done([])
    }
    // a side question in the middle of an order: answer it, then carry on
    const side = quick(t)
    if (side) {
      replies.push(side.bubble)
      events.push({ type: 'answered', label: side.label })
      return ask()
    }
    say('Sorry, I did not get that.')
    return ask()
  }

  if (RE.cancel.test(t)) {
    if (!live) {
      say('There is no order in this chat to cancel. Want to place one?')
      return done(['Order a box', 'Price list'])
    }
    c.step = 'cancel'
    say(`Cancel order ${live.no}: ${live.qty} ${live.item}, ${live.day} at ${live.time}?`)
    return done(['Yes, cancel it', 'No, keep it'])
  }
  if (RE.change.test(t)) {
    if (!live) {
      say('There is no order in this chat yet, so nothing to change. Want to place one?')
      return done(['Order a box', 'Price list'])
    }
    c.step = 'day'
    c.changing = true
    c.draft = {}
    say(`Sure, let us move order ${live.no}.`)
    return ask()
  }

  const item = findItem(t)
  const qty = findQty(t)
  const asksPrice = RE.price.test(t)
  if (RE.order.test(t) || (item && !asksPrice && /want|need|de do|dena|bhej|\bkg\b|kilo|\d/.test(t))) {
    if (live) {
      say(`You already have order ${live.no} in this chat. In this demo I keep one order at a time. You can change or cancel it.`)
      return done()
    }
    c.draft = {}
    c.step = 'item'
    if (item) {
      c.draft.item = item
      c.step = 'qty'
      if (qty) {
        c.draft.g = qty.g
        c.draft.qty = qty.label
        c.step = 'day'
      }
    }
    return ask()
  }

  const q = quick(t)
  if (q) {
    replies.push(q.bubble)
    events.push({ type: 'answered', label: q.label })
    return done(q.chips ?? IDLE_CHIPS(c))
  }
  if (RE.hi.test(t)) {
    say('Namaste! Tell me what you need: timings, prices, or an order for pickup.')
    return done()
  }
  if (RE.thanks.test(t)) {
    say('Happy to help. Anything else?')
    return done()
  }
  events.push({ type: 'missed', text: input })
  say('I do not know that one, and I will not guess. I only know this shop’s timings, address, prices and orders. I can pass you to the shop staff if you like.')
  return done(['Talk to a person', 'Price list', 'Order a box'])
}

/** The fixed answers: timings, address, prices, payment. */
function quick(t: string): { bubble: Bubble; label: string; chips?: string[] } | null {
  const item = findItem(t)
  if (RE.hours.test(t) && !/kitne ka|kitne ki|price|rate/.test(t))
    return { label: 'Opening hours', bubble: { who: 'a', text: `We are open ${SHOP.hours}. Roz subah 9 se raat 9 baje tak.` } }
  if (RE.price.test(t) || (item && /\?|hai kya|available|milega/.test(t))) {
    if (item) {
      return {
        label: `Price: ${item.name}`,
        bubble: { who: 'a', text: `${item.name} is ${rupees(item.perKg)} a kg. That is ${rupees(item.perKg / 2)} for 500 g and ${rupees(item.perKg / 4)} for 250 g.` },
        chips: [`Order ${item.name}`, 'Price list', 'Talk to a person'],
      }
    }
    return { label: 'Price list', bubble: { who: 'a', text: 'Today’s prices, per kg:', prices: true }, chips: ['Order a box', 'Kab tak khule ho?', 'Talk to a person'] }
  }
  if (RE.address.test(t)) return { label: 'Address', bubble: { who: 'a', text: `${SHOP.address}. Pickup is from the counter; the shop does not deliver.` } }
  if (RE.pay.test(t)) return { label: 'Payment', bubble: { who: 'a', text: 'You pay at the counter when you collect: cash or UPI. No advance for a box.' } }
  if (/deliver|delivery|ghar pe|home/.test(t)) return { label: 'Delivery', bubble: { who: 'a', text: 'The shop does not deliver. I can keep a box ready for pickup at the time you choose.' } }
  return null
}
