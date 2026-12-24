import type { Cell, Stop } from '@/lib/route'

// An invented dairy's morning list, in the order the orders came in. Every name is made up.
export const INITIAL_STOPS: Stop[] = [
  { id: 1, ix: 5, iy: 0, name: 'Anand Sweets', note: '40 L full cream' },
  { id: 2, ix: 0, iy: 5, name: 'Kiran Apartments, gate', note: '12 pouches' },
  { id: 3, ix: 4, iy: 2, name: 'Dr Bedi’s clinic', note: '2 L toned' },
  { id: 4, ix: 1, iy: 1, name: 'Verma ji, H. No. 114', note: '3 L, 1 curd' },
  { id: 5, ix: 5, iy: 5, name: 'Hostel mess, Block C', note: '25 L toned' },
  { id: 6, ix: 0, iy: 2, name: 'Mehra Tea Stall', note: '10 L' },
  { id: 7, ix: 3, iy: 6, name: 'Saini Kirana', note: '2 crates' },
  { id: 8, ix: 2, iy: 0, name: 'Lal Kothi', note: '2 L, 500 g paneer' },
  { id: 9, ix: 4, iy: 4, name: 'Rawat General Store', note: '1 crate' },
  { id: 10, ix: 1, iy: 4, name: 'Mrs D’Souza, 2nd floor', note: '1 L' },
]

/** Names given to stops the visitor adds, in turn. */
export const NEW_STOPS: { name: string; note: string }[] = [
  { name: 'Bose residence', note: '1.5 L' },
  { name: 'Chai Adda', note: '8 L' },
  { name: 'Punj Tower, guard room', note: '6 pouches' },
  { name: 'Gill Dhaba', note: '15 L, 2 kg paneer' },
  { name: 'Flat 3B, Sunrise Homes', note: '2 L' },
  { name: 'Khanna Bakery', note: '20 L full cream' },
  { name: 'Tailor Master Aslam', note: '1 L' },
  { name: 'Sector 9 crèche', note: '5 L' },
]

/** Order in which the "Add a stop" button tries free crossings (spread out, not random at run time). */
export const ADD_ORDER: Cell[] = [
  { ix: 3, iy: 1 },
  { ix: 0, iy: 3 },
  { ix: 5, iy: 3 },
  { ix: 2, iy: 5 },
  { ix: 4, iy: 6 },
  { ix: 1, iy: 6 },
  { ix: 3, iy: 4 },
  { ix: 0, iy: 0 },
  { ix: 5, iy: 2 },
  { ix: 2, iy: 2 },
  { ix: 4, iy: 0 },
  { ix: 1, iy: 3 },
  { ix: 3, iy: 3 },
  { ix: 0, iy: 6 },
  { ix: 5, iy: 6 },
  { ix: 2, iy: 6 },
  { ix: 4, iy: 5 },
  { ix: 1, iy: 0 },
]
