// Reads dates, nights, guests and a room out of a chat message, so the assistant can hand over to /book/.
import { pricing, rooms, type RoomId } from '../../content/stay'

export interface StayRequest {
  checkIn?: Date
  checkOut?: Date
  nights?: number
  /** True when the visitor gave one date and no length, and we assumed two nights. */
  assumedNights?: boolean
  adults?: number
  children?: number
  room?: RoomId
}

const MONTH_INDEX: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 }
const MON_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WORD_NUM: Record<string, number> = { a: 1, one: 1, ek: 1, two: 2, do: 2, three: 3, teen: 3, four: 4, char: 4, chaar: 4, five: 5, paanch: 5, six: 6, seven: 7 }

const MON = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)'
const D = '(\\d{1,2})(?:st|nd|rd|th)?'
const TO = '\\s*(?:to|till|until|through|se|-|–|—)\\s*'
const Y = '(?:,?\\s*(20\\d{2}))?'
const OF = '\\s*(?:of\\s+)?'

const RX = {
  iso: /\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/g,
  slash: /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/g,
  dMonToDMon: new RegExp(`\\b${D}${OF}${MON}\\b${Y}${TO}${D}${OF}${MON}\\b${Y}`),
  monDToMonD: new RegExp(`\\b${MON}\\s*${D}${Y}${TO}${MON}\\s*${D}${Y}`),
  dToDMon: new RegExp(`\\b${D}${TO}${D}${OF}${MON}\\b${Y}`),
  monDToD: new RegExp(`\\b${MON}\\s*${D}${TO}${D}\\b${Y}`),
  dMon: new RegExp(`\\b${D}${OF}${MON}\\b${Y}`),
  monD: new RegExp(`\\b${MON}\\s*${D}\\b${Y}`),
  nights: /\b(\d{1,2}|a|one|ek|two|three|teen|four|cha?ar|five|paanch|six|seven)\s*-?\s*(?:nights?|raat(?:ein|en)?)\b/,
  adults: /\b(\d{1,2})\s*(?:adults?|people|persons?|guests?|pax|log|bade)\b/,
  children: /\b(\d{1,2}|a|one|ek|two|three)\s*(?:child(?:ren)?|kids?|bachch?[ea]y?|bacch?[ea])\b/,
}

const pad = (n: number) => String(n).padStart(2, '0')
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const niceDate = (d: Date) => `${d.getDate()} ${MON_SHORT[d.getMonth()]} ${d.getFullYear()}`
const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const nightsBetween = (a: Date, b: Date) => Math.round((startOf(b).getTime() - startOf(a).getTime()) / 86_400_000)
const mon = (word: string) => MONTH_INDEX[word.slice(0, 3)]
const num = (word: string) => WORD_NUM[word] ?? Number(word)

function mk(y: number, m: number, d: number): Date | null {
  const dt = new Date(y, m, d)
  return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d ? dt : null
}
/** A check-in with no year means its next occurrence. */
function arrive(d: number, m: number, y: string | undefined, today: Date): Date | null {
  if (y) return mk(Number(y), m, d)
  const c = mk(today.getFullYear(), m, d)
  return c && c < today ? mk(today.getFullYear() + 1, m, d) : c
}
/** A check-out with no year is the first such date after the check-in. */
function leave(d: number, m: number, y: string | undefined, from: Date): Date | null {
  if (y) return mk(Number(y), m, d)
  const c = mk(from.getFullYear(), m, d)
  return c && c <= from ? mk(from.getFullYear() + 1, m, d) : c
}

export function parseStay(message: string, now: Date = new Date()): StayRequest {
  const today = startOf(now)
  let t = ` ${message.toLowerCase().replace(/\s+/g, ' ')} `
  const out: StayRequest = {}

  // room
  if (/\boak\b|\bbanj\b/.test(t)) out.room = 'oak'
  else if (/\bdeodar\b|\bdevdar\b/.test(t)) out.room = 'deodar'
  else if (/\bhimdarshan\b|\bsuite\b/.test(t)) out.room = 'himdarshan'
  else if (/\bbagicha\b|\bcottage\b/.test(t)) out.room = 'bagicha'

  // guests
  const a = t.match(RX.adults)
  if (a) out.adults = Number(a[1])
  else if (/\bcouple\b|\bmy (wife|husband|partner)\b/.test(t)) out.adults = 2
  else if (/\b(solo|alone|just me)\b/.test(t)) out.adults = 1
  const c = t.match(RX.children)
  if (c) out.children = num(c[1])
  if (out.adults != null && (out.adults < 1 || out.adults > 8)) delete out.adults
  if (out.children != null && (out.children < 0 || out.children > 6)) delete out.children

  // nights
  const n = t.match(RX.nights)
  let nights = n ? num(n[1]) : undefined
  if (nights != null && (!Number.isFinite(nights) || nights < 1)) nights = undefined

  let checkIn: Date | null | undefined
  let checkOut: Date | null | undefined

  // 2027-03-12 [to 2027-03-15]
  const isos = [...t.matchAll(RX.iso)].map((m) => mk(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).filter((d): d is Date => Boolean(d))
  if (isos.length) {
    checkIn = isos[0]
    checkOut = isos[1]
    t = t.replace(RX.iso, ' ')
  }
  let m: RegExpMatchArray | null
  if (!checkIn && (m = t.match(RX.dMonToDMon))) {
    checkIn = arrive(Number(m[1]), mon(m[2]), m[3] ?? (m[6] && mon(m[5]) >= mon(m[2]) ? m[6] : undefined), today)
    if (checkIn) checkOut = leave(Number(m[4]), mon(m[5]), m[6], checkIn)
  }
  if (!checkIn && (m = t.match(RX.monDToMonD))) {
    checkIn = arrive(Number(m[2]), mon(m[1]), m[3] ?? (m[6] && mon(m[4]) >= mon(m[1]) ? m[6] : undefined), today)
    if (checkIn) checkOut = leave(Number(m[5]), mon(m[4]), m[6], checkIn)
  }
  if (!checkIn && (m = t.match(RX.dToDMon))) {
    const d1 = Number(m[1])
    const d2 = Number(m[2])
    const mo = mon(m[3])
    // "28 to 2 March" starts in the month before
    checkIn = arrive(d1, d2 < d1 ? (mo + 11) % 12 : mo, d2 < d1 ? undefined : m[4], today)
    if (checkIn) checkOut = leave(d2, mo, d2 < d1 ? undefined : m[4], checkIn)
  }
  if (!checkIn && (m = t.match(RX.monDToD))) {
    checkIn = arrive(Number(m[2]), mon(m[1]), m[4], today)
    if (checkIn) checkOut = leave(Number(m[3]), mon(m[1]), m[4], checkIn)
  }
  if (!checkIn) {
    // 12/3 to 15/3 (day/month, the Indian order)
    const sl = [...t.matchAll(RX.slash)]
    if (sl.length) {
      const yr = (s?: string) => (s ? String(s.length === 2 ? 2000 + Number(s) : Number(s)) : undefined)
      checkIn = arrive(Number(sl[0][1]), Number(sl[0][2]) - 1, yr(sl[0][3]), today)
      if (checkIn && sl[1]) checkOut = leave(Number(sl[1][1]), Number(sl[1][2]) - 1, yr(sl[1][3]), checkIn)
    }
  }
  if (!checkIn && (m = t.match(RX.dMon))) checkIn = arrive(Number(m[1]), mon(m[2]), m[3], today)
  if (!checkIn && (m = t.match(RX.monD))) checkIn = arrive(Number(m[2]), mon(m[1]), m[3], today)

  // relative days
  if (!checkIn) {
    const dow = today.getDay()
    const friday = addDays(today, dow === 6 ? -1 : dow === 0 ? -2 : 5 - dow) // the Friday of this weekend
    if (/\bnext\s+weekend\b/.test(t)) {
      checkIn = addDays(friday, 7)
      checkOut = addDays(checkIn, nights ?? 2)
    } else if (/\b(this|coming)\s+weekend\b|\bweekend\b.*\b(stay|book|room)\b|\b(stay|book|room)\b.*\bweekend\b/.test(t) && !/\bweekend\s+(rate|rates|price|tariff)/.test(t)) {
      checkIn = dow === 6 ? today : dow === 0 ? addDays(friday, 7) : friday
      checkOut = dow === 6 ? addDays(today, nights ?? 1) : addDays(checkIn, nights ?? 2)
    } else if (/\bday after tomorrow\b|\bparso\b/.test(t)) checkIn = addDays(today, 2)
    else if (/\btomorrow\b/.test(t)) checkIn = addDays(today, 1)
    else if (/\b(today|tonight|aaj)\b/.test(t)) checkIn = today
  }

  if (checkIn) {
    if (!checkOut) {
      out.assumedNights = nights == null
      checkOut = addDays(checkIn, nights ?? 2)
    }
    out.checkIn = checkIn
    out.checkOut = checkOut
    out.nights = nightsBetween(checkIn, checkOut)
  } else if (nights != null) {
    out.nights = nights
  }
  return out
}

export function bookingHref(s: StayRequest, withDates = true): string {
  const q: string[] = []
  if (s.room) q.push(`room=${s.room}`)
  if (withDates && s.checkIn && s.checkOut) q.push(`in=${isoDate(s.checkIn)}`, `out=${isoDate(s.checkOut)}`)
  if (s.adults != null) q.push(`adults=${s.adults}`)
  if (s.children != null) q.push(`children=${s.children}`)
  return q.length ? `/book/?${q.join('&')}` : '/book/'
}

/** Adds what we understood (room, guests) to a booking link that an answer already carries. */
export function enrichHref(href: string, s: StayRequest): string {
  if (!href.startsWith('/book/')) return href
  const params = new URLSearchParams(href.split('?')[1] ?? '')
  if (s.room && !params.has('room')) params.set('room', s.room)
  if (s.adults != null) params.set('adults', String(s.adults))
  if (s.children != null) params.set('children', String(s.children))
  const q = params.toString()
  return q ? `/book/?${q}` : '/book/'
}

export interface StayReply {
  text: string
  href: string
  label: string
}

/** What the assistant says back when it found dates. */
export function stayReply(s: StayRequest, now: Date = new Date()): StayReply | null {
  if (!s.checkIn || !s.checkOut || s.nights == null) return null
  const today = startOf(now)
  const room = s.room ? rooms.find((r) => r.id === s.room) : undefined
  const guests =
    s.adults != null ? `, ${s.adults} adult${s.adults === 1 ? '' : 's'}${s.children ? ` and ${s.children} child${s.children === 1 ? '' : 'ren'}` : ''}` : s.children ? `, ${s.children} child${s.children === 1 ? '' : 'ren'}` : ''

  if (s.checkIn < today) {
    return { text: `${niceDate(s.checkIn)} has already passed, so I cannot start a booking for it. Give me a later date, or pick one on the booking page.`, href: bookingHref(s, false), label: 'Open the booking page' }
  }
  if (s.nights < pricing.minNights) {
    return { text: 'I could not work out the check-out date from that. Tell me both dates, for example "12 to 15 March", or pick them on the booking page.', href: bookingHref(s, false), label: 'Open the booking page' }
  }
  if (s.nights > pricing.maxNights) {
    return { text: `I read that as ${s.nights} nights from ${niceDate(s.checkIn)}. The booking page takes stays of up to ${pricing.maxNights} nights, so please choose the dates there.`, href: bookingHref(s, false), label: 'Open the booking page' }
  }
  if (nightsBetween(today, s.checkIn) > pricing.windowDays) {
    return { text: `${niceDate(s.checkIn)} is more than ${pricing.windowDays} days away, and the booking page only opens dates up to then.`, href: bookingHref(s, false), label: 'Open the booking page' }
  }

  let roomLine = ''
  let fits = true
  if (room) {
    if (s.adults != null && s.adults > room.maxAdults) {
      fits = false
      const bigger = rooms.find((r) => r.maxAdults >= (s.adults ?? 0))
      roomLine = ` The ${room.name} sleeps ${room.maxAdults} adults at most${bigger ? `; the ${bigger.name} takes ${bigger.maxAdults}` : ''}, so choose the room on the booking page.`
    } else {
      roomLine = ` in the ${room.name}`
    }
  }
  const head = `I read that as check-in ${DAY_NAMES[s.checkIn.getDay()]}, ${niceDate(s.checkIn)} and check-out ${DAY_NAMES[s.checkOut.getDay()]}, ${niceDate(s.checkOut)}: ${s.nights} night${s.nights === 1 ? '' : 's'}${guests}${fits ? roomLine : ''}.${fits ? '' : roomLine}`
  const assumed = s.assumedNights ? ' You gave one date, so I have assumed two nights; you can change that on the booking page.' : ''
  const tail = '\nThe booking page shows the price night by night and marks any night that is sold out. It is a demo: nothing is reserved until a real resort says so, and here there is none.'
  return { text: head + assumed + tail, href: bookingHref(fits ? s : { ...s, room: undefined }), label: 'Continue to booking' }
}
