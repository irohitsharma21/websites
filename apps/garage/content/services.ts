// Every price on the site comes from this file: the scene, the estimate and the booking page.
export type SizeId = 'hatch' | 'sedan' | 'suv' | 'premium'

export const sizes: { id: SizeId; name: string; short: string; note: string }[] = [
  { id: 'hatch', name: 'Hatchback', short: 'Hatch', note: 'Under 4 metres' },
  { id: 'sedan', name: 'Sedan or compact SUV', short: 'Sedan', note: '4 to 4.5 metres' },
  { id: 'suv', name: 'SUV or MUV', short: 'SUV', note: 'Over 4.5 metres, 5 to 7 seats' },
  { id: 'premium', name: 'Premium', short: 'Premium', note: 'Luxury and performance cars' },
]

type Four = [number, number, number, number] // hatch, sedan, suv, premium

export interface Job {
  id: string
  name: string
  unit?: string
  parts: Four
  labour: Four
  /** Hours in the bay. 24 = keep the car overnight. */
  hours: number
  note?: string
  detailing?: boolean
}

export type PartId = 'tyre' | 'alloy' | 'disc' | 'caliper' | 'hub' | 'knuckle' | 'strut' | 'arm'

export interface Part {
  id: PartId | 'service' | 'detailing'
  name: string
  service: string
  symptom: string
  jobs: Job[]
}

export const parts: Part[] = [
  {
    id: 'tyre',
    name: 'Tyre',
    service: 'Tyres and alignment',
    symptom: 'Car drifts left on a straight road, or the steering wheel sits off-centre? Start here.',
    jobs: [
      { id: 'align', name: '3D wheel alignment', parts: [0, 0, 0, 0], labour: [600, 700, 900, 1400], hours: 0.75 },
      { id: 'balance', name: 'Balancing, all four wheels', parts: [120, 120, 160, 240], labour: [400, 400, 500, 800], hours: 0.75 },
      { id: 'tyre', name: 'New tyre, fitted', unit: 'per tyre', parts: [4200, 5600, 8200, 14500], labour: [150, 150, 200, 350], hours: 0.5, note: 'Mid-range tubeless radial; other brands quoted on the day.' },
    ],
  },
  {
    id: 'alloy',
    name: 'Alloy',
    service: 'Alloy repair and painting',
    symptom: 'Kerb rash, a bent lip after a pothole, or you just want them gunmetal.',
    jobs: [
      { id: 'kerb', name: 'Kerb-rash repair and repaint', unit: 'per wheel', parts: [600, 600, 700, 900], labour: [2200, 2400, 2800, 3800], hours: 24 },
      { id: 'bend', name: 'Bend straightening', unit: 'per wheel', parts: [0, 0, 0, 0], labour: [1500, 1500, 1800, 2500], hours: 3 },
      { id: 'colour', name: 'Colour change, set of four', parts: [2400, 2600, 3000, 4000], labour: [8600, 9400, 11000, 15000], hours: 48 },
    ],
  },
  {
    id: 'disc',
    name: 'Brake disc',
    service: 'Brake pads and discs',
    symptom: 'Squeal at the signal, a shudder through the pedal, or a longer stop than last year.',
    jobs: [
      { id: 'pads', name: 'Front brake pads', parts: [1600, 2200, 3200, 7800], labour: [500, 600, 700, 1200], hours: 1 },
      { id: 'discs', name: 'Front discs, pair, with pads', parts: [5200, 7000, 9800, 24000], labour: [900, 1000, 1200, 2000], hours: 2 },
      { id: 'skim', name: 'Disc skimming, pair', parts: [0, 0, 0, 0], labour: [1200, 1200, 1400, 2200], hours: 1.5 },
    ],
  },
  {
    id: 'caliper',
    name: 'Caliper',
    service: 'Caliper service',
    symptom: 'One wheel hotter than the others, or the car pulls when you brake.',
    jobs: [
      { id: 'calserv', name: 'Strip, clean, new pins and seals', unit: 'per axle', parts: [700, 800, 1000, 2200], labour: [900, 1000, 1200, 1800], hours: 2 },
      { id: 'fluid', name: 'Brake fluid flush, DOT 4', parts: [450, 450, 550, 900], labour: [400, 400, 500, 700], hours: 0.75 },
      { id: 'calpaint', name: 'Caliper painting, set of four', parts: [900, 900, 1100, 1500], labour: [3600, 3900, 4400, 6000], hours: 24 },
    ],
  },
  {
    id: 'hub',
    name: 'Hub bearing',
    service: 'Wheel bearings',
    symptom: 'A hum that grows with speed and changes when you change lanes.',
    jobs: [
      { id: 'bearing', name: 'Front wheel bearing', unit: 'one side', parts: [1400, 1900, 2900, 6500], labour: [800, 900, 1200, 2000], hours: 1.5 },
      { id: 'studs', name: 'Wheel studs and nuts, one wheel', parts: [450, 500, 650, 1400], labour: [300, 300, 400, 600], hours: 0.5 },
    ],
  },
  {
    id: 'knuckle',
    name: 'Knuckle',
    service: 'Steering joints',
    symptom: 'A knock on full lock, loose steering, or tyres wearing on one edge.',
    jobs: [
      { id: 'tierod', name: 'Tie-rod ends, pair', parts: [1100, 1500, 2200, 5200], labour: [600, 700, 900, 1500], hours: 1, note: 'Needs an alignment afterwards.' },
      { id: 'balljoint', name: 'Lower ball joints, pair', parts: [1300, 1700, 2500, 5600], labour: [900, 1000, 1300, 2000], hours: 1.5 },
    ],
  },
  {
    id: 'strut',
    name: 'Strut',
    service: 'Suspension',
    symptom: 'The nose dips hard under braking, or it thuds over every speed breaker.',
    jobs: [
      { id: 'struts', name: 'Front struts, pair', parts: [4800, 6800, 9800, 26000], labour: [1400, 1600, 2000, 3200], hours: 3 },
      { id: 'mounts', name: 'Strut mounts and bump stops', parts: [1500, 1900, 2600, 5800], labour: [600, 700, 900, 1400], hours: 1 },
      { id: 'springs', name: 'Coil springs, front pair', parts: [3200, 4200, 5800, 14000], labour: [1200, 1400, 1700, 2800], hours: 2.5 },
    ],
  },
  {
    id: 'arm',
    name: 'Lower arm',
    service: 'Arms and bushes',
    symptom: 'A clunk when you pull away, or the wheel shimmies past 80.',
    jobs: [
      { id: 'arms', name: 'Lower arms, pair, with bushes', parts: [3200, 4400, 6800, 15000], labour: [1000, 1200, 1500, 2400], hours: 2 },
      { id: 'bushes', name: 'Arm bushes only, pair', parts: [900, 1100, 1500, 3200], labour: [1200, 1300, 1600, 2400], hours: 2.5 },
    ],
  },
]

export const periodic: Part = {
  id: 'service',
  name: 'Periodic service',
  service: 'Periodic service',
  symptom: 'Every 10,000 km or once a year, whichever comes first.',
  jobs: [
    { id: 'service', name: 'Oil, oil filter, air filter, 40-point check', parts: [1900, 2400, 3400, 8200], labour: [1300, 1500, 2000, 3300], hours: 2.5 },
    { id: 'ac', name: 'AC service: gas top-up, cabin filter', parts: [900, 1000, 1300, 2400], labour: [700, 800, 900, 1400], hours: 1.5 },
    { id: 'battery', name: 'Battery test and terminal clean', parts: [0, 0, 0, 0], labour: [200, 200, 200, 300], hours: 0.25 },
  ],
}

export const detailing: Part = {
  id: 'detailing',
  name: 'Detailing',
  service: 'Detailing',
  symptom: 'Done in two closed bays at the back, away from the grinding.',
  jobs: [
    { id: 'wash', name: 'Foam wash and vacuum', parts: [60, 70, 90, 120], labour: [439, 529, 659, 879], hours: 0.75, detailing: true },
    { id: 'interior', name: 'Interior deep clean', parts: [300, 350, 450, 600], labour: [1500, 1850, 2350, 3200], hours: 4, detailing: true, note: 'Seats out, steam on fabric, leather fed, AC vents flushed.' },
    { id: 'ceramic', name: 'Ceramic coating, 3-year', parts: [5200, 6200, 7800, 11000], labour: [8800, 10800, 14200, 21000], hours: 48, detailing: true, note: 'Paint corrected in two stages first. The car stays two nights.' },
    { id: 'ppf', name: 'Paint protection film, full front', parts: [19000, 23000, 28000, 44000], labour: [9000, 11000, 14000, 21000], hours: 24, detailing: true, note: 'Bonnet, bumper, fenders, mirrors and headlamps in TPU film.' },
  ],
}

export const groups: Part[] = [periodic, ...parts, detailing]
export const allJobs: (Job & { group: string })[] = groups.flatMap((g) => g.jobs.map((j) => ({ ...j, group: g.service })))
export const jobById = new Map(allJobs.map((j) => [j.id, j]))
export const sizeIndex: Record<SizeId, number> = { hatch: 0, sedan: 1, suv: 2, premium: 3 }

export const GST = 0.18
export const PICKUP_FEE = 299
export const PICKUP_FREE_ABOVE = 5000

export function jobPrice(job: Job, size: SizeId): number {
  const i = sizeIndex[size]
  return job.parts[i] + job.labour[i]
}

export interface Totals {
  lines: { job: Job & { group: string }; parts: number; labour: number }[]
  parts: number
  labour: number
  pickup: number
  gst: number
  total: number
  hours: number
  nights: number
}

export function totals(ids: string[], size: SizeId, pickup: boolean): Totals {
  const i = sizeIndex[size]
  const lines = ids
    .map((id) => jobById.get(id))
    .filter((j): j is Job & { group: string } => Boolean(j))
    .map((job) => ({ job, parts: job.parts[i], labour: job.labour[i] }))
  const parts = lines.reduce((s, l) => s + l.parts, 0)
  const labour = lines.reduce((s, l) => s + l.labour, 0)
  const sub = parts + labour
  const pick = pickup && lines.length ? (sub >= PICKUP_FREE_ABOVE ? 0 : PICKUP_FEE) : 0
  const gst = Math.round((sub + pick) * GST)
  const quick = lines.filter((l) => l.job.hours < 24).reduce((s, l) => s + l.job.hours, 0)
  const nights = Math.max(0, ...lines.map((l) => (l.job.hours >= 24 ? l.job.hours / 24 : 0)))
  return { lines, parts, labour, pickup: pick, gst, total: sub + pick + gst, hours: quick, nights }
}

export function timeLabel(hours: number, nights: number): string {
  if (nights >= 1) return nights >= 2 ? 'Two nights with us' : 'One night with us'
  if (hours <= 0) return 'No bay time yet'
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  const t = `${h ? `${h} h` : ''}${h && m ? ' ' : ''}${m ? `${m} min` : ''}`
  return hours > 6 ? `${t} in the bay: ready next morning` : `${t} in the bay: ready the same day`
}

export function jobTime(hours: number): string {
  if (hours >= 48) return '2 nights'
  if (hours >= 24) return 'overnight'
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  return `${h ? `${h} h` : ''}${h && m ? ' ' : ''}${m ? `${m} min` : ''}`
}

export const business = {
  name: 'Girari Garage',
  short: 'Girari',
  address: 'Sector 63, Noida, Uttar Pradesh 201301',
  phone: '+91 120 555 0104',
  hours: [
    ['Monday to Saturday', '9:00 am – 7:30 pm'],
    ['Sunday', '10:00 am – 4:00 pm, detailing only'],
  ],
  bays: 'Four service bays, two closed detailing bays',
}
