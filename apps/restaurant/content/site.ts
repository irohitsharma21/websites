// Facts about the (fictional) restaurant. Everything on the pages reads from here.
export const brand = {
  name: 'Saleeqa',
  hindi: 'सलीक़ा',
  descriptor: 'North Indian fine dining',
  locality: 'Sunder Nagar',
  city: 'New Delhi',
  address: 'Sunder Nagar Market, New Delhi 110003',
  phone: '+91 11 5550 0102',
  meaning: 'Saleeqa is the Hindi and Urdu word for doing a thing properly, with grace and in good order.',
}

/** Minutes from midnight, India time. day: 0 Sunday … 6 Saturday. */
export interface Service {
  id: 'lunch' | 'dinner'
  label: string
  days: number[]
  open: number
  close: number
  firstSeat: number
  lastSeat: number
}
export const services: Service[] = [
  { id: 'lunch', label: 'Lunch', days: [0, 6], open: 12 * 60 + 30, close: 15 * 60 + 30, firstSeat: 12 * 60 + 30, lastSeat: 14 * 60 + 30 },
  { id: 'dinner', label: 'Dinner', days: [0, 2, 3, 4, 5, 6], open: 19 * 60, close: 23 * 60 + 30, firstSeat: 19 * 60, lastSeat: 22 * 60 + 30 },
]
export const CLOSED_DAY = 1 // Monday

export const hoursRows = [
  { label: 'Dinner', days: 'Tuesday to Sunday', time: '7:00 pm – 11:30 pm', note: 'Last order 10:45 pm' },
  { label: 'Lunch', days: 'Saturday and Sunday', time: '12:30 pm – 3:30 pm', note: 'Last order 2:45 pm' },
  { label: 'Monday', days: 'Closed', time: '', note: 'The kitchen rests and the brass is polished' },
]

export const seating = [
  { id: 'main', label: 'Main room', line: 'Round tables under the lamps' },
  { id: 'window', label: 'By the window', line: 'Looks on to the market square' },
  { id: 'pass', label: 'Near the kitchen pass', line: 'Watch the sigri and the tandoor' },
  { id: 'baithak', label: 'The Baithak', line: 'Private room, 9 to 14 guests' },
]
export const occasions = ['No occasion', 'Birthday', 'Anniversary', 'Family get-together', 'Business dinner', 'Festival']
export const MAX_PARTY = 14
export const BAITHAK_FROM = 9
