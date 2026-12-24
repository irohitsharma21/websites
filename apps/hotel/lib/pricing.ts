// Tariff engine for the demo booking. Every number comes from content/stay.ts.
import { rooms, pricing, type Room, type RoomId } from '../content/stay'
import { addDays, diffNights, eachNight, isValidISO, parseISO, weekday, type ISODate } from './dates'

export type SeasonId = 'peak' | 'monsoon' | 'regular'
export type PlanId = 'breakfast' | 'half' | 'full'
export type Season = (typeof pricing.seasons)[number]
export type MealPlan = (typeof pricing.mealPlans)[number]

export function isRoomId(v: unknown): v is RoomId {
  return typeof v === 'string' && rooms.some((r) => r.id === v)
}

export function getRoom(id: RoomId): Room {
  return rooms.find((r) => r.id === id) ?? rooms[0]!
}

export function getPlan(id: PlanId): MealPlan {
  return pricing.mealPlans.find((p) => p.id === id) ?? pricing.mealPlans[0]!
}

const REGULAR = pricing.seasons.find((s) => s.id === 'regular') ?? pricing.seasons[pricing.seasons.length - 1]!

/** Which season a night falls in (ranges are mm-dd, inclusive). */
export function seasonFor(date: ISODate): Season {
  const md = date.slice(5)
  for (const s of pricing.seasons) {
    for (const [from, to] of s.ranges) if (md >= from && md <= to) return s
  }
  return REGULAR
}

/** Friday and Saturday nights are charged at the weekend tariff. */
export function isWeekendNight(date: ISODate): boolean {
  return pricing.weekendNights.includes(weekday(date))
}

const round50 = (n: number) => Math.round(n / 50) * 50

/** Tariff for one night: weekday or weekend rate × season factor, rounded to the nearest ₹50. */
export function nightRate(room: Room | RoomId, date: ISODate): number {
  const r = typeof room === 'string' ? getRoom(room) : room
  const base = isWeekendNight(date) ? r.weekend : r.weekday
  return round50(base * seasonFor(date).factor)
}

/** Tariff for a kind of night in a season, before any date is chosen (the room pages' tariff table). */
export function seasonRate(room: Room, factor: number, weekend: boolean): number {
  return round50((weekend ? room.weekend : room.weekday) * factor)
}

/** Lowest tariff of the year for a room (monsoon weekday), for "from ₹x a night". */
export function fromRate(room: Room | RoomId): number {
  const r = typeof room === 'string' ? getRoom(room) : room
  const low = Math.min(...pricing.seasons.map((s) => s.factor))
  return round50(r.weekday * low)
}

function hash01(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  h ^= h >>> 15
  h = Math.imul(h, 2246822507)
  h ^= h >>> 13
  return (h >>> 0) / 4294967296
}

/**
 * Demo availability. Deterministic, so a date looks the same on every visit: about one night in seven
 * is sold out, more on weekends and in peak season, and the two-key room types go first.
 */
export function isSoldOut(roomId: RoomId, date: ISODate): boolean {
  const room = getRoom(roomId)
  const season = seasonFor(date).id
  const weekend = isWeekendNight(date)
  let p = 0.09
  if (room.count <= 2) p += 0.06
  if (weekend) p += 0.05
  if (season === 'peak') p += weekend ? 0.16 : 0.05
  if (season === 'monsoon') p -= 0.06
  return hash01(`${roomId}|${date}|aath`) < p
}

/** First sold-out night in [checkIn, checkOut), or null if the whole stay is free. */
export function firstSoldOut(roomId: RoomId, checkIn: ISODate, checkOut: ISODate): ISODate | null {
  for (const n of eachNight(checkIn, checkOut)) if (isSoldOut(roomId, n)) return n
  return null
}

export interface QuoteInput {
  roomId: RoomId
  checkIn: ISODate
  checkOut: ISODate
  adults: number
  children6to12: number
  childrenUnder6: number
  plan: PlanId
  pet: boolean
}

export interface NightLine {
  date: ISODate
  weekend: boolean
  /** "weekday" | "weekend" */
  label: string
  season: SeasonId
  seasonLabel: string
  rate: number
  soldOut: boolean
}

export interface TaxLine {
  id: 'room-low' | 'room-high' | 'meals'
  label: string
  rate: number
  base: number
  amount: number
}

export interface Quote {
  room: Room
  plan: MealPlan
  nights: NightLine[]
  nightCount: number
  roomSubtotal: number
  /** Extra bed for children aged 6–12. */
  childrenCharge: number
  mealCharge: number
  petCharge: number
  subtotal: number
  taxes: TaxLine[]
  taxTotal: number
  total: number
  /** Nights of this stay that are sold out for the room. Empty means it can be booked. */
  unavailable: ISODate[]
}

/** Price a stay. Returns null when the dates do not make a stay (missing, reversed, too long). */
export function quote(input: QuoteInput): Quote | null {
  const { roomId, checkIn, checkOut } = input
  if (!isValidISO(checkIn) || !isValidISO(checkOut)) return null
  const nightCount = diffNights(checkIn, checkOut)
  if (nightCount < pricing.minNights || nightCount > pricing.maxNights) return null
  const room = getRoom(roomId)
  const plan = getPlan(input.plan)
  const adults = Math.max(1, Math.min(room.maxAdults, Math.round(input.adults)))
  const kids = Math.max(0, Math.round(input.children6to12))
  const pet = input.pet && room.pets

  const nights: NightLine[] = eachNight(checkIn, checkOut).map((date) => {
    const season = seasonFor(date)
    const weekend = isWeekendNight(date)
    return { date, weekend, label: weekend ? 'weekend' : 'weekday', season: season.id, seasonLabel: season.label, rate: nightRate(room, date), soldOut: isSoldOut(roomId, date) }
  })

  const roomSubtotal = nights.reduce((s, n) => s + n.rate, 0)
  const childPerNight = kids * pricing.childWithBed
  const petPerNight = pet ? pricing.petPerNight : 0
  const childrenCharge = childPerNight * nightCount
  const petCharge = petPerNight * nightCount
  const mealCharge = (adults * plan.adult + kids * plan.child) * nightCount

  // GST: the slab follows the night's room tariff; the extra bed and pet charge ride on that night's slab.
  const g = pricing.gst
  let lowBase = 0
  let highBase = 0
  for (const n of nights) {
    const value = n.rate + childPerNight + petPerNight
    if (n.rate <= g.threshold) lowBase += value
    else highBase += value
  }
  const pct = (r: number) => `${Math.round(r * 100)}%`
  const taxes: TaxLine[] = []
  if (lowBase > 0) taxes.push({ id: 'room-low', label: `GST ${pct(g.lowRate)} on nights up to ₹7,500`, rate: g.lowRate, base: lowBase, amount: Math.round(lowBase * g.lowRate) })
  if (highBase > 0) taxes.push({ id: 'room-high', label: `GST ${pct(g.highRate)} on nights above ₹7,500`, rate: g.highRate, base: highBase, amount: Math.round(highBase * g.highRate) })
  if (mealCharge > 0) taxes.push({ id: 'meals', label: `GST ${pct(g.meals)} on meals`, rate: g.meals, base: mealCharge, amount: Math.round(mealCharge * g.meals) })

  const subtotal = roomSubtotal + childrenCharge + mealCharge + petCharge
  const taxTotal = taxes.reduce((s, t) => s + t.amount, 0)
  return {
    room, plan, nights, nightCount, roomSubtotal, childrenCharge, mealCharge, petCharge, subtotal, taxes, taxTotal,
    total: subtotal + taxTotal,
    unavailable: nights.filter((n) => n.soldOut).map((n) => n.date),
  }
}

export interface BookingLink {
  room?: RoomId
  in?: ISODate
  out?: ISODate
  adults?: number
  /** Children aged 6–12. */
  children?: number
}

/** "/book/?room=deodar&in=2027-02-12&out=2027-02-15&adults=2&children=1" — only the keys that are set. */
export function bookingHref(link: BookingLink = {}): string {
  const q = new URLSearchParams()
  if (link.room) q.set('room', link.room)
  if (link.in) q.set('in', link.in)
  if (link.out) q.set('out', link.out)
  if (link.adults != null) q.set('adults', String(link.adults))
  if (link.children != null) q.set('children', String(link.children))
  const s = q.toString()
  return s ? `/book/?${s}` : '/book/'
}

/** Enquiry reference such as "AP-1202-K3": check-in day and month, a check letter, the nights. */
export function bookingRef(roomId: RoomId, checkIn: ISODate, checkOut: ISODate): string {
  const d = parseISO(checkIn)
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const letter = letters[Math.floor(hash01(`${roomId}${checkIn}${checkOut}`) * letters.length)] ?? 'K'
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `AP-${dd}${mm}-${letter}${diffNights(checkIn, checkOut)}`
}

/** Last date that can be a check-in, counted from today. */
export function lastBookable(today: ISODate): ISODate {
  return addDays(today, pricing.windowDays)
}
