// The whole catalogue. Pages, the cart and the assistant all read this file, so nothing drifts.
export type LampType = 'table' | 'floor' | 'wall' | 'pendant'
export type Material = 'brass' | 'glass' | 'cane' | 'fabric'
export type Room = 'living' | 'bedroom' | 'dining' | 'study' | 'verandah'

export interface Option {
  id: string
  label: string
  /** added to the base price */
  add?: number
  /** units left; undefined = plenty */
  stock?: number
  /** made to order: extra days before dispatch */
  lead?: number
  /** swatch colour for the picker */
  swatch?: string
  note?: string
}
export interface OptionGroup {
  id: 'finish' | 'shade' | 'cord' | 'bulb'
  label: string
  options: Option[]
}
export interface Lamp {
  slug: string
  name: string
  kind: string
  type: LampType
  materials: Material[]
  rooms: Room[]
  price: number
  line: string
  about: string
  height: string
  width: string
  holder: 'B22' | 'E27'
  maxWatt: number
  weight: string
  fitting: string
  groups: OptionGroup[]
}

const BULB: OptionGroup = {
  id: 'bulb',
  label: 'Bulb',
  options: [
    { id: 'none', label: 'No bulb', note: 'You fit your own. Check the holder type below.' },
    { id: 'warm', label: 'Warm 2700K LED, 7 W', add: 180, note: 'The everyday peeli batti. About 600 lumens.' },
    { id: 'amber', label: 'Extra-warm 2200K filament LED, 4 W', add: 260, note: 'Dimmer and more golden. Good for bedsides.' },
  ],
}
const cord = (lengths: boolean): OptionGroup => ({
  id: 'cord',
  label: lengths ? 'Cord drop' : 'Cord',
  options: lengths
    ? [
        { id: '1m', label: '1 m mustard braid' },
        { id: '1.5m', label: '1.5 m mustard braid', add: 150 },
        { id: '2.5m', label: '2.5 m mustard braid', add: 350, lead: 4, note: 'Cut and fitted to order.' },
      ]
    : [
        { id: 'mustard', label: 'Mustard braid', swatch: '#D9960F' },
        { id: 'black', label: 'Black braid', swatch: '#1c1a1d' },
        { id: 'ivory', label: 'Ivory braid', swatch: '#E9DFCB', stock: 4 },
      ],
})
const brass = (polishedStock?: number, lead?: number): OptionGroup => ({
  id: 'finish',
  label: 'Finish',
  options: [
    { id: 'antique', label: 'Antique brass', swatch: '#9A7434', note: 'Unlacquered. It darkens gently with age.' },
    { id: 'polished', label: 'Polished brass', add: 350, swatch: '#E2B655', stock: polishedStock, lead, note: 'Lacquered so it stays bright.' },
  ],
})
const cane: OptionGroup = {
  id: 'finish',
  label: 'Cane',
  options: [
    { id: 'natural', label: 'Natural cane', swatch: '#C99A5B' },
    { id: 'smoked', label: 'Smoked cane', add: 200, swatch: '#6B4A2E', stock: 5 },
  ],
}
const shade = (...opts: Option[]): OptionGroup => ({ id: 'shade', label: 'Shade', options: opts })
const IVORY: Option = { id: 'ivory', label: 'Ivory khadi', swatch: '#E9DFCB' }
const MUSTARD: Option = { id: 'mustard', label: 'Mustard cotton', swatch: '#D9960F' }
const ROSE: Option = { id: 'rose', label: 'Old rose silk', add: 250, swatch: '#B96558', stock: 0 }
const SAGE: Option = { id: 'sage', label: 'Sage linen', add: 150, swatch: '#9AA58A', stock: 6 }

export const lamps: Lamp[] = [
  {
    slug: 'chatai', name: 'Chatai', kind: 'Cane dome pendant', type: 'pendant', materials: ['cane', 'brass'], rooms: ['dining', 'verandah', 'living'], price: 3600,
    line: 'A split-cane dome that throws its own lattice on the wall.',
    about: 'Forty-four ribs of split cane are bent over a form and tied to three rings by hand. Lit, the dome draws a soft grid of shadow across the wall and ceiling; unlit, it is a light, airy basket over the table. The brass cap is spun on the lathe in our workshop.',
    height: '22 cm (shade)', width: '48 cm', holder: 'B22', maxWatt: 15, weight: '0.9 kg',
    fitting: 'Comes with a brass ceiling cup and hook. The cord is shortened at fitting time; any electrician can hang it in twenty minutes.',
    groups: [cane, cord(true), BULB],
  },
  {
    slug: 'kansa', name: 'Kansa', kind: 'Turned brass table lamp', type: 'table', materials: ['brass', 'fabric'], rooms: ['living', 'bedroom'], price: 4850,
    line: 'A baluster of solid brass under a hand-stitched drum shade.',
    about: 'The stem is turned from one brass casting, the way Moradabad has made lota and candle stands for two hundred years. The drum shade is khadi over a wire frame, stitched not glued, so it can be re-covered when you repaint the room.',
    height: '50 cm', width: '31 cm', holder: 'B22', maxWatt: 40, weight: '2.4 kg',
    fitting: '2 m braided cord with an inline rocker switch and a 6 A two-pin plug. Nothing to install.',
    groups: [brass(3), shade(IVORY, MUSTARD, ROSE), cord(false), BULB],
  },
  {
    slug: 'moti', name: 'Moti', kind: 'Opal globe table lamp', type: 'table', materials: ['glass', 'brass'], rooms: ['bedroom', 'living', 'study'], price: 3250,
    line: 'One mouth-blown opal globe on a short brass foot.',
    about: 'The globe is blown in Firozabad in three-layer opal glass, so you see an even pearl of light and never the bulb. It gives a low, round glow that is kind at a bedside and on a bookshelf.',
    height: '28 cm', width: '23 cm', holder: 'E27', maxWatt: 9, weight: '1.6 kg',
    fitting: '2 m braided cord with an inline rocker switch and a 6 A two-pin plug. LED bulbs only: the globe is closed.',
    groups: [brass(8), cord(false), BULB],
  },
  {
    slug: 'surahi', name: 'Surahi', kind: 'Amber glass table lamp', type: 'table', materials: ['glass', 'fabric', 'brass'], rooms: ['living', 'bedroom'], price: 5400,
    line: 'A water-pot shape in amber glass with a mustard cone shade.',
    about: 'The base borrows the long neck of a surahi and is blown in amber glass thick enough to feel heavy in the hand. The cone shade sends most of the light down onto the table and lets a warm band glow through the cloth.',
    height: '52 cm', width: '37 cm', holder: 'B22', maxWatt: 40, weight: '2.9 kg',
    fitting: '2 m braided cord with an inline rocker switch and a 6 A two-pin plug. Nothing to install.',
    groups: [shade(MUSTARD, IVORY, SAGE), cord(false), BULB],
  },
  {
    slug: 'ghanti', name: 'Ghanti', kind: 'Brass bell pendant', type: 'pendant', materials: ['brass'], rooms: ['dining', 'study', 'living'], price: 4200,
    line: 'A spun brass bell, white inside, for a pool of light on the table.',
    about: 'Spun from a single brass disc and enamelled white inside, the bell keeps the light where you need it: on the dining table, the kitchen counter, the desk. Hang two or three in a row over a long table.',
    height: '20 cm (shade)', width: '30 cm', holder: 'B22', maxWatt: 25, weight: '1.1 kg',
    fitting: 'Comes with a brass ceiling cup and hook. Hang the rim 70–80 cm above a dining table.',
    groups: [brass(undefined, 12), cord(true), BULB],
  },
  {
    slug: 'tokri', name: 'Tokri', kind: 'Cane basket table lamp', type: 'table', materials: ['cane', 'brass'], rooms: ['verandah', 'living', 'bedroom'], price: 2950,
    line: 'A woven cane basket that scatters diamonds of light.',
    about: 'Woven on the diagonal like a fruit basket, the Tokri is as much shadow as lamp. On a side table it throws a wide net of light over the wall behind. Keep it under cover on a verandah; cane does not like rain.',
    height: '37 cm', width: '30 cm', holder: 'B22', maxWatt: 15, weight: '0.8 kg',
    fitting: '2 m braided cord with an inline rocker switch and a 6 A two-pin plug. Nothing to install.',
    groups: [cane, cord(false), BULB],
  },
  {
    slug: 'taak', name: 'Taak', kind: 'Brass wall light with globe', type: 'wall', materials: ['brass', 'glass'], rooms: ['bedroom', 'living', 'verandah'], price: 2450,
    line: 'A small opal globe on a brass arm, for either side of a bed or mirror.',
    about: 'Named after the wall niche where the evening lamp was kept. A round back plate, one curved arm, one opal globe. It is small on purpose: a pair either side of a bed or a mirror is enough.',
    height: '27 cm', width: '17 cm, stands 16 cm off the wall', holder: 'E27', maxWatt: 9, weight: '0.7 kg',
    fitting: 'Hard-wired: it has no plug. The back plate covers a standard 3-inch round junction box. Ask your electrician; it takes about half an hour.',
    groups: [brass(6), BULB],
  },
  {
    slug: 'seedha', name: 'Seedha', kind: 'Brass floor lamp', type: 'floor', materials: ['brass', 'fabric'], rooms: ['living', 'study', 'bedroom'], price: 9800,
    line: 'A plain brass stem, a heavy base and a wide khadi shade.',
    about: 'Seedha means straight, and that is the whole design. The base is weighted with a cast-iron core so the lamp stays put beside a sofa. The stem unscrews into two pieces for delivery.',
    height: '156 cm', width: '43 cm', holder: 'B22', maxWatt: 60, weight: '6.8 kg',
    fitting: '2.5 m braided cord with a foot switch and a 6 A two-pin plug. The stem screws together in a minute; no tools.',
    groups: [brass(undefined, 12), shade(IVORY, MUSTARD, SAGE), BULB],
  },
  {
    slug: 'jharokha', name: 'Jharokha', kind: 'Cane wall light', type: 'wall', materials: ['cane', 'brass'], rooms: ['verandah', 'living', 'dining'], price: 2750,
    line: 'A cane lantern on a brass arm that stripes the wall with light.',
    about: 'Forty ribs of cane, close together, so the wall behind is combed with fine lines of light. It is at its best on a plain wall in a passage or a covered verandah.',
    height: '36 cm', width: '21 cm, stands 17 cm off the wall', holder: 'B22', maxWatt: 15, weight: '0.6 kg',
    fitting: 'Hard-wired: it has no plug. The back plate covers a standard 3-inch round junction box. For covered spaces only.',
    groups: [cane, BULB],
  },
  {
    slug: 'chhatri', name: 'Chhatri', kind: 'Brass dome desk lamp', type: 'table', materials: ['brass'], rooms: ['study', 'bedroom'], price: 3900,
    line: 'A brass umbrella that keeps the light on the page.',
    about: 'A low dome, white inside, over a thin stem. Nearly all the light falls in a circle on the desk, so it is a good reading and homework lamp and does not glare at the person opposite.',
    height: '42 cm', width: '32 cm', holder: 'B22', maxWatt: 25, weight: '1.9 kg',
    fitting: '2 m braided cord with an inline rocker switch and a 6 A two-pin plug. Nothing to install.',
    groups: [brass(2), cord(false), BULB],
  },
  {
    slug: 'chaand', name: 'Chaand', kind: 'Arc floor lamp with opal globe', type: 'floor', materials: ['brass', 'glass'], rooms: ['living', 'bedroom'], price: 11500,
    line: 'A dark bronze arc that holds a moon over the armchair.',
    about: 'The stem leans back, curves over and lets a large opal globe hang just above head height. The bronze finish is brass, darkened in the workshop and waxed. It needs a corner with about 60 cm of clear space.',
    height: '150 cm', width: '50 cm reach', holder: 'E27', maxWatt: 12, weight: '8.2 kg',
    fitting: '2.5 m braided cord with a foot switch and a 6 A two-pin plug. Two-piece stem, assembled with the Allen key in the box. LED bulbs only.',
    groups: [
      { id: 'finish', label: 'Finish', options: [
        { id: 'bronze', label: 'Dark bronze', swatch: '#4A3320', note: 'Brass, darkened and waxed.' },
        { id: 'antique', label: 'Antique brass', add: 600, swatch: '#9A7434', lead: 12, note: 'Made to order.' },
      ] },
      BULB,
    ],
  },
  {
    slug: 'teen', name: 'Teen Moti', kind: 'Three-globe pendant', type: 'pendant', materials: ['glass', 'brass'], rooms: ['living', 'dining', 'bedroom'], price: 7900,
    line: 'Three opal globes at three heights, from one ceiling cup.',
    about: 'Three sizes of opal globe on three mustard cords, gathered into a single brass ceiling cup. Over a stairwell, a corner table or beside a bed it does the work of a small chandelier without the fuss.',
    height: 'drops 40–110 cm', width: '45 cm', holder: 'E27', maxWatt: 9, weight: '2.2 kg',
    fitting: 'One ceiling point. Each cord is set to length at fitting time. LED bulbs only (three needed; the bulb option adds three).',
    groups: [brass(4), cord(true), { ...BULB, options: BULB.options.map((o) => ({ ...o, add: o.add ? o.add * 3 : undefined })) }],
  },
]

export const TYPES: { id: LampType; label: string; plural: string }[] = [
  { id: 'table', label: 'Table', plural: 'Table lamps' },
  { id: 'floor', label: 'Floor', plural: 'Floor lamps' },
  { id: 'wall', label: 'Wall', plural: 'Wall lights' },
  { id: 'pendant', label: 'Pendant', plural: 'Pendants' },
]
export const MATERIALS: { id: Material; label: string }[] = [
  { id: 'brass', label: 'Brass' },
  { id: 'glass', label: 'Glass' },
  { id: 'cane', label: 'Cane' },
  { id: 'fabric', label: 'Fabric shade' },
]
export const ROOMS: { id: Room; label: string }[] = [
  { id: 'living', label: 'Living room' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'dining', label: 'Dining' },
  { id: 'study', label: 'Study' },
  { id: 'verandah', label: 'Verandah' },
]
export const PRICES = [
  { id: 'u3', label: 'Under ₹3,000', min: 0, max: 2999 },
  { id: '3to6', label: '₹3,000 – ₹6,000', min: 3000, max: 6000 },
  { id: 'o6', label: 'Above ₹6,000', min: 6001, max: 1e9 },
]

export const bySlug = (slug: string) => lamps.find((l) => l.slug === slug)

export type Choice = Record<string, string>
export const defaultChoice = (lamp: Lamp): Choice =>
  Object.fromEntries(lamp.groups.map((g) => [g.id, (g.options.find((o) => o.stock !== 0) ?? g.options[0]).id]))
export const chosen = (lamp: Lamp, choice: Choice) =>
  lamp.groups.map((g) => ({ group: g, option: g.options.find((o) => o.id === choice[g.id]) ?? g.options[0] }))
export const priceOf = (lamp: Lamp, choice: Choice) => chosen(lamp, choice).reduce((sum, c) => sum + (c.option.add ?? 0), lamp.price)
export function availability(lamp: Lamp, choice: Choice): { state: 'in' | 'low' | 'order' | 'out'; left?: number; days: number; text: string } {
  const picks = chosen(lamp, choice).map((c) => c.option)
  const stocks = picks.map((o) => o.stock).filter((s): s is number => s != null)
  const left = stocks.length ? Math.min(...stocks) : undefined
  const lead = Math.max(0, ...picks.map((o) => o.lead ?? 0))
  if (left === 0) return { state: 'out', left: 0, days: 0, text: 'Out of stock in this combination' }
  if (lead > 0) return { state: 'order', left, days: lead, text: `Made to order: leaves the workshop in ${lead} days` }
  if (left != null && left <= 6) return { state: 'low', left, days: 2, text: `Only ${left} left: leaves the workshop in 2 working days` }
  return { state: 'in', left, days: 2, text: 'In stock: leaves the workshop in 2 working days' }
}
export const choiceLabel = (lamp: Lamp, choice: Choice) => chosen(lamp, choice).map((c) => c.option.label).join(' · ')
