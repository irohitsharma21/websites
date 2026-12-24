// The bake schedule. Everything on the site that mentions a time is derived from this file.
// Times are minutes after midnight, India time.

export const OVEN_ON = 4 * 60 + 30 // the oven is lit
export const FIRST_OUT = 6 * 60 // pehli khep
export const OPEN = 7 * 60 // shutter up
export const CLOSE = 21 * 60 // shutter down
export const LAST_PICKUP = 20 * 60 + 30

export interface Bake {
  id: string
  name: string
  /** Short name used in the big statement on the home page. */
  head: string
  /** "Veg puffs come out" vs "Milk bread comes out". */
  many: boolean
  img: string
  price: number
  unit: string
  /** When each batch comes out of the oven. */
  outs: number[]
  /** Minutes in the oven. */
  oven: number
  /** Minutes it stays warm on the counter. */
  warm: number
  /** How many one pre-order may take from a single batch. */
  limit: number
  /** Size of one batch, in the unit sold. */
  batch: string
  line: string
  /** Whole cakes: ordered a day ahead. */
  cake?: boolean
}

const h = (hh: number, mm = 0) => hh * 60 + mm

export const BAKES: Bake[] = [
  {
    id: 'pav', name: 'Ladi pav', head: 'Ladi pav', many: false, img: 'bakes/pav', price: 40, unit: 'ladi of 6',
    outs: [h(6), h(17, 30)], oven: 18, warm: 40, limit: 6, batch: '60 ladis',
    line: 'Soft, pull-apart pav, brushed with butter the second it leaves the oven. The first thing out every day.',
  },
  {
    id: 'milk-bread', name: 'Milk bread', head: 'Milk bread', many: false, img: 'bakes/milk-bread', price: 55, unit: '400 g loaf',
    outs: [h(6, 40)], oven: 32, warm: 45, limit: 3, batch: '48 loaves',
    line: 'A tall, square loaf made with full-cream milk. Sliced thick or left whole, as you like.',
  },
  {
    id: 'bun', name: 'Butter bun', head: 'Butter buns', many: true, img: 'bakes/bun', price: 15, unit: 'each',
    outs: [h(7, 30)], oven: 16, warm: 35, limit: 12, batch: '120 buns',
    line: 'Slightly sweet, glazed on top. Split one, add a slab of white butter, and that is bun maska.',
  },
  {
    id: 'puff', name: 'Veg puff', head: 'Veg puffs', many: true, img: 'bakes/puff', price: 25, unit: 'each',
    outs: [h(9, 30), h(16)], oven: 22, warm: 30, limit: 8, batch: '96 puffs',
    line: 'Potato, peas and a little green chilli in pastry we fold ourselves. Two batches, because 4 pm needs its own.',
  },
  {
    id: 'patties', name: 'Paneer patty', head: 'Patties', many: true, img: 'bakes/patties', price: 35, unit: 'each',
    outs: [h(10, 15), h(16, 30)], oven: 24, warm: 30, limit: 8, batch: '72 patties',
    line: 'Round, crimped and heavy with paneer and kasuri methi. Best in the ten minutes after they come out.',
  },
  {
    id: 'fruit-cake', name: 'Fruit cake', head: 'Fruit cake', many: false, img: 'bakes/fruit-cake', price: 180, unit: '300 g slab',
    outs: [h(12)], oven: 50, warm: 60, limit: 4, batch: '30 slabs',
    line: 'The tutti-frutti tea cake every Doon childhood had in its tiffin. Cut into slabs at noon, never iced.',
  },
  {
    id: 'nankhatai', name: 'Nankhatai', head: 'Nankhatai', many: false, img: 'bakes/nankhatai', price: 140, unit: '250 g box',
    outs: [h(13, 30)], oven: 20, warm: 40, limit: 4, batch: '40 boxes',
    line: 'Ghee, besan and cardamom, cracked on top the way they should be. Boxed while still a little warm.',
  },
  {
    id: 'rusk', name: 'Suji rusk', head: 'Suji rusk', many: false, img: 'bakes/rusk', price: 90, unit: '300 g packet',
    outs: [h(15)], oven: 45, warm: 30, limit: 4, batch: '50 packets',
    line: 'Baked once as a loaf in the morning, sliced, and baked again till it snaps. Made for dunking in chai.',
  },
  {
    id: 'plum-cake', name: 'Plum cake, whole', head: 'Plum cake', many: false, img: 'bakes/plum-cake', price: 520, unit: '500 g cake',
    outs: [h(12)], oven: 70, warm: 0, limit: 2, batch: 'to order', cake: true,
    line: 'Dark, with soaked raisins, orange peel and almonds. Baked to order, so it needs a day’s notice.',
  },
]

export const bakeById = (id: string) => BAKES.find((b) => b.id === id)

export interface OvenEvent {
  id: string
  bake: Bake
  out: number
  /** 0 = first batch of that bake today, 1 = second. */
  nth: number
}

/** Every batch of the day in order (whole cakes are to order, so they are not on the board). */
export const EVENTS: OvenEvent[] = BAKES.filter((b) => !b.cake)
  .flatMap((bake) => bake.outs.map((out, nth) => ({ id: `${bake.id}-${nth}`, bake, out, nth })))
  .sort((a, b) => a.out - b.out)

export type Phase = 'asleep' | 'lit' | 'early' | 'open' | 'closed'

export const isLit = (t: number) => t >= FIRST_OUT && t < CLOSE

export function phaseAt(t: number): Phase {
  if (t < OVEN_ON) return 'asleep'
  if (t < FIRST_OUT) return 'lit'
  if (t < OPEN) return 'early'
  if (t < CLOSE) return 'open'
  return 'closed'
}

export interface OvenState {
  phase: Phase
  last: OvenEvent | null
  next: OvenEvent | null
  /** Minutes since the last batch came out. */
  ago: number
  /** Minutes until the next batch (tomorrow's first if today is over). */
  until: number
  /** The batch that is in the oven right now, if any. */
  baking: OvenEvent | null
  /** 0–1 through the bake. */
  progress: number
}

export function ovenState(t: number): OvenState {
  let last: OvenEvent | null = null
  let next: OvenEvent | null = null
  for (const e of EVENTS) {
    if (e.out <= t) last = e
    else if (!next) next = e
  }
  const baking = EVENTS.find((e) => t >= e.out - e.bake.oven && t < e.out) ?? null
  return {
    phase: phaseAt(t),
    last,
    next,
    ago: last ? t - last.out : 0,
    until: next ? next.out - t : 1440 - t + FIRST_OUT,
    baking,
    progress: baking ? (t - (baking.out - baking.bake.oven)) / baking.bake.oven : 0,
  }
}

/** The latest batch of a bake that is out by `t`, or null. */
export function batchOutBy(b: Bake, t: number): number | null {
  let found: number | null = null
  for (const o of b.outs) if (o <= t) found = o
  return found
}

/** What happens around the oven when nothing is coming out of it. Shown on the day tape. */
export const NOTES = [
  { t: 60, label: 'Dough proving', row: 0 },
  { t: 180, label: 'Dough proving', row: 0 },
  { t: OVEN_ON, label: 'Oven stoked', row: 0 },
  { t: 5 * 60 + 42, label: 'Pav goes in', row: 1 },
  { t: 19 * 60, label: 'Last chai orders 8:30', row: 0 },
  { t: 21 * 60 + 25, label: 'Bread sliced for rusk', row: 0 },
  { t: 22 * 60 + 45, label: 'Dough mixed for morning', row: 1 },
]

export const CAFE = [
  { name: 'Cutting chai', price: 20, note: 'half glass, strong' },
  { name: 'Kulhad masala chai', price: 35, note: 'ginger and cardamom' },
  { name: 'Filter coffee', price: 50, note: 'steel tumbler' },
  { name: 'Bun maska', price: 45, note: 'butter bun, white butter' },
  { name: 'Puff and chai', price: 40, note: '4 pm to 6 pm' },
  { name: 'Rusk plate', price: 25, note: 'four pieces, for dunking' },
]
