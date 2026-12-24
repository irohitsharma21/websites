export type GroupId = 'hair' | 'skin' | 'hands' | 'spa'

export interface Service {
  id: string
  group: GroupId
  name: string
  min: number
  price: number
  note: string
  /** One or two words, for the list on a stylist's tile */
  short: string
}

export const groups: { id: GroupId; name: string }[] = [
  { id: 'hair', name: 'Hair' },
  { id: 'skin', name: 'Skin' },
  { id: 'hands', name: 'Hands & feet' },
  { id: 'spa', name: 'Spa' },
]

export const services: Service[] = [
  { id: 'cut', short: 'cuts', group: 'hair', name: 'Haircut & blow-dry', min: 45, price: 900, note: 'Wash, cut and finish, any length.' },
  { id: 'root', short: 'roots', group: 'hair', name: 'Root touch-up', min: 60, price: 1800, note: 'Up to an inch of regrowth. Ammonia-free colour.' },
  { id: 'global', short: 'global colour', group: 'hair', name: 'Global colour', min: 120, price: 4500, note: 'One shade, roots to ends. Hair past the shoulder blades is quoted at the chair.' },
  { id: 'keratin', short: 'keratin', group: 'hair', name: 'Keratin smoothing', min: 150, price: 6500, note: 'Formaldehyde-free. Holds for about three months.' },
  { id: 'hairspa', short: 'hair spa', group: 'hair', name: 'Hair spa', min: 45, price: 1400, note: 'Mask, steam and a slow scalp massage.' },
  { id: 'cleanup', short: 'clean-up', group: 'skin', name: 'Clean-up', min: 40, price: 900, note: 'Cleanse, steam, extraction and a pack.' },
  { id: 'facial', short: 'facials', group: 'skin', name: 'Hydrating facial', min: 60, price: 2200, note: 'For dry and winter-tired skin. No bleach.' },
  { id: 'threading', short: 'threading', group: 'skin', name: 'Threading, brows & lip', min: 15, price: 120, note: 'Fresh thread for every client.' },
  { id: 'mani', short: 'manicure', group: 'hands', name: 'Manicure', min: 40, price: 700, note: 'Soak, shape, cuticles, massage and polish.' },
  { id: 'pedi', short: 'pedicure', group: 'hands', name: 'Pedicure', min: 50, price: 900, note: 'Soak, scrub, heels, massage and polish.' },
  { id: 'gel', short: 'gel', group: 'hands', name: 'Gel polish', min: 45, price: 1100, note: 'Two coats and a top coat, cured. Removal is ₹250.' },
  { id: 'champi', short: 'champi', group: 'spa', name: 'Champi head massage', min: 30, price: 600, note: 'Warm coconut or almond oil, head, neck and shoulders.' },
  { id: 'back', short: 'back massage', group: 'spa', name: 'Back & shoulder massage', min: 45, price: 1500, note: 'Firm or gentle. Tell us where the desk has got to you.' },
  { id: 'body', short: 'full body', group: 'spa', name: 'Full-body massage', min: 60, price: 2800, note: 'Private room, fresh linen, warm oil.' },
]

export interface Stylist {
  id: string
  name: string
  role: string
  motif: 'wave' | 'curl' | 'straight' | 'braid' | 'bun'
  does: string[]
}

export const stylists: Stylist[] = [
  { id: 'meher', name: 'Meher', role: 'Colour and cuts', motif: 'wave', does: ['cut', 'root', 'global', 'keratin', 'hairspa', 'champi'] },
  { id: 'jasleen', name: 'Jasleen', role: 'Cuts and smoothing', motif: 'straight', does: ['cut', 'root', 'keratin', 'hairspa', 'champi', 'threading'] },
  { id: 'harleen', name: 'Harleen', role: 'Hair, skin and hands', motif: 'braid', does: ['cut', 'root', 'hairspa', 'champi', 'cleanup', 'facial', 'threading', 'mani', 'pedi'] },
  { id: 'simran', name: 'Simran', role: 'Skin and nails', motif: 'curl', does: ['cleanup', 'facial', 'threading', 'mani', 'pedi', 'gel', 'champi'] },
  { id: 'kabir', name: 'Kabir', role: 'Spa therapist', motif: 'bun', does: ['champi', 'back', 'body', 'hairspa', 'cleanup', 'facial'] },
]

export const business = {
  name: 'Gesu',
  full: 'Gesu Salon & Spa',
  locality: 'Sarabha Nagar',
  city: 'Ludhiana',
  address: 'Sarabha Nagar, Ludhiana, Punjab 141001',
  phone: '+91 161 555 0113',
  hours: 'Wednesday to Monday, 10 am – 8 pm',
  closed: 'Closed on Tuesdays',
}

export const EXAMPLE = { picks: ['cut', 'champi'], stylist: 'meher' }

export const serviceById = (id: string) => services.find((s) => s.id === id)!
