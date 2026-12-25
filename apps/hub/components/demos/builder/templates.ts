// Templates for the agent-brief builder demo. Everything here is fixed text filled in the browser: no model, no network.
import { owner } from '@rohit/kit/owner'

export type AskId = 'table' | 'appointment' | 'visit' | 'order' | 'room'
export type Lang = 'en' | 'hi'

export interface Trade {
  id: string
  label: string
  ask: AskId
  en: (n: string) => string
  hi: (n: string) => string
  answers: [string, string, string]
  step: string
  handover: [string, string]
  guard: string
  open: string
  book: string
  what: string
  when: string
  odd: string
  oddA: string
  gaps: [string, string, string]
}

export const ASKS: { id: AskId; label: string; verb: string; steps: [string, string, string, string] }[] = [
  { id: 'table', label: 'Book a table', verb: 'book a table', steps: ['Asks the day and time', 'Asks how many people', 'Takes a name and a phone number', 'Reads it back and sends you one clean line'] },
  { id: 'appointment', label: 'Book an appointment', verb: 'book an appointment', steps: ['Asks what it is for', 'Offers the slots you have set, inside your hours', 'Takes a name and a phone number', 'Reads it back and sends you one clean line'] },
  { id: 'visit', label: 'Book a visit', verb: 'book a visit', steps: ['Asks what they want to see', 'Asks the day and time that suits them', 'Takes a name and a phone number', 'Reads it back and sends you one clean line'] },
  { id: 'order', label: 'Place an order', verb: 'place an order', steps: ['Asks the item and quantity, from your list', 'Asks pickup or delivery, and when', 'Takes a name and a phone number', 'Reads the order back and sends you one clean line'] },
  { id: 'room', label: 'Book a room', verb: 'book a room', steps: ['Asks check-in and check-out dates', 'Asks how many guests and which room type', 'Takes a name and a phone number', 'Reads it back and sends you the request to confirm'] },
]

export const TRADES: Trade[] = [
  {
    id: 'restaurant', label: 'Restaurant', ask: 'table',
    en: (n) => `Hello, this is ${n}. Would you like to book a table, or ask about the menu?`,
    hi: (n) => `Namaste, ${n}. Table book karni hai ya menu ke baare mein poochna hai?`,
    answers: ['Veg, Jain and allergy questions, from your menu', 'Table sizes and whether you take large groups', 'Parking, delivery area and how to find you'],
    step: 'Asks about a birthday or any special request',
    handover: ['A group larger than your biggest table', 'A complaint about food or a bill'],
    guard: 'Never confirms a table outside your opening hours',
    open: 'Hi, are you open tonight?', book: 'Table for 4 tomorrow evening, please', what: 'Table for 4', when: 'Tomorrow evening',
    odd: 'Can we get the window table and a free dessert?',
    oddA: 'I have noted the window table as a request. I cannot promise a free dessert, so I am passing that to the manager.',
    gaps: ['What should it say when you are fully booked?', 'Do you hold a table if the guest is late, and for how long?', 'Which dishes are off the menu on which days?'],
  },
  {
    id: 'clinic', label: 'Clinic', ask: 'appointment',
    en: (n) => `Hello, you have reached ${n}. Do you want to book an appointment, or ask about timings?`,
    hi: (n) => `Namaste, ${n}. Appointment book karni hai ya timing poochni hai?`,
    answers: ['Which doctor sits on which day', 'Consultation fee, only as written on your list', 'Address, parking and which reports to bring'],
    step: 'Asks if it is a first visit or a follow-up',
    handover: ['Anything that sounds urgent: it gives your emergency number at once', 'Questions about medicines, reports or a diagnosis'],
    guard: 'Never gives medical advice or suggests a medicine',
    open: 'What are the clinic timings?', book: 'Please book me for Saturday morning', what: 'Consultation, first visit', when: 'Saturday morning',
    odd: 'I have had fever for 3 days. Which tablet should I take?',
    oddA: 'I cannot advise on medicines. I have marked your visit so the doctor sees this first. If it gets worse, please call the clinic directly.',
    gaps: ['What number should it give in an emergency?', 'How many patients per slot, and do walk-ins wait?', 'Is the fee different for a follow-up visit?'],
  },
  {
    id: 'salon', label: 'Salon', ask: 'appointment',
    en: (n) => `Hi, this is ${n}. Shall I book you a slot, or do you want to know about a service?`,
    hi: (n) => `Hi, ${n} se bol rahe hain. Slot book karna hai ya kisi service ke baare mein jaanna hai?`,
    answers: ['Services and prices, from your rate card', 'Which stylist works on which day', 'How long each service takes'],
    step: 'Asks which service, and if they want a particular stylist',
    handover: ['Bridal or party packages that need a custom quote', 'A complaint about a past service'],
    guard: 'Never promises a result on hair or skin',
    open: 'What time do you open?', book: 'Book me for a haircut and colour on Sunday', what: 'Haircut and colour', when: 'Sunday',
    odd: 'Will the colour last 6 months for sure?',
    oddA: 'I cannot promise how long it will last, it depends on your hair. The stylist will tell you honestly when you come in.',
    gaps: ['Do you take an advance for long services?', 'What happens if someone is 20 minutes late?', 'Which services need a patch test first?'],
  },
  {
    id: 'gym', label: 'Gym', ask: 'visit',
    en: (n) => `Hi, this is ${n}. Want to book a visit, or ask about membership?`,
    hi: (n) => `Hi, ${n}. Gym dekhne aana hai ya membership ke baare mein poochna hai?`,
    answers: ['Membership plans and fees, from your list', 'Batch timings and which trainer takes which batch', 'What to bring on the first day'],
    step: 'Asks their goal: weight loss, strength or general fitness',
    handover: ['Pausing, transferring or refunding a membership', 'Any injury or health condition'],
    guard: 'Never promises weight loss or a result by a date',
    open: 'What are your timings?', book: 'I want to come and see the gym tomorrow', what: 'Gym visit, wants strength training', when: 'Tomorrow',
    odd: 'Can I lose 10 kg in a month with you?',
    oddA: 'I cannot promise a number. A trainer will look at your routine and tell you what is realistic when you visit.',
    gaps: ['Is the first visit free, or is there a trial fee?', 'Can a membership be paused, and for how long?', 'Do you run separate batches for women?'],
  },
  {
    id: 'hotel', label: 'Hotel', ask: 'room',
    en: (n) => `Hello, thank you for contacting ${n}. Are you looking for a room, or do you have a question about your stay?`,
    hi: (n) => `Namaste, ${n}. Room book karna hai ya stay ke baare mein kuch poochna hai?`,
    answers: ['Room types and tariff, from your rate sheet', 'Check-in and check-out times, breakfast and parking', 'How far you are from the station, airport or main sights'],
    step: 'Asks if they need pickup, an extra bed or an early check-in',
    handover: ['Group or wedding bookings', 'Cancellations and refunds'],
    guard: 'Never says a room is booked: it sends a request and you confirm',
    open: 'When is the front desk open?', book: 'One double room, Saturday to Monday', what: 'Double room, 2 nights, 2 guests', when: 'Saturday to Monday',
    odd: 'Can you give me the room at half the rate?',
    oddA: 'I can only share the rates on the hotel’s list. I have passed your request to the front desk, and they will reply to you.',
    gaps: ['Do you take an advance to hold a room?', 'What is your cancellation rule?', 'Which ID do guests need at check-in?'],
  },
  {
    id: 'shop', label: 'Shop', ask: 'order',
    en: (n) => `Hello, this is ${n}. Do you want to place an order, or check a price?`,
    hi: (n) => `Namaste, ${n}. Order dena hai ya rate poochna hai?`,
    answers: ['Prices and pack sizes, from your list', 'What is in stock today, if you keep the list updated', 'Delivery area, delivery charge and pickup time'],
    step: 'Asks if it is a gift and needs packing',
    handover: ['Bulk or wholesale orders', 'A wrong or damaged item'],
    guard: 'Never accepts an order for an item that is not on your list',
    open: 'Are you open tomorrow?', book: '1 kg of your best seller, for pickup tomorrow', what: '1 kg, best seller, pickup', when: 'Tomorrow',
    odd: 'Give me 20% off, I am a regular',
    oddA: 'I cannot change the price. I have added a note for the owner, who decides discounts.',
    gaps: ['Do you deliver, and up to how far?', 'Do you take payment before, or at pickup?', 'What should it say when an item is out of stock?'],
  },
  {
    id: 'garage', label: 'Garage', ask: 'appointment',
    en: (n) => `Hello, ${n}. Do you want to book a service, or ask about a repair?`,
    hi: (n) => `Namaste, ${n}. Gaadi ki service book karni hai ya kisi repair ke baare mein poochna hai?`,
    answers: ['Service packages and rates, from your rate card', 'How long a regular service usually takes', 'Pickup and drop, if you offer it'],
    step: 'Asks the vehicle make and model, and what the problem is',
    handover: ['A breakdown on the road', 'Any estimate for a repair nobody has seen yet'],
    guard: 'Never gives a repair estimate before a mechanic sees the vehicle',
    open: 'What time does the workshop open?', book: 'Book my car for a regular service on Sunday', what: 'Regular service, hatchback', when: 'Sunday',
    odd: 'There is a noise from the engine. How much will it cost?',
    oddA: 'I cannot give a cost before a mechanic looks at it. I have added the noise to your booking so it is checked first.',
    gaps: ['Do you offer pickup and drop, and is it charged?', 'Which brands or vehicle types do you not take?', 'How do you tell the customer about extra work you find?'],
  },
  {
    id: 'school', label: 'School or coaching', ask: 'visit',
    en: (n) => `Hello, you have reached ${n}. Are you asking about admission, or do you want to book a visit?`,
    hi: (n) => `Namaste, ${n}. Admission ke baare mein poochna hai ya visit book karni hai?`,
    answers: ['Classes, batches and timings', 'Fees, only as written on your fee sheet', 'Admission steps and the documents needed'],
    step: 'Asks the student’s class, and which subject or batch',
    handover: ['Fee concessions', 'A complaint about a teacher or a result'],
    guard: 'Never promises marks, a rank or a seat',
    open: 'When is the office open?', book: 'We would like to visit on Saturday', what: 'Visit, class 10 maths batch', when: 'Saturday',
    odd: 'Can you guarantee above 90%?',
    oddA: 'I cannot promise marks. When you visit, the teacher will show you how the batch is taught and tested.',
    gaps: ['Is there a demo class, and is it free?', 'When does the next batch start?', 'Who should it send fee questions to?'],
  },
  {
    id: 'realestate', label: 'Real estate', ask: 'visit',
    en: (n) => `Hello, this is ${n}. Are you looking to buy or rent, and shall I book a site visit?`,
    hi: (n) => `Namaste, ${n}. Kharidna hai ya rent par lena hai? Site visit book kar doon?`,
    answers: ['Sizes, floors and facing of what you have listed', 'Price or rent, only as on your sheet', 'Location, nearby schools, metro and markets'],
    step: 'Asks budget, size, and whether to buy or rent',
    handover: ['Price negotiation', 'Loan, legal and registry questions'],
    guard: 'Never promises a possession date or a return on investment',
    open: 'When can I come to the office?', book: 'I can come for a site visit on Sunday', what: 'Site visit, 2 BHK, to buy', when: 'Sunday',
    odd: 'Will the price double in 3 years?',
    oddA: 'I cannot promise any return. I can share the listed price and book your visit. The rest is answered in person.',
    gaps: ['Which listings is it allowed to talk about?', 'Who takes the site visit, and on which days?', 'Should it ask the budget before sharing a price?'],
  },
  {
    id: 'travel', label: 'Travel', ask: 'appointment',
    en: (n) => `Hello, this is ${n}. Where would you like to go, and when?`,
    hi: (n) => `Namaste, ${n}. Kahan ghoomne jaana hai, aur kab?`,
    answers: ['Packages and what each one includes, from your sheet', 'Visa and document checklists that you provide', 'Payment steps and your cancellation rule'],
    step: 'Asks destination, dates and how many travellers',
    handover: ['Custom itineraries and group tours', 'Changes or cancellations after payment'],
    guard: 'Never confirms a fare or a seat: fares change until the ticket is issued',
    open: 'When is your office open?', book: 'Book a call with the planner tomorrow, for a hill trip', what: 'Call with planner, hill trip, 4 people', when: 'Tomorrow',
    odd: 'Lock this fare for me until next week',
    oddA: 'I cannot hold a fare, they change until the ticket is issued. I have told the planner you want the lowest fare for your dates.',
    gaps: ['Which packages have fixed prices, and which are on request?', 'How much advance do you take to start a booking?', 'What should it say about visa timelines?'],
  },
  {
    id: 'office', label: 'CA or lawyer office', ask: 'appointment',
    en: (n) => `Hello, you have reached ${n}. Would you like to book a consultation?`,
    hi: (n) => `Namaste, ${n}. Consultation ke liye time book karna hai?`,
    answers: ['The services you offer and the documents each one needs', 'Consultation fee, as on your list', 'Office address, timings and the due dates you publish'],
    step: 'Asks what the matter is about, in one line',
    handover: ['Anything that needs advice on a specific case', 'Notices, deadlines within a week, or anything urgent'],
    guard: 'Never gives legal or tax advice, and never predicts an outcome',
    open: 'What are your office hours?', book: 'Book a consultation on Monday', what: 'Consultation, GST registration', when: 'Monday',
    odd: 'How much tax can you save me?',
    oddA: 'I cannot answer that before your papers are seen. I have noted it for the consultation, and the office will tell you what to bring.',
    gaps: ['Is the first consultation paid?', 'Which matters do you not take up?', 'How should it treat a message marked urgent?'],
  },
  {
    id: 'other', label: 'Something else', ask: 'appointment',
    en: (n) => `Hello, this is ${n}. How can I help you today?`,
    hi: (n) => `Namaste, ${n}. Bataiye, kya madad kar sakte hain?`,
    answers: ['The services and prices on your list', 'Where you are and how to reach you', 'The questions you get every day, in your own words'],
    step: 'Asks what they need, in one line',
    handover: ['Anything it has no written answer for', 'A complaint or a refund'],
    guard: 'Never guesses: if it is not written down, it asks you',
    open: 'Are you open tomorrow?', book: 'I would like to book for tomorrow', what: 'Booking', when: 'Tomorrow',
    odd: 'Can you do it for less?',
    oddA: 'I cannot change the price. I have passed your request to the owner.',
    gaps: ['What are the five questions you answer every day?', 'What should it say when you are closed?', 'Who gets the message when it hands over?'],
  },
]

/** Strip control characters, collapse spaces, cap the length. */
export function clean(v: string, max: number): string {
  return v
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

export interface Input {
  trade: Trade | null
  name: string
  hours: string
  ask: AskId
  never: string
  lang: Lang
}

export interface Section {
  key: string
  title: string
  on: boolean
  wait: string
  lines: string[]
}

export function buildSections(i: Input): Section[] {
  const t = i.trade
  const ask = ASKS.find((a) => a.id === i.ask) ?? ASKS[1]
  const greet = t && i.name ? (i.lang === 'hi' ? t.hi(i.name) : t.en(i.name)) : ''
  return [
    { key: 'open', title: 'The first line it says', on: !!greet, wait: t ? 'Waiting for your business name' : 'Waiting for your trade', lines: greet ? [`“${greet}”`] : [] },
    { key: 'answers', title: 'What it can answer', on: !!t && !!i.hours, wait: t ? 'Waiting for your opening hours' : 'Waiting for your trade', lines: t && i.hours ? [`Opening hours: ${i.hours}`, ...t.answers] : [] },
    { key: 'steps', title: `How it takes a booking: ${ask.label.toLowerCase()}`, on: !!t, wait: 'Waiting for your trade', lines: t ? [ask.steps[0], ask.steps[1], t.step, ask.steps[2], ask.steps[3]] : [] },
    { key: 'handover', title: 'When it hands over to a person', on: !!t, wait: 'Waiting for your trade', lines: t ? [...t.handover, 'The customer asks for a person, or asks the same thing twice'] : [] },
    {
      key: 'guard', title: 'Guardrails', on: !!t, wait: 'Waiting for your trade',
      lines: t ? ['Never quotes a price that is not on your list', t.guard, 'Says it is an assistant if someone asks', ...(i.never ? [`Your rule. Never promise: ${i.never}`] : [])] : [],
    },
  ]
}

export function briefText(i: Input): string {
  if (!i.trade) return ''
  const out = [`AGENT BRIEF (draft) for ${i.name || 'my business'}`, `Trade: ${i.trade.label}`, '']
  buildSections(i).forEach((sec, n) => {
    if (!sec.on) return
    out.push(`${n + 1}. ${sec.title}`)
    sec.lines.forEach((l) => out.push(`- ${l}`))
    out.push('')
  })
  out.push('Still to decide:')
  i.trade.gaps.forEach((g) => out.push(`- ${g}`))
  return out.join('\n')
}

/** The WhatsApp message: short on purpose, always under 900 characters. */
export function waText(i: Input): string {
  if (!i.trade) return ''
  const ask = ASKS.find((a) => a.id === i.ask) ?? ASKS[1]
  const greet = i.lang === 'hi' ? i.trade.hi(i.name) : i.trade.en(i.name)
  const lines = [
    // the visitor is speaking, so "I" stays; the greeting is to the studio
    `Hi ${owner.brand}, I made this agent brief on your demo page.`,
    `Business: ${i.name} (${i.trade.label})`,
    `Hours: ${i.hours}`,
    `Customers mostly want to: ${ask.verb}`,
    `First line: ${greet}`,
    i.never ? `Must never promise: ${i.never}` : '',
    `Still to decide: ${i.trade.gaps.join(' ')}`,
  ].filter(Boolean)
  return lines.join('\n').slice(0, 890)
}

export interface Turn {
  who: 'c' | 'a'
  text: string
}

export function buildChat(i: Input): Turn[] {
  const t = i.trade
  if (!t) return []
  const ask = ASKS.find((a) => a.id === i.ask) ?? ASKS[1]
  return [
    { who: 'c', text: t.open },
    { who: 'a', text: `Our hours at ${i.name} are ${i.hours}. Would you like to ${ask.verb}?` },
    { who: 'c', text: t.book },
    { who: 'a', text: 'Sure. Can I have your name and a phone number?' },
    { who: 'c', text: 'Anita. Same number as this chat.' },
    { who: 'a', text: `Thank you, Anita. I have noted: ${t.what}, ${t.when.replace(/^Tomorrow/, 'tomorrow')}. ${i.name} will confirm it shortly.` },
    { who: 'c', text: t.odd },
    { who: 'a', text: t.oddA },
  ]
}
