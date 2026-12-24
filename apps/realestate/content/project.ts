// Plain facts about the (fictional) project. Pages, the footer and the assistant all read from here.
import geometry from './geometry.json'

export interface LevelAmenity {
  /** Label as written on the section drawing. */
  level: string
  title: string
  items: string[]
}

export interface Place {
  id: string
  name: string
  km: number
  minutes: number
  note?: string
}

export const project = {
  name: 'Surmai',
  developer: 'Dehleez Estates',
  fullName: 'Surmai by Dehleez Estates',
  meaning:
    'Surmai is the Hindi and Urdu word for the kohl-blue of the sky just after sunset. A dehleez is the threshold of a home.',
  kind: 'One residential tower',
  locality: 'Sector 65, Golf Course Extension Road',
  city: 'Gurugram',
  address: 'Site and sales gallery, Sector 65, Golf Course Extension Road, Gurugram, Haryana 122102',
  addressLines: ['Site and sales gallery', 'Sector 65, Golf Course Extension Road', 'Gurugram, Haryana 122102'],
  /** Fictional number: shown as text, never as a tel: link. */
  phone: '+91 124 555 0101',
  possession: 'December 2029',
  reraNote: 'RERA no. shown here on a real project',
  heightM: geometry.levels.top,
  storeys: 33,
  residentialFloors: 31,
  homes: 89,
  basements: 3,
  floorToFloorM: geometry.floorToFloor,
  plate: { widthM: geometry.plate.x1 - geometry.plate.x0, depthM: geometry.plate.y1 - geometry.plate.y0 },
  lifts: 'Four passenger lifts and one service lift for three homes on a floor',
  parking: {
    A: 3,
    B: 4,
    S: 8,
    note: 'Three basements. Every bay has its own EV charging point; visitor parking is at ground level.',
  },
  gallery: {
    days: 'All days',
    hours: '10 am to 7 pm',
    open: 10,
    close: 19,
    visit:
      'A visit takes about 45 minutes: the scale model, a full-size 4 BHK show home, and a walk to the site edge to see the view your floor will have.',
  },
  amenities: [
    {
      level: 'Level 33',
      title: 'Sky lounge',
      items: ['Residents’ lounge with a pantry', 'Open terrace at about 113 m, all four sides', 'Can be reserved for a private dinner'],
    },
    {
      level: 'Level 1',
      title: 'The club',
      items: [
        '25 m lap pool on the podium deck',
        'Gym',
        'Squash court',
        'Four guest suites for visiting family',
        'Banquet room for 120',
        'Children’s play deck',
        'Co-working room',
      ],
    },
    {
      level: 'Ground',
      title: 'Arrival',
      items: ['Double-height lobby', 'Covered drop-off canopy', 'Concierge desk and parcel room', 'Visitor parking'],
    },
    {
      level: 'Basements 1–3',
      title: 'Parking',
      items: ['3 bays for each 3 BHK, 4 for each 4 BHK, 8 for each sky residence', 'EV charging point at every bay', 'Drivers’ room and car wash bay'],
    },
  ] as LevelAmenity[],
  /** Road distances from the site, rounded, with drive times outside peak hours. */
  places: [
    { id: 'sohna', name: 'Sohna Road', km: 4, minutes: 10 },
    { id: 'metro', name: 'Rapid Metro, Sector 55–56 station', km: 4, minutes: 10 },
    { id: 'gcr', name: 'Golf Course Road', km: 6, minutes: 15 },
    { id: 'nh48', name: 'NH-48', km: 7, minutes: 15, note: 'by Southern Peripheral Road' },
    { id: 'cyber', name: 'Cyber City', km: 15, minutes: 30 },
    { id: 'igi', name: 'IGI Airport, Terminal 3', km: 26, minutes: 45 },
  ] as Place[],
  placesNote: 'Distances are by road and approximate. Drive times are outside peak hours.',
  specification: [
    'Floor-to-floor height of 3.3 m, with full-height glazing on every outside wall',
    'Three homes to a floor, so no home shares more than one wall',
    'VRV air-conditioning, with underfloor heating in the bathrooms',
    'Full power back-up for every home and the common areas',
  ],
  payment: 'Indicative concept prices for the home with its car parks. GST, stamp duty and registration are extra.',
  conceptNote:
    'Surmai and Dehleez Estates are fictional. This is a concept website: prices, availability and dates are invented, and the forms send nothing.',
} as const

export type Project = typeof project
