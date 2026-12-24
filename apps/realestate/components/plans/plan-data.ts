// Room layouts for the three plans, in the same metre coordinates as content/geometry.json
// (origin at the centre of the plate, +x east, +y north). Each layout tiles its outline exactly.
// Unit 02 is unit 01 mirrored about the x axis; that is done in code, not written out twice.
import geometry from '@/content/geometry.json'
import type { HomeType, Unit } from '@/content/homes'

export type Pt = [number, number]
export type RoomKind = 'main' | 'wet' | 'service' | 'circ' | 'out'

export interface Room {
  id: string
  name: string
  /** Short lettering used when the full name does not fit the room on the sheet. */
  abbr?: string
  kind: RoomKind
  /** Rectangle [x0, y0, x1, y1] or a polygon. */
  rect?: [number, number, number, number]
  poly?: Pt[]
  /** Where the lettering sits, for L-shaped rooms. */
  labelAt?: Pt
  /** Clear size to quote [along x, along y] when the room is not a plain rectangle. */
  size?: [number, number]
  /** Show the size under the name on the drawing. */
  dims?: boolean
  /** Leave out of the room schedule (outdoor slabs are listed separately). */
  unlisted?: boolean
}

export interface Door {
  a: Pt
  b: Pt
  /** door: a leaf with its swing. opening: no leaf. entry: the front door. */
  kind?: 'door' | 'opening' | 'entry'
  /** Which end the leaf is hung on. */
  hinge?: 'a' | 'b'
  /** Unit vector the leaf opens towards. */
  swing?: Pt
}

export interface PlanLayout {
  type: HomeType
  rooms: Room[]
  doors: Door[]
  /** Outline of the heated interior (for hit areas and bounds). */
  bounds: [number, number, number, number]
  /** Where the lift lobby is, for the entrance note. */
  entry: Pt[]
}

const G = geometry.glass
const P = geometry.plate

const A: PlanLayout = {
  type: 'A',
  bounds: [-5, 0, P.x1, P.y1],
  entry: [[5, 0.6]],
  rooms: [
    { id: 'living', name: 'Living and dining', abbr: 'Living', kind: 'main', dims: true, size: [10.6, 6.5], labelAt: [12.2, 7.7], poly: [[7, 5.4], [G.east, 5.4], [G.east, G.north], [13, G.north], [13, 9.9], [7, 9.9]] },
    { id: 'master', name: 'Master bedroom', abbr: 'Master', kind: 'main', dims: true, rect: [12.4, 0, G.east, 5.4] },
    { id: 'mward', name: 'Master dressing', abbr: 'Dress', kind: 'service', rect: [10.2, 3, 12.4, 5.4] },
    { id: 'mbath', name: 'Master bath', abbr: 'Bath', kind: 'wet', rect: [10.2, 0, 12.4, 3] },
    { id: 'bed2', name: 'Bedroom 2', abbr: 'Bed 2', kind: 'main', dims: true, rect: [-5, 7.4, 0, G.north] },
    { id: 'ward2', name: 'Dressing 2', abbr: 'Dress', kind: 'service', rect: [-3, 5.4, 0, 7.4] },
    { id: 'bath2', name: 'Bath 2', abbr: 'Bath', kind: 'wet', rect: [-5, 5.4, -3, 7.4] },
    { id: 'bed3', name: 'Bedroom 3', abbr: 'Bed 3', kind: 'main', dims: true, rect: [0, 7.4, 3.9, G.north] },
    { id: 'ward3', name: 'Dressing 3', abbr: 'Dress', kind: 'service', rect: [0, 5.4, 1.9, 7.4] },
    { id: 'bath3', name: 'Bath 3', abbr: 'Bath', kind: 'wet', rect: [1.9, 5.4, 3.9, 7.4] },
    { id: 'kitchen', name: 'Kitchen', kind: 'main', dims: true, rect: [3.9, 5.4, 7, 9.9] },
    { id: 'utility', name: 'Utility', abbr: 'Util.', kind: 'wet', rect: [3.9, 9.9, 7, G.north] },
    { id: 'foyer', name: 'Foyer', kind: 'circ', rect: [5, 0, 7.8, 3.4] },
    { id: 'gallery', name: 'Gallery', kind: 'circ', rect: [5, 3.4, 10.2, 5.4] },
    { id: 'passage', name: 'Passage', kind: 'circ', rect: [-3.4, 4, 5, 5.4] },
    { id: 'powder', name: 'Powder room', abbr: 'Powder', kind: 'wet', rect: [7.8, 2, 10.2, 3.4] },
    { id: 'staff', name: 'Staff room', abbr: 'Staff', kind: 'service', rect: [7.8, 0, 10.2, 2] },
    { id: 'pooja', name: 'Pooja', kind: 'service', rect: [-5, 4, -3.4, 5.4] },
    { id: 'loggia', name: 'Loggia', kind: 'out', labelAt: [11.3, 10.9], rect: [7, 9.9, 13, G.north] },
    { id: 'deck', name: 'Deck', kind: 'out', rect: [G.east, 0, P.x1, P.y1] },
  ],
  doors: [
    { a: [5, 0.15], b: [5, 1.05], kind: 'entry', hinge: 'a', swing: [1, 0] },
    { a: [5.3, 3.4], b: [7.5, 3.4], kind: 'opening' },
    { a: [7.8, 0.3], b: [7.8, 1.1], hinge: 'a', swing: [1, 0] },
    { a: [7.8, 2.4], b: [7.8, 3.2], hinge: 'b', swing: [1, 0] },
    { a: [7.3, 5.4], b: [9.9, 5.4], kind: 'opening' },
    { a: [5.5, 5.4], b: [6.4, 5.4], hinge: 'a', swing: [0, 1] },
    { a: [4.3, 9.9], b: [5.1, 9.9], hinge: 'a', swing: [0, 1] },
    { a: [10.2, 3.8], b: [10.2, 4.7], hinge: 'a', swing: [1, 0] },
    { a: [12.4, 3.9], b: [12.4, 4.8], hinge: 'b', swing: [1, 0] },
    { a: [10.8, 3], b: [11.6, 3], hinge: 'a', swing: [0, -1] },
    { a: [5, 4.2], b: [5, 5.2], kind: 'opening' },
    { a: [0.4, 5.4], b: [1.3, 5.4], hinge: 'a', swing: [0, 1] },
    { a: [0.4, 7.4], b: [1.5, 7.4], kind: 'opening' },
    { a: [1.9, 6], b: [1.9, 6.8], hinge: 'a', swing: [1, 0] },
    { a: [-1.5, 5.4], b: [-0.6, 5.4], hinge: 'b', swing: [0, 1] },
    { a: [-1.7, 7.4], b: [-0.5, 7.4], kind: 'opening' },
    { a: [-3, 6], b: [-3, 6.8], hinge: 'a', swing: [-1, 0] },
    { a: [-3.4, 4.3], b: [-3.4, 5.1], hinge: 'a', swing: [1, 0] },
  ],
}

const B: PlanLayout = {
  type: 'B',
  bounds: [P.x0, P.y0, -5, P.y1],
  entry: [[-5, 0]],
  rooms: [
    { id: 'living', name: 'Living and dining', abbr: 'Living', kind: 'main', dims: true, rect: [G.west, -4, -9, 4] },
    { id: 'master', name: 'Master bedroom', abbr: 'Master', kind: 'main', dims: true, rect: [G.west, -9.9, -12.4, -4] },
    { id: 'mward', name: 'Master dressing', abbr: 'Dress', kind: 'service', rect: [-12.4, -9.9, -10.6, -5.4] },
    { id: 'mbath', name: 'Master bath', abbr: 'Bath', kind: 'wet', rect: [G.west, G.south, -14, -9.9] },
    { id: 'bed2', name: 'Bedroom 2', abbr: 'Bed 2', kind: 'main', dims: true, rect: [G.west, 4, -13.6, 9.9] },
    { id: 'bath2', name: 'Bath 2', abbr: 'Bath', kind: 'wet', rect: [G.west, 9.9, -15.6, G.north] },
    { id: 'ward2', name: 'Dressing 2', abbr: 'Dress', kind: 'service', rect: [-15.6, 9.9, -14, G.north] },
    { id: 'bed3', name: 'Bedroom 3', abbr: 'Bed 3', kind: 'main', dims: true, rect: [-13.6, 5.4, -9.6, 9.9] },
    { id: 'bath3', name: 'Bath 3', abbr: 'Bath', kind: 'wet', rect: [-9.6, 5.4, -8, 7.6] },
    { id: 'ward3', name: 'Dressing 3', abbr: 'Dress', kind: 'service', rect: [-9.6, 7.6, -8, 9.9] },
    { id: 'bed4', name: 'Bedroom 4', abbr: 'Bed 4', kind: 'main', dims: true, rect: [-10.6, -9.9, -5, -5.4] },
    { id: 'bath4', name: 'Bath 4', abbr: 'Bath', kind: 'wet', rect: [-8, G.south, -5, -9.9] },
    { id: 'kitchen', name: 'Kitchen', kind: 'main', dims: true, rect: [-8, 4, -5, 9] },
    { id: 'utility', name: 'Utility', abbr: 'Util.', kind: 'wet', rect: [-8, 9, -5, G.north] },
    { id: 'foyer', name: 'Foyer', kind: 'circ', rect: [-7.4, -1.6, -5, 1.6] },
    { id: 'gallery', name: 'Gallery', kind: 'circ', rect: [-9, -4, -7.4, 4] },
    { id: 'passageN', name: 'Passage', kind: 'circ', rect: [-13.6, 4, -8, 5.4] },
    { id: 'passageS', name: 'Passage', kind: 'circ', rect: [-12.4, -5.4, -8, -4] },
    { id: 'powder', name: 'Powder room', abbr: 'Powder', kind: 'wet', rect: [-7.4, 1.6, -5, 4] },
    { id: 'staff', name: 'Staff room', abbr: 'Staff', kind: 'service', rect: [-7.4, -4, -5, -1.6] },
    { id: 'pooja', name: 'Pooja', kind: 'service', rect: [-8, -5.4, -5, -4] },
    { id: 'loggiaN', name: 'North loggia', abbr: 'Loggia', kind: 'out', labelAt: [-11.8, 10.9], rect: [-14, 9.9, -8, G.north] },
    { id: 'loggiaS', name: 'South loggia', abbr: 'Loggia', kind: 'out', labelAt: [-11.8, -10.9], rect: [-14, G.south, -8, -9.9] },
    { id: 'deck', name: 'West deck', abbr: 'Deck', kind: 'out', rect: [P.x0, P.y0, G.west, P.y1] },
  ],
  doors: [
    { a: [-5, -0.5], b: [-5, 0.5], kind: 'entry', hinge: 'a', swing: [-1, 0] },
    { a: [-7.4, -1.3], b: [-7.4, 1.3], kind: 'opening' },
    { a: [-9, -2.2], b: [-9, 2.2], kind: 'opening' },
    { a: [-7.4, 2.2], b: [-7.4, 3], hinge: 'a', swing: [1, 0] },
    { a: [-7.4, -3], b: [-7.4, -2.2], hinge: 'b', swing: [1, 0] },
    { a: [-8.85, 4], b: [-8.1, 4], kind: 'opening' },
    { a: [-8, 4.25], b: [-8, 5.15], hinge: 'a', swing: [1, 0] },
    { a: [-7.4, 9], b: [-6.6, 9], hinge: 'a', swing: [0, 1] },
    { a: [-11, 5.4], b: [-10.1, 5.4], hinge: 'a', swing: [0, 1] },
    { a: [-9.6, 6.1], b: [-9.6, 6.9], hinge: 'a', swing: [1, 0] },
    { a: [-9.6, 8.2], b: [-9.6, 9.3], kind: 'opening' },
    { a: [-13.6, 4.25], b: [-13.6, 5.15], hinge: 'a', swing: [-1, 0] },
    { a: [-17, 9.9], b: [-16.2, 9.9], hinge: 'a', swing: [0, 1] },
    { a: [-15.3, 9.9], b: [-14.3, 9.9], kind: 'opening' },
    { a: [-8.85, -4], b: [-8.1, -4], kind: 'opening' },
    { a: [-8, -5.1], b: [-8, -4.3], hinge: 'b', swing: [1, 0] },
    { a: [-9.7, -5.4], b: [-8.8, -5.4], hinge: 'a', swing: [0, -1] },
    { a: [-6.9, -9.9], b: [-6.1, -9.9], hinge: 'a', swing: [0, -1] },
    { a: [-12.4, -5.15], b: [-12.4, -4.25], hinge: 'b', swing: [-1, 0] },
    { a: [-12.4, -8.6], b: [-12.4, -7.4], kind: 'opening' },
    { a: [-16.4, -9.9], b: [-15.6, -9.9], hinge: 'a', swing: [0, -1] },
  ],
}

const S: PlanLayout = {
  type: 'S',
  bounds: [P.x0, P.y0, P.x1, P.y1],
  entry: [[-5, 0], [5, 0]],
  rooms: [
    { id: 'great', name: 'Great room', kind: 'main', dims: true, rect: [G.west, -4, -9, 4] },
    { id: 'dining', name: 'Dining room', abbr: 'Dining', kind: 'main', dims: true, rect: [G.west, 4, -9.6, 9.9] },
    { id: 'kitchen', name: 'Kitchen and utility', abbr: 'Kitchen', kind: 'main', dims: true, rect: [-9.6, 5.4, -5, 9.9] },
    { id: 'lounge', name: 'Lounge and bar', abbr: 'Lounge', kind: 'main', dims: true, rect: [G.west, -9.9, -10.6, -4] },
    { id: 'study', name: 'Study', kind: 'main', dims: true, rect: [-10.6, -9.9, -5, -5.4] },
    { id: 'master', name: 'Master bedroom', abbr: 'Master', kind: 'main', dims: true, rect: [10.4, -4, G.east, 4] },
    { id: 'mward', name: 'Master dressing', abbr: 'Dress', kind: 'service', rect: [7, -4, 10.4, 0] },
    { id: 'mbath', name: 'Master bath', abbr: 'Bath', kind: 'wet', rect: [7, 0, 10.4, 4] },
    { id: 'family', name: 'Family room', abbr: 'Family', kind: 'main', dims: true, size: [10.6, 5.9], labelAt: [12.4, 6.9], poly: [[7, 4], [G.east, 4], [G.east, G.north], [13, G.north], [13, 9.9], [7, 9.9]] },
    { id: 'gym', name: 'Gym and studio', abbr: 'Gym', kind: 'main', dims: true, size: [10.6, 5.9], labelAt: [12.4, -6.9], poly: [[7, -4], [G.east, -4], [G.east, G.south], [13, G.south], [13, -9.9], [7, -9.9]] },
    { id: 'bed2', name: 'Bedroom 2', abbr: 'Bed 2', kind: 'main', dims: true, rect: [-5, 7.4, 0, G.north] },
    { id: 'bath2', name: 'Bath 2', abbr: 'Bath', kind: 'wet', rect: [-5, 5.4, -2.5, 7.4] },
    { id: 'ward2', name: 'Dressing 2', abbr: 'Dress', kind: 'service', rect: [-2.5, 5.4, 0, 7.4] },
    { id: 'bed3', name: 'Bedroom 3', abbr: 'Bed 3', kind: 'main', dims: true, rect: [0, 7.4, 7, G.north] },
    { id: 'ward3', name: 'Dressing 3', abbr: 'Dress', kind: 'service', rect: [0, 5.4, 3.5, 7.4] },
    { id: 'bath3', name: 'Bath 3', abbr: 'Bath', kind: 'wet', rect: [3.5, 5.4, 7, 7.4] },
    { id: 'bed4', name: 'Bedroom 4', abbr: 'Bed 4', kind: 'main', dims: true, rect: [-5, G.south, 0, -7.4] },
    { id: 'bath4', name: 'Bath 4', abbr: 'Bath', kind: 'wet', rect: [-5, -7.4, -2.5, -5.4] },
    { id: 'ward4', name: 'Dressing 4', abbr: 'Dress', kind: 'service', rect: [-2.5, -7.4, 0, -5.4] },
    { id: 'bed5', name: 'Bedroom 5', abbr: 'Bed 5', kind: 'main', dims: true, rect: [0, G.south, 7, -7.4] },
    { id: 'ward5', name: 'Dressing 5', abbr: 'Dress', kind: 'service', rect: [0, -7.4, 3.5, -5.4] },
    { id: 'bath5', name: 'Bath 5', abbr: 'Bath', kind: 'wet', rect: [3.5, -7.4, 7, -5.4] },
    { id: 'gallery', name: 'Entrance gallery', abbr: 'Gallery', kind: 'circ', labelAt: [-7, 2.3], rect: [-9, -4, -5, 4] },
    { id: 'vestibule', name: 'Bedroom vestibule', abbr: 'Vest.', kind: 'circ', labelAt: [6, 2.5], rect: [5, -4, 7, 4] },
    { id: 'passageN', name: 'North passage', abbr: 'Passage', kind: 'circ', rect: [-9.6, 4, 7, 5.4] },
    { id: 'passageS', name: 'South passage', abbr: 'Passage', kind: 'circ', rect: [-10.6, -5.4, 7, -4] },
    { id: 'pantry', name: 'Pantry', kind: 'service', rect: [G.west, 9.9, -14, G.north] },
    { id: 'staff', name: 'Staff room', abbr: 'Staff', kind: 'service', rect: [-8, 9.9, -5, G.north] },
    { id: 'powder', name: 'Powder room', abbr: 'Powder', kind: 'wet', rect: [G.west, G.south, -14, -9.9] },
    { id: 'sbath', name: 'Study bath', abbr: 'Bath', kind: 'wet', rect: [-8, G.south, -5, -9.9] },
    { id: 'loggiaNW', name: 'Loggia', kind: 'out', rect: [-14, 9.9, -8, G.north] },
    { id: 'loggiaNE', name: 'Loggia', kind: 'out', labelAt: [11.3, 10.9], rect: [7, 9.9, 13, G.north] },
    { id: 'loggiaSW', name: 'Loggia', kind: 'out', rect: [-14, G.south, -8, -9.9] },
    { id: 'loggiaSE', name: 'Loggia', kind: 'out', labelAt: [11.3, -10.9], rect: [7, G.south, 13, -9.9] },
    { id: 'deckW', name: 'West terrace', abbr: 'Terrace', kind: 'out', rect: [P.x0, P.y0, G.west, P.y1] },
    { id: 'deckE', name: 'East terrace', abbr: 'Terrace', kind: 'out', rect: [G.east, P.y0, P.x1, P.y1] },
  ],
  doors: [
    { a: [-5, -0.6], b: [-5, 0.6], kind: 'entry', hinge: 'a', swing: [-1, 0] },
    { a: [5, -0.6], b: [5, 0.6], kind: 'entry', hinge: 'a', swing: [1, 0] },
    { a: [-9, -2.4], b: [-9, 2.4], kind: 'opening' },
    { a: [-8.6, 4], b: [-5.4, 4], kind: 'opening' },
    { a: [-8.6, -4], b: [-5.4, -4], kind: 'opening' },
    { a: [-15.6, 4], b: [-11.6, 4], kind: 'opening' },
    { a: [-16.4, 9.9], b: [-15.6, 9.9], hinge: 'a', swing: [0, 1] },
    { a: [-7.2, 5.4], b: [-6.3, 5.4], hinge: 'a', swing: [0, 1] },
    { a: [-9.6, 6.4], b: [-9.6, 8.4], kind: 'opening' },
    { a: [-7.2, 9.9], b: [-6.4, 9.9], hinge: 'a', swing: [0, 1] },
    { a: [-15.6, -4], b: [-12.6, -4], kind: 'opening' },
    { a: [-16.4, -9.9], b: [-15.6, -9.9], hinge: 'a', swing: [0, -1] },
    { a: [-9.6, -5.4], b: [-8.7, -5.4], hinge: 'a', swing: [0, -1] },
    { a: [-6.9, -9.9], b: [-6.1, -9.9], hinge: 'a', swing: [0, -1] },
    // north bedrooms
    { a: [-1.6, 5.4], b: [-0.7, 5.4], hinge: 'b', swing: [0, 1] },
    { a: [-1.8, 7.4], b: [-0.6, 7.4], kind: 'opening' },
    { a: [-2.5, 6], b: [-2.5, 6.8], hinge: 'a', swing: [-1, 0] },
    { a: [0.6, 5.4], b: [1.5, 5.4], hinge: 'a', swing: [0, 1] },
    { a: [0.6, 7.4], b: [1.8, 7.4], kind: 'opening' },
    { a: [3.5, 6], b: [3.5, 6.8], hinge: 'a', swing: [1, 0] },
    // south bedrooms
    { a: [-1.6, -5.4], b: [-0.7, -5.4], hinge: 'b', swing: [0, -1] },
    { a: [-1.8, -7.4], b: [-0.6, -7.4], kind: 'opening' },
    { a: [-2.5, -6.8], b: [-2.5, -6], hinge: 'b', swing: [-1, 0] },
    { a: [0.6, -5.4], b: [1.5, -5.4], hinge: 'a', swing: [0, -1] },
    { a: [0.6, -7.4], b: [1.8, -7.4], kind: 'opening' },
    { a: [3.5, -6.8], b: [3.5, -6], hinge: 'b', swing: [1, 0] },
    // east wing
    { a: [5.3, 4], b: [6.7, 4], kind: 'opening' },
    { a: [5.3, -4], b: [6.7, -4], kind: 'opening' },
    { a: [7, -2.6], b: [7, -1.7], hinge: 'a', swing: [1, 0] },
    { a: [10.4, -2.8], b: [10.4, -1.4], kind: 'opening' },
    { a: [8.2, 0], b: [9, 0], hinge: 'a', swing: [0, 1] },
    { a: [10.4, 1.6], b: [10.4, 2.4], hinge: 'a', swing: [1, 0] },
    { a: [7, 4.2], b: [7, 5.2], kind: 'opening' },
    { a: [7, -5.2], b: [7, -4.2], kind: 'opening' },
  ],
}

const LAYOUTS: Record<HomeType, PlanLayout> = { A, B, S }

const flipPt = (p: Pt): Pt => [p[0], -p[1]]

/** The layout for a type, mirrored for the south-east 3 BHK (unit 02). */
export function layoutFor(type: HomeType, unit?: Unit): PlanLayout {
  const base = LAYOUTS[type]
  if (!(type === 'A' && unit === '02')) return base
  return {
    ...base,
    bounds: [base.bounds[0], -base.bounds[3], base.bounds[2], -base.bounds[1]],
    entry: base.entry.map(flipPt),
    rooms: base.rooms.map((r) => ({
      ...r,
      rect: r.rect ? [r.rect[0], -r.rect[3], r.rect[2], -r.rect[1]] : undefined,
      poly: r.poly ? r.poly.map(flipPt).reverse() : undefined,
      labelAt: r.labelAt ? flipPt(r.labelAt) : undefined,
    })),
    doors: base.doors.map((d) => ({ ...d, a: flipPt(d.a), b: flipPt(d.b), swing: d.swing ? ([d.swing[0], -d.swing[1]] as Pt) : undefined })),
  }
}

export function roomPoly(r: Room): Pt[] {
  if (r.poly) return r.poly
  const [x0, y0, x1, y1] = r.rect as [number, number, number, number]
  return [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ]
}
export function roomBox(r: Room): [number, number, number, number] {
  const p = roomPoly(r)
  const xs = p.map((q) => q[0])
  const ys = p.map((q) => q[1])
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}
/** Clear size [along x, along y] in metres. */
export function roomSize(r: Room): [number, number] {
  if (r.size) return r.size
  const [x0, y0, x1, y1] = roomBox(r)
  return [x1 - x0, y1 - y0]
}
export function roomArea(r: Room): number {
  const p = roomPoly(r)
  let a = 0
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i]
    const [x2, y2] = p[(i + 1) % p.length]
    a += x1 * y2 - x2 * y1
  }
  return Math.abs(a) / 2
}

/** 5.2 → 17′1″ */
export function feetInches(m: number): string {
  const totalIn = Math.round(m / 0.0254)
  const ft = Math.floor(totalIn / 12)
  const inch = totalIn % 12
  return `${ft}′${inch}″`
}
export function sizeFt(r: Room): string {
  const [w, d] = roomSize(r)
  return `${feetInches(w)} × ${feetInches(d)}`
}
export function sizeM(r: Room): string {
  const [w, d] = roomSize(r)
  return `${w.toFixed(1)} × ${d.toFixed(1)} m`
}

export type WallKind = 'inner' | 'heavy' | 'glass'
export interface Wall {
  a: Pt
  b: Pt
  kind: WallKind
}

const EPS = 1e-6
const near = (a: number, b: number) => Math.abs(a - b) < 1e-4

/**
 * Turn room outlines into wall runs. An edge used by two rooms is a partition; an edge used by one is the
 * outside of the home: glass where it meets the facade line or an open-air slab, solid everywhere else.
 */
export function wallsOf(layout: PlanLayout): Wall[] {
  type Edge = { c: number; lo: number; hi: number }
  const lines = new Map<string, Edge[]>()
  const inside = layout.rooms.filter((r) => r.kind !== 'out')
  const outside = layout.rooms.filter((r) => r.kind === 'out').map(roomBox)
  for (const r of inside) {
    const p = roomPoly(r)
    for (let i = 0; i < p.length; i++) {
      const [x1, y1] = p[i]
      const [x2, y2] = p[(i + 1) % p.length]
      if (near(x1, x2)) {
        const key = `v:${x1.toFixed(3)}`
        if (!lines.has(key)) lines.set(key, [])
        lines.get(key)!.push({ c: x1, lo: Math.min(y1, y2), hi: Math.max(y1, y2) })
      } else {
        const key = `h:${y1.toFixed(3)}`
        if (!lines.has(key)) lines.set(key, [])
        lines.get(key)!.push({ c: y1, lo: Math.min(x1, x2), hi: Math.max(x1, x2) })
      }
    }
  }
  const out: Wall[] = []
  for (const [key, edges] of lines) {
    const vertical = key.startsWith('v')
    const c = edges[0].c
    const cuts = [...new Set(edges.flatMap((e) => [e.lo, e.hi]).map((v) => Number(v.toFixed(4))))].sort((p, q) => p - q)
    let run: { lo: number; hi: number; kind: WallKind } | null = null
    const flush = () => {
      if (!run) return
      out.push(vertical ? { a: [c, run.lo], b: [c, run.hi], kind: run.kind } : { a: [run.lo, c], b: [run.hi, c], kind: run.kind })
      run = null
    }
    for (let i = 0; i < cuts.length - 1; i++) {
      const lo = cuts[i]
      const hi = cuts[i + 1]
      const mid = (lo + hi) / 2
      const count = edges.filter((e) => e.lo - EPS <= mid && e.hi + EPS >= mid).length
      if (count === 0) {
        flush()
        continue
      }
      let kind: WallKind = 'inner'
      if (count === 1) {
        const onFacade = vertical ? near(c, G.west) || near(c, G.east) : near(c, G.south) || near(c, G.north)
        const onSlab = outside.some(([x0, y0, x1, y1]) =>
          vertical
            ? (near(c, x0) || near(c, x1)) && mid > y0 - EPS && mid < y1 + EPS
            : (near(c, y0) || near(c, y1)) && mid > x0 - EPS && mid < x1 + EPS,
        )
        kind = onFacade || onSlab ? 'glass' : 'heavy'
      }
      if (run && run.kind === kind && near(run.hi, lo)) run.hi = hi
      else {
        flush()
        run = { lo, hi, kind }
      }
    }
    flush()
  }
  return out
}

/** Columns (centre points) that stand inside the given box, from the structural grid. */
export function columnsIn(box: [number, number, number, number]): Pt[] {
  const skip = new Set(geometry.column.skip)
  const out: Pt[] = []
  for (const gx of geometry.gridX)
    for (const gy of geometry.gridY) {
      if (skip.has(`${gx.id}${gy.id}`)) continue
      if (gx.x >= box[0] - 0.5 && gx.x <= box[2] + 0.5 && gy.y >= box[1] - 0.5 && gy.y <= box[3] + 0.5) out.push([gx.x, gy.y])
    }
  return out
}

/** Rooms for the schedule table, in a sensible reading order. */
export function scheduleOf(layout: PlanLayout): Room[] {
  const order: RoomKind[] = ['main', 'service', 'wet', 'circ']
  return layout.rooms
    .filter((r) => r.kind !== 'out' && !r.unlisted && !/passage/i.test(r.name))
    .slice()
    .sort((p, q) => order.indexOf(p.kind) - order.indexOf(q.kind))
}
