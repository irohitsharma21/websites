// Every home in Surmai, generated from the building geometry so the finder, the plans, the floor plate and
// the assistant can never disagree. Surmai is a fictional project: prices and availability are concept data.
import geometry from './geometry.json'

export type HomeType = 'A' | 'B' | 'S'
export type Facing = 'north-east' | 'south-east' | 'west' | 'all'
export type Status = 'available' | 'hold' | 'sold'
export type Unit = '01' | '02' | '03'
export type PlanSlug = 'three-bed' | 'four-bed' | 'sky-residence'

export interface Home {
  id: string
  level: number
  unit: Unit
  type: HomeType
  facing: Facing
  /** Carpet area in sq ft. */
  carpet: number
  /** Balconies, decks or terraces in sq ft. */
  outdoor: number
  /** Indicative price in rupees, rounded to the nearest lakh. */
  price: number
  status: Status
  /** Band id from geometry.json, e.g. "ridge". */
  band: string
}

export interface HomeTypeInfo {
  slug: PlanSlug
  /** "3 BHK", "4 BHK", "Sky residence" */
  name: string
  /** Always the BHK count: "3 BHK", "4 BHK", "5 BHK" */
  short: string
  /** One plain line for lists. */
  line: string
  carpet: number
  outdoor: number
  outdoorLabel: string
  beds: number
  baths: number
  /** Base rate at level 2, rupees per sq ft of carpet area. */
  baseRate: number
  parking: number
  units: Unit[]
  facings: Facing[]
  levels: [number, number]
  perFloor: string
}

export const FLOOR_RISE = 160
export const SOUTH_EAST_PREMIUM = 0.02
export const PRICE_NOTE =
  'Indicative concept prices for the home with its car parks. GST, stamp duty and registration are extra.'

export const homeTypes: Record<HomeType, HomeTypeInfo> = {
  A: {
    slug: 'three-bed',
    name: '3 BHK',
    short: '3 BHK',
    line: 'Three bedrooms on the east side, with the morning sun',
    carpet: 2100,
    outdoor: 450,
    outdoorLabel: 'balconies',
    beds: 3,
    baths: 4,
    baseRate: 36500,
    parking: 3,
    units: ['01', '02'],
    facings: ['north-east', 'south-east'],
    levels: [geometry.levels.firstResidential, geometry.levels.lastTypical],
    perFloor: 'Two to a floor',
  },
  B: {
    slug: 'four-bed',
    name: '4 BHK',
    short: '4 BHK',
    line: 'Four bedrooms across the whole west end, open on three sides',
    carpet: 2780,
    outdoor: 900,
    outdoorLabel: 'decks',
    beds: 4,
    baths: 5,
    baseRate: 38000,
    parking: 4,
    units: ['03'],
    facings: ['west'],
    levels: [geometry.levels.firstResidential, geometry.levels.lastTypical],
    perFloor: 'One to a floor',
  },
  S: {
    slug: 'sky-residence',
    name: 'Sky residence',
    short: '5 BHK',
    line: 'A whole floor to one family, open on all four sides',
    carpet: 7100,
    outdoor: 1800,
    outdoorLabel: 'terraces',
    beds: 5,
    baths: 7,
    baseRate: 48000,
    parking: 8,
    units: ['01'],
    facings: ['all'],
    levels: [geometry.levels.sky[0], geometry.levels.sky[1]],
    perFloor: 'The whole floor',
  },
}

export const typeBySlug: Record<PlanSlug, HomeType> = { 'three-bed': 'A', 'four-bed': 'B', 'sky-residence': 'S' }

export interface Band {
  id: string
  name: string
  from: number
  to: number
}
export const bands = geometry.bands as Band[]
/** Bands that contain homes (everything except the podium). */
export const homeBands: Band[] = bands
  .filter((b) => b.to >= geometry.levels.firstResidential)
  .map((b) => ({ ...b, to: Math.min(b.to, geometry.levels.sky[1]) }))

export function bandOfLevel(level: number): Band {
  return bands.find((b) => level >= b.from && level <= b.to) ?? bands[bands.length - 1]
}

const FACING: Record<Unit, Facing> = { '01': 'north-east', '02': 'south-east', '03': 'west' }
const TYPE: Record<Unit, HomeType> = { '01': 'A', '02': 'A', '03': 'B' }

// Deterministic 0..1 from a string (FNV-1a with an avalanche step). No Math.random, no dates.
function hash01(s: string): number {
  let x = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    x ^= s.charCodeAt(i)
    x = Math.imul(x, 0x01000193) >>> 0
  }
  x ^= x >>> 15
  x = Math.imul(x, 0x2c1b3c6d) >>> 0
  x ^= x >>> 12
  x = Math.imul(x, 0x297a2d39) >>> 0
  x ^= x >>> 15
  return (x >>> 0) / 4294967296
}
const SEED = 8649
function statusOf(id: string): Status {
  const r = hash01(`surmai-${SEED}-${id}`)
  return r < 0.45 ? 'sold' : r < 0.54 ? 'hold' : 'available'
}

export function rateFor(type: HomeType, level: number, facing: Facing): number {
  const base = homeTypes[type].baseRate + FLOOR_RISE * (level - geometry.levels.firstResidential)
  return facing === 'south-east' ? base * (1 + SOUTH_EAST_PREMIUM) : base
}
export function priceFor(type: HomeType, level: number, facing: Facing): number {
  const raw = homeTypes[type].carpet * rateFor(type, level, facing)
  return Math.round(raw / 1e5) * 1e5
}

/** The lines behind a price, for the sheet. Amounts in rupees. */
export function priceBuildUp(home: Home) {
  const t = homeTypes[home.type]
  const floors = home.level - geometry.levels.firstResidential
  const baseAmount = t.carpet * t.baseRate
  const riseAmount = t.carpet * FLOOR_RISE * floors
  const facingAmount = home.facing === 'south-east' ? (baseAmount + riseAmount) * SOUTH_EAST_PREMIUM : 0
  return {
    carpet: t.carpet,
    baseRate: t.baseRate,
    baseAmount,
    floors,
    riseRate: FLOOR_RISE * floors,
    riseAmount,
    facingAmount,
    total: home.price,
    effectiveRate: Math.round(home.price / t.carpet),
  }
}

function build(): Home[] {
  const out: Home[] = []
  const L = geometry.levels
  for (let level = L.firstResidential; level <= L.lastTypical; level++) {
    for (const unit of ['01', '02', '03'] as Unit[]) {
      const type = TYPE[unit]
      const facing = FACING[unit]
      const id = `${level}${unit}`
      out.push({
        id,
        level,
        unit,
        type,
        facing,
        carpet: homeTypes[type].carpet,
        outdoor: homeTypes[type].outdoor,
        price: priceFor(type, level, facing),
        status: statusOf(id),
        band: bandOfLevel(level).id,
      })
    }
  }
  for (const level of L.sky) {
    const id = `${level}01`
    out.push({
      id,
      level,
      unit: '01',
      type: 'S',
      facing: 'all',
      carpet: homeTypes.S.carpet,
      outdoor: homeTypes.S.outdoor,
      price: priceFor('S', level, 'all'),
      status: statusOf(id),
      band: bandOfLevel(level).id,
    })
  }
  return out
}

export const homes: Home[] = build()
const byId = new Map(homes.map((h) => [h.id, h]))

export function homeById(id: string): Home | undefined {
  return byId.get(id)
}
export function homesOnLevel(level: number): Home[] {
  return homes.filter((h) => h.level === level)
}

/** 76700000 → "₹7.67 Cr" (always two decimals so columns of prices line up). */
export function formatCr(price: number): string {
  return `₹${(price / 1e7).toFixed(2)} Cr`
}
/** 2100 → "2,100 sq ft" */
export function formatSqft(n: number): string {
  return `${new Intl.NumberFormat('en-IN').format(n)} sq ft`
}

export function facingLabel(f: Facing): string {
  return { 'north-east': 'North-east', 'south-east': 'South-east', west: 'West', all: 'All four sides' }[f]
}
/** What the home looks at, in a few words. */
export function facingView(f: Facing): string {
  return {
    'north-east': 'morning sun, the city to the north',
    'south-east': 'morning sun, the Aravalli ridge',
    west: 'north, west and south light, the sunset',
    all: 'the whole horizon',
  }[f]
}
export function statusLabel(s: Status): string {
  return { available: 'Available', hold: 'On hold', sold: 'Sold' }[s]
}
/** "17th", "2nd", "31st" */
export function ordinal(n: number): string {
  const v = n % 100
  const s = v >= 11 && v <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')
  return `${n}${s}`
}

/** The one price rule of this site: every "from" and every range counts homes on sale. If none is left, all homes. */
export function onSaleRange(list: Home[]): { from: number; to: number } {
  const open = list.filter((h) => h.status === 'available')
  const prices = (open.length ? open : list).map((h) => h.price)
  return { from: Math.min(...prices), to: Math.max(...prices) }
}
/** "₹7.70 Cr to ₹10.79 Cr", or a single price when only one home is on sale. */
export function rangeText({ from, to }: { from: number; to: number }): string {
  return from === to ? formatCr(from) : `${formatCr(from)} to ${formatCr(to)}`
}

export interface TypeSummary {
  type: HomeType
  total: number
  available: number
  hold: number
  sold: number
  /** Lowest and highest price among homes on sale. */
  from: number
  to: number
}
export function summaryOf(type: HomeType): TypeSummary {
  const list = homes.filter((h) => h.type === type)
  return {
    type,
    total: list.length,
    available: list.filter((h) => h.status === 'available').length,
    hold: list.filter((h) => h.status === 'hold').length,
    sold: list.filter((h) => h.status === 'sold').length,
    ...onSaleRange(list),
  }
}
export const totals = {
  homes: homes.length,
  available: homes.filter((h) => h.status === 'available').length,
  hold: homes.filter((h) => h.status === 'hold').length,
  sold: homes.filter((h) => h.status === 'sold').length,
  from: Math.min(...homes.map((h) => h.price)),
  to: Math.max(...homes.map((h) => h.price)),
  /** Lowest price among homes that can be bought today. */
  availableFrom: Math.min(...homes.filter((h) => h.status === 'available').map((h) => h.price)),
}

/** The closest available home to a sold or held one: same type first, then nearest level, then price. */
export function nearestAvailable(home: Home): Home | undefined {
  const pool = homes.filter((h) => h.status === 'available' && h.id !== home.id)
  const same = pool.filter((h) => h.type === home.type)
  const list = same.length ? same : pool
  return list
    .slice()
    .sort(
      (a, b) =>
        Math.abs(a.level - home.level) - Math.abs(b.level - home.level) ||
        Number(b.facing === home.facing) - Number(a.facing === home.facing) ||
        Math.abs(a.price - home.price) - Math.abs(b.price - home.price),
    )[0]
}
