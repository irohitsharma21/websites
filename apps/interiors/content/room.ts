// Everything the room can be. Ids are short because they travel in the share link.

export type Surface = 'wall' | 'floor' | 'sofa' | 'time'

export interface WallOption { id: string; name: string; short: string; ink: string; note: string; hex: string; rate: [number, number] }
export interface FloorOption { id: string; name: string; short: string; note: string; file: string; swatch: string; tint: [number, number, number]; rate: [number, number] }
export interface SofaOption { id: string; name: string; short: string; note: string; hex: string; cost: [number, number] }
export interface TimeOption { id: string; name: string; short: string; note: string; atlas: string }

export const walls: WallOption[] = [
  { id: 'sage', name: 'Plaster sage', short: 'Sage', note: 'Lime plaster, trowelled', hex: '#D0D5C6', ink: '#2E4A3A', rate: [85, 110] },
  { id: 'chuna', name: 'Chuna white', short: 'Chuna', note: 'Slaked-lime wash, two coats', hex: '#EDE8DC', ink: '#BF8C6B', rate: [38, 55] },
  { id: 'clay', name: 'Multani clay', short: 'Clay', note: 'Clay paint, matt', hex: '#D2A98A', ink: '#F1ECE0', rate: [60, 80] },
  { id: 'bottle', name: 'Bottle green', short: 'Bottle green', note: 'Mineral paint, dead flat', hex: '#34503F', ink: '#CBD2BF', rate: [55, 75] },
]

export const floors: FloorOption[] = [
  { id: 'oak', name: 'Oak herringbone', short: 'oak', note: 'Engineered oak, oiled', file: 'floor-oak', swatch: '#B98F5E', tint: [1, 1, 1], rate: [420, 560] },
  { id: 'stone', name: 'Honed cream marble', short: 'marble', note: '2 × 2 ft slabs, honed', file: 'floor-stone', swatch: '#D9CFB6', tint: [1, 1, 1], rate: [260, 340] },
  { id: 'walnut', name: 'Walnut plank', short: 'walnut', note: 'Wide plank, satin', file: 'floor-walnut', swatch: '#6B4630', tint: [1, 1, 1], rate: [480, 640] },
]

export const sofas: SofaOption[] = [
  { id: 'oat', name: 'Oat linen', short: 'oat', note: 'Washed linen blend', hex: '#CFC5B0', cost: [24000, 32000] },
  { id: 'rust', name: 'Rust velvet', short: 'rust', note: 'Cotton velvet', hex: '#9C4B2B', cost: [30000, 42000] },
  { id: 'moss', name: 'Moss bouclé', short: 'moss', note: 'Wool-mix bouclé', hex: '#66714A', cost: [34000, 46000] },
  { id: 'neel', name: 'Neel cotton', short: 'neel', note: 'Handloom cotton, indigo-dyed', hex: '#33426B', cost: [22000, 30000] },
]

export const times: TimeOption[] = [
  { id: 'morning', name: '8 am', short: 'Low sun', note: 'Low sun on the back wall', atlas: 'morning' },
  { id: 'noon', name: '1 pm', short: 'High sun', note: 'High sun, bright floor', atlas: 'noon' },
  { id: 'evening', name: '8 pm', short: 'Lamps on', note: 'Lamps on, sky gone blue', atlas: 'evening' },
]

export interface Look { wall: string; floor: string; sofa: string; time: string }

export const defaultLook: Look = { wall: 'sage', floor: 'oak', sofa: 'rust', time: 'morning' }

export const presets: { id: string; name: string; line: string; alt: string; look: Look }[] = [
  { id: 'aminabad', name: 'Aminabad', line: 'A dining room: chuna walls, cream marble, indigo seats. An old-city house with its ceiling left high.', alt: 'A white dining room with a teak table, indigo seats, three cane lamps and a tall window on the garden', look: { wall: 'chuna', floor: 'stone', sofa: 'neel', time: 'noon' } },
  { id: 'qaiserbagh', name: 'Qaiserbagh', line: 'A bedroom: bottle green, walnut boards, oat linen. Made for the hour the lamps come on.', alt: 'A bottle-green bedroom with a rust channelled headboard, oat linen, two brass lamps lit and the garden dark outside', look: { wall: 'bottle', floor: 'walnut', sofa: 'oat', time: 'evening' } },
  { id: 'gomti', name: 'Gomti', line: 'A drawing room: clay walls, oak herringbone, moss chairs. A window seat, a wall of books, no television.', alt: 'A clay-coloured drawing room with moss armchairs, a wall of books, a striped dhurrie and a long window seat in the sun', look: { wall: 'clay', floor: 'oak', sofa: 'moss', time: 'morning' } },
]

// The room in the picture: a 14 ft 6 in × 16 ft drawing room with a 9 ft 6 in ceiling.
export const roomFacts = { floorSqft: 232, wallSqft: 505, label: '14 ft 6 in × 16 ft drawing room' }

// Reference albedo the neutral layers were rendered with (linear), see blender/room.py REF.
export const REF = { wall: 0.7, floor: 0.55, sofa: 0.92 }

// Frame geometry (fractions of the 1600 × 1200 frame, origin top-left), from the camera in blender/room.py.
export const FRAME = { w: 1600, h: 1200, vanish: [0.5, 0.38] as [number, number], floorLine: 0.598, sofaBox: [0.335, 0.4, 0.665, 0.67] as [number, number, number, number] }
