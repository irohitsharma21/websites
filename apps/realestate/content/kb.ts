// What the website assistant knows. Every answer is built from content/project.ts and content/homes.ts
// when the assistant first opens, so it can never say something the pages do not.
import type { AssistantOptions, AssistantReply, KbAction, KbEntry } from '@rohit/kit/assistant'
import {
  PRICE_NOTE,
  facingLabel,
  formatCr,
  formatSqft,
  homeBands,
  homeById,
  homeTypes,
  homes,
  homesOnLevel,
  nearestAvailable,
  onSaleRange,
  ordinal,
  rangeText,
  statusLabel,
  summaryOf,
  totals,
  type Home,
  type HomeType,
} from './homes'
import { project } from './project'
import { finderHref } from '@/lib/query'

const sumA = summaryOf('A')
const sumB = summaryOf('B')
const sumS = summaryOf('S')
const available = homes.filter((h) => h.status === 'available')
const cheapest = available.slice().sort((a, b) => a.price - b.price)[0]
const highest = available.slice().sort((a, b) => b.level - a.level)[0]
const availFrom = (t: HomeType) => {
  const list = available.filter((h) => h.type === t)
  return list.length ? Math.min(...list.map((h) => h.price)) : null
}
const place = (id: string) => project.places.find((p) => p.id === id)!
const drive = (id: string) => `about ${place(id).km} km, ${place(id).minutes} minutes`
const visitAction: KbAction = { label: 'Book a visit', href: '/visit/' }
const describe = (h: Home) => `${h.id} (${homeTypes[h.type].name}, ${ordinal(h.level)} floor, ${facingLabel(h.facing).toLowerCase()})`

function typeAnswer(t: HomeType): string {
  const info = homeTypes[t]
  const sum = summaryOf(t)
  const from = availFrom(t)
  const where = t === 'A' ? 'on the east side of every floor from 2 to 30, two to a floor' : t === 'B' ? 'across the west end of every floor from 2 to 30, open on three sides' : 'on levels 31 and 32, one home to the whole floor'
  const stock = sum.available === 0 ? 'None are available today.' : `${sum.available} of ${sum.total} are available today, from ${formatCr(from as number)}.`
  return `The ${info.name === 'Sky residence' ? 'sky residence' : info.name} has ${info.beds} bedrooms and ${info.baths} bathrooms, with ${formatSqft(info.carpet)} of carpet area and ${formatSqft(info.outdoor)} of ${info.outdoorLabel}. It sits ${where}. ${stock}`
}

export const kb: KbEntry[] = [
  {
    id: 'price',
    label: 'What do homes cost?',
    ask: ['What do homes cost', 'price', 'how much is a flat', 'starting price', 'price list', 'kitne ka hai', 'rate per sq ft', 'cost of 3 bhk', 'budget'],
    keywords: ['price', 'cost', 'crore', 'rate'],
    answer: `Available 3 BHK homes start at ${formatCr(availFrom('A') ?? sumA.from)} and 4 BHK homes at ${formatCr(availFrom('B') ?? sumB.from)}. ${sumS.available === 1 ? 'The one sky residence on sale is' : 'Sky residences start at'} ${formatCr(sumS.from)}. The rate starts at ₹36,500 per sq ft of carpet area on level 2 and rises by ₹160 per sq ft with each floor. ${PRICE_NOTE}`,
    action: { label: 'See available homes with prices', href: finderHref({ avail: true }) },
    next: ['available', 'four-bed', 'visit'],
  },
  {
    id: 'available',
    label: 'What is available?',
    ask: ['What is available', 'how many flats are left', 'availability', 'which homes are available', 'unsold flats', 'kya available hai', 'inventory'],
    keywords: ['available', 'left', 'unsold'],
    answer: `Of ${totals.homes} homes, ${totals.available} are available today, ${totals.hold} are on hold and ${totals.sold} are sold. That is ${sumA.available} 3 BHK homes, ${sumB.available} 4 BHK homes and ${sumS.available} sky ${sumS.available === 1 ? 'residence' : 'residences'}. The finder shows every one of them on a single chart.`,
    action: { label: 'Open the availability chart', href: finderHref({ avail: true }) },
    next: ['price', 'cheapest', 'visit'],
  },
  {
    id: 'three-bed',
    label: 'Tell me about the 3 BHK',
    ask: ['3 BHK', 'three bedroom', '3 bhk size', '3bhk', 'three bhk flat', 'teen bedroom'],
    keywords: ['3bhk', 'three'],
    answer: typeAnswer('A'),
    action: { label: 'See available 3 BHK homes', href: finderHref({ type: 'A', avail: true }) },
    next: ['plans', 'four-bed', 'visit'],
  },
  {
    id: 'four-bed',
    label: 'Tell me about the 4 BHK',
    ask: ['4 BHK', 'four bedroom', '4 bhk size', '4bhk', 'four bhk flat', 'char bedroom'],
    keywords: ['4bhk', 'four'],
    answer: typeAnswer('B'),
    action: { label: 'See available 4 BHK homes', href: finderHref({ type: 'B', avail: true }) },
    next: ['plans', 'three-bed', 'visit'],
  },
  {
    id: 'sky',
    label: 'The sky residences',
    ask: ['sky residence', 'penthouse', '5 BHK', 'full floor home', 'top floor flat', 'biggest home', 'duplex'],
    keywords: ['sky', 'penthouse', '5bhk', 'residence'],
    answer: `${typeAnswer('S')} They are single-level homes, not duplexes.`,
    action: { label: 'See the sky residences', href: finderHref({ type: 'S' }) },
    next: ['plans', 'amenities', 'visit'],
  },
  {
    id: 'cheapest',
    label: 'The least expensive home',
    ask: ['cheapest flat', 'lowest price', 'least expensive home', 'sabse sasta', 'minimum budget', 'entry price'],
    keywords: ['cheapest', 'lowest', 'sasta', 'minimum'],
    answer: cheapest
      ? `The least expensive home available today is ${describe(cheapest)} at ${formatCr(cheapest.price)}. ${PRICE_NOTE}`
      : 'No home is available today.',
    action: cheapest ? { label: `Open home ${cheapest.id}`, href: `/residences/?flat=${cheapest.id}` } : visitAction,
    next: ['price', 'available', 'visit'],
  },
  {
    id: 'highest',
    label: 'The highest home available',
    ask: ['highest floor available', 'top floor available', 'upper floors', 'high floor flat', 'which is the highest home'],
    keywords: ['highest', 'upper', 'top'],
    answer: highest ? `The highest home available today is ${describe(highest)} at ${formatCr(highest.price)}.` : 'No home is available today.',
    action: highest ? { label: `Open home ${highest.id}`, href: `/residences/?flat=${highest.id}` } : visitAction,
    next: ['sky', 'price', 'visit'],
  },
  {
    id: 'plans',
    label: 'Floor plans and room sizes',
    ask: ['floor plan', 'layout', 'room sizes', 'plan of the flat', 'naksha', 'how big is the living room', 'bedroom size', 'carpet area', 'super area'],
    keywords: ['plan', 'layout', 'naksha', 'carpet', 'size', 'area'],
    answer: `There are three plans, each drawn to scale with every room size in feet and metres: the 3 BHK (${formatSqft(homeTypes.A.carpet)}), the 4 BHK (${formatSqft(homeTypes.B.carpet)}) and the sky residence (${formatSqft(homeTypes.S.carpet)}). All areas on this site are carpet areas; balconies, decks and terraces are counted separately.`,
    action: { label: 'Open the 3 BHK plan', href: '/plans/three-bed/' },
    next: ['three-bed', 'four-bed', 'sky'],
  },
  {
    id: 'facing',
    label: 'Which way do homes face?',
    ask: ['which direction do flats face', 'facing', 'east facing', 'west facing', 'view', 'sun direction', 'vastu', 'ridge view'],
    keywords: ['facing', 'east', 'west', 'north', 'south', 'view', 'vastu', 'direction'],
    answer:
      'On each floor, home 01 faces north-east and home 02 faces south-east towards the Aravalli ridge; both get the morning sun. Home 03, the 4 BHK, takes the west end with light from the north, west and south and the sunset. The sky residences are open on all four sides. This site does not make vastu claims; the plans show north on every drawing so you can check for yourself.',
    action: { label: 'See the floor plans', href: '/plans/three-bed/' },
    next: ['plans', 'available', 'visit'],
  },
  {
    id: 'possession',
    label: 'When is possession?',
    ask: ['When is possession', 'possession date', 'when will it be ready', 'completion date', 'handover', 'kab milega', 'ready to move', 'under construction'],
    keywords: ['possession', 'ready', 'handover', 'completion'],
    answer: `Possession is planned for ${project.possession}. Surmai is a concept project, so this date is part of the concept and not a commitment.`,
    action: visitAction,
    next: ['rera', 'price', 'visit'],
  },
  {
    id: 'location',
    label: 'Where is it?',
    ask: ['Where is Surmai', 'location', 'address', 'how far is the airport', 'distance from cyber city', 'nearest metro', 'kahan hai', 'how to reach', 'connectivity', 'sector 65'],
    keywords: ['location', 'address', 'airport', 'metro', 'cyber', 'distance', 'sector', 'gurugram', 'gurgaon'],
    answer: `Surmai is in ${project.locality}, ${project.city}. By road: Sohna Road is ${drive('sohna')}; the Rapid Metro at Sector 55–56 is ${drive('metro')}; Golf Course Road is ${drive('gcr')}; NH-48 is ${drive('nh48')}; Cyber City is ${drive('cyber')}; and IGI Airport Terminal 3 is ${drive('igi')}. ${project.placesNote}`,
    action: { label: 'See the location', href: '/#location' },
    next: ['visit', 'amenities', 'possession'],
  },
  {
    id: 'amenities',
    label: 'What is in the building?',
    ask: ['amenities', 'club house', 'swimming pool', 'gym', 'facilities', 'what is in the building', 'sky lounge', 'banquet', 'guest rooms', 'kids play area'],
    keywords: ['amenities', 'club', 'pool', 'gym', 'lounge', 'facilities', 'squash', 'banquet', 'guest'],
    answer: `The club is on level 1: a 25 m lap pool on the podium deck, a gym, a squash court, four guest suites for visiting family, a banquet room for 120, a children’s play deck and a co-working room. Level 33 is the residents’ sky lounge, with an open terrace on all four sides at about 113 m. At ground level there is a double-height lobby, a covered drop-off, a concierge desk and a parcel room.`,
    next: ['parking', 'spec', 'visit'],
  },
  {
    id: 'parking',
    label: 'Parking and EV charging',
    ask: ['parking', 'how many car parks', 'EV charging', 'electric car charging', 'basement parking', 'visitor parking', 'gaadi parking'],
    keywords: ['parking', 'ev', 'charging', 'basement', 'bay'],
    answer: `There are three basements. Each 3 BHK has ${project.parking.A} bays, each 4 BHK has ${project.parking.B} and each sky residence has ${project.parking.S}. Every bay has its own EV charging point. Visitor parking is at ground level. The car parks are included in the prices shown.`,
    next: ['amenities', 'price', 'visit'],
  },
  {
    id: 'spec',
    label: 'Height, lifts and finishes',
    ask: ['ceiling height', 'how tall is the tower', 'how many floors', 'lifts', 'specifications', 'air conditioning', 'power backup', 'how many flats per floor', 'construction quality'],
    keywords: ['height', 'floors', 'storeys', 'lift', 'specification', 'ac', 'backup', 'ceiling', 'tall'],
    answer: `Surmai is one tower of ${project.storeys} storeys, ${project.heightM} m to the top, with ${project.homes} homes: three to a floor from level 2 to 30 and one to a floor on 31 and 32. Each floor is ${project.floorToFloorM} m from slab to slab, with full-height glazing on every outside wall. There are four passenger lifts and one service lift. Homes have VRV air-conditioning, and there is full power back-up for every home and the common areas.`,
    next: ['amenities', 'plans', 'visit'],
  },
  {
    id: 'visit',
    label: 'Book a visit',
    ask: ['book a visit', 'site visit', 'visit the sales gallery', 'gallery timings', 'when are you open', 'show flat', 'sample flat', 'can I come and see', 'appointment'],
    keywords: ['visit', 'gallery', 'timings', 'sample', 'show', 'appointment'],
    answer: `The sales gallery is at the site in ${project.locality}, open ${project.gallery.days.toLowerCase()}, ${project.gallery.hours}. ${project.gallery.visit} The booking form on this site is a demo, so nothing is actually sent.`,
    action: visitAction,
    next: ['location', 'available', 'price'],
  },
  {
    id: 'contact',
    label: 'Phone number',
    ask: ['phone number', 'contact number', 'call the sales team', 'whatsapp number', 'email address', 'talk to someone', 'sales person'],
    keywords: ['phone', 'call', 'number', 'whatsapp', 'email', 'contact'],
    answer: `The number shown for the sales gallery is ${project.phone}. Surmai is a concept website for a fictional developer, so the number is made up and nobody will answer it. The visit form shows how an enquiry would work.`,
    action: visitAction,
    next: ['visit', 'developer'],
  },
  {
    id: 'payment',
    label: 'Payment, loans and taxes',
    ask: ['payment plan', 'home loan', 'booking amount', 'GST', 'stamp duty', 'registration charges', 'EMI', 'down payment', 'maintenance charges', 'discount', 'negotiable'],
    keywords: ['payment', 'loan', 'gst', 'stamp', 'registration', 'emi', 'maintenance', 'discount', 'booking', 'token'],
    answer: `The prices on this site are for the home with its car parks. GST, stamp duty and registration are extra. This website does not carry a payment schedule, loan tie-ups, maintenance charges or offers, so I cannot quote any; on a real project the sales team would go through those with you at the gallery.`,
    action: visitAction,
    next: ['price', 'visit'],
  },
  {
    id: 'rera',
    label: 'Is it RERA registered?',
    ask: ['RERA number', 'is it RERA registered', 'rera registration', 'HRERA', 'is the project approved', 'legal approvals'],
    keywords: ['rera', 'hrera', 'registered', 'approval', 'approved', 'legal'],
    answer: 'Surmai is a fictional project made as a concept website, so it has no RERA registration. On a real project the registration number would be shown in the footer of every page, with a link to the authority’s record.',
    next: ['developer', 'possession'],
  },
  {
    id: 'developer',
    label: 'Who is Dehleez Estates?',
    ask: ['Who is the developer', 'who is Dehleez Estates', 'builder name', 'is this a real project', 'who made this website', 'past projects', 'what does Surmai mean'],
    keywords: ['developer', 'builder', 'dehleez', 'real', 'fictional', 'meaning', 'surmai', 'concept'],
    answer: `${project.conceptNote} It was designed and built by Rohit Sharma as a sample of his work; there is a link in the footer. ${project.meaning}`,
    next: ['rera', 'price', 'visit'],
  },
]

export const assistantOptions: AssistantOptions = {
  business: 'Surmai',
  greeting: 'Hello. I am an automated assistant and I answer from what is written on this website. Ask about a home by its number, a price, the plans or a visit.',
  unknown:
    'I do not have that on this website, so I would rather not guess. You can ask me about prices, availability, plans, the location or a visit, or leave a visit request and put your question in the note.',
  starters: ['available', 'price', 'possession', 'visit'],
  fallbackAction: { label: 'Leave a visit request', href: '/visit/' },
  synonyms: {
    available: ['unsold', 'bacha'],
    plan: ['layout', 'naksha', 'drawing'],
    '3bhk': ['3-bhk', 'threebhk'],
    '4bhk': ['4-bhk', 'fourbhk'],
    possession: ['handover', 'delivery'],
    amenities: ['facilities', 'suvidha'],
  },
}

export interface LocalReply {
  text: string
  actions: KbAction[]
  suggestions: { id: string; label: string }[]
}

const follow = [
  { id: 'available', label: 'What is available?' },
  { id: 'plans', label: 'Floor plans and room sizes' },
]

/**
 * Questions the keyword engine cannot answer because they depend on a number: a particular home
 * ("is 1703 available"), a floor ("what is on the 17th floor") or a budget ("under 9 crore").
 * Returns null when the question is not one of those.
 */
export function answerFromData(query: string): LocalReply | null {
  const q = query.toLowerCase().replace(/,/g, '')

  // a budget: "under 9 crore", "8.5 cr", "budget 12 cr"
  const money = q.match(/(\d+(?:\.\d+)?)\s*(?:cr\b|crore|crores|करोड़)/)
  if (money) {
    const cr = Number(money[1])
    const within = available.filter((h) => h.price <= cr * 1e7 + 1).sort((a, b) => a.price - b.price)
    if (within.length === 0) {
      return {
        text: `Nothing is available within ₹${cr} Cr today. The least expensive home is ${cheapest ? `${cheapest.id} at ${formatCr(cheapest.price)}` : 'not available'}. ${PRICE_NOTE}`,
        actions: cheapest ? [{ label: `Open home ${cheapest.id}`, href: `/residences/?flat=${cheapest.id}` }] : [],
        suggestions: follow,
      }
    }
    const counts = (['A', 'B', 'S'] as HomeType[]).map((t) => ({ t, n: within.filter((h) => h.type === t).length })).filter((k) => k.n > 0)
    const nameOf = (t: HomeType, n: number) => (t === 'S' ? (n === 1 ? 'a sky residence' : 'sky residences') : homeTypes[t].name)
    const mix =
      counts.length === 1
        ? within.length === 1
          ? `, ${counts[0].t === 'S' ? 'a sky residence' : `a ${homeTypes[counts[0].t].name}`}`
          : `, all ${nameOf(counts[0].t, 2)}`
        : `: ${counts.map((k) => `${k.n} ${k.n === 1 ? 'is' : 'are'} ${nameOf(k.t, k.n)}`).join(' and ')}`
    return {
      text: `${within.length} ${within.length === 1 ? 'home is' : 'homes are'} available within ₹${cr} Cr${mix}. They start at ${formatCr(within[0].price)}; the highest floor in that budget is the ${ordinal(Math.max(...within.map((h) => h.level)))}. ${PRICE_NOTE}`,
      actions: [{ label: `See homes up to ₹${cr} Cr`, href: finderHref({ max: cr, avail: true }) }],
      suggestions: follow,
    }
  }

  // a particular home: "1703", "flat 204"
  const ids = q.match(/\b\d{3,4}\b/g) ?? []
  for (const id of ids) {
    const h = homeById(id)
    if (!h) continue
    const t = homeTypes[h.type]
    const base = `Home ${h.id} is a ${t.name === 'Sky residence' ? 'sky residence' : t.name} on the ${ordinal(h.level)} floor, facing ${facingLabel(h.facing).toLowerCase()}, with ${formatSqft(h.carpet)} of carpet area and ${formatSqft(h.outdoor)} of ${t.outdoorLabel}.`
    if (h.status === 'available') {
      return {
        text: `${base} It is available at ${formatCr(h.price)}. ${PRICE_NOTE}`,
        actions: [
          { label: `Book a visit for ${h.id}`, href: `/visit/?flat=${h.id}` },
          { label: `Open ${h.id} with its plan`, href: `/residences/?flat=${h.id}` },
        ],
        suggestions: follow,
      }
    }
    const near = nearestAvailable(h)
    return {
      text: `${base} It is ${h.status === 'sold' ? 'sold' : `on hold for another buyer; its price is ${formatCr(h.price)}`}.${near ? ` The closest home still available is ${near.id}, on the ${ordinal(near.level)} floor, at ${formatCr(near.price)}.` : ''}`,
      actions: near
        ? [
            { label: `Open ${near.id} with its plan`, href: `/residences/?flat=${near.id}` },
            { label: `Book a visit for ${near.id}`, href: `/visit/?flat=${near.id}` },
          ]
        : [visitAction],
      suggestions: follow,
    }
  }
  if (ids.length > 0 && /\b(flat|home|unit|apartment|number|no)\b/.test(q)) {
    return {
      text: `There is no home ${ids[0]}. Homes are numbered by floor and then position: 201 to 3003 on levels 2 to 30 (01 north-east, 02 south-east, 03 west), and 3101 and 3201 for the sky residences.`,
      actions: [{ label: 'Open the availability chart', href: '/residences/' }],
      suggestions: follow,
    }
  }

  // a group of floors by name: "price of the canopy floors"
  const band = homeBands.find((b) => q.includes(b.name.toLowerCase().split(' ')[0]) && (b.id !== 'sky' || /sky residence/.test(q)))
  if (band && band.id !== 'sky') {
    const list = homes.filter((h) => h.band === band.id)
    const open = list.filter((h) => h.status === 'available')
    return {
      text: `The ${band.name} are levels ${band.from} to ${band.to}. ${open.length} of ${list.length} homes there are on sale, at ${rangeText(onSaleRange(list))}. ${PRICE_NOTE}`,
      actions: [{ label: 'Open the availability chart', href: '/residences/' }],
      suggestions: follow,
    }
  }

  // a floor: "17th floor", "level 9", "floor 22"
  const floor = q.match(/\b(?:floor|level|storey|manzil)\s*(?:no\.?\s*)?(\d{1,2})\b/) ?? q.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:floor|level|storey|manzil)\b/)
  if (floor) {
    const level = Number(floor[1])
    const list = homesOnLevel(level)
    if (list.length === 0) {
      const what = level === 33 ? 'Level 33 is the residents’ sky lounge.' : level <= 1 ? 'The ground floor and level 1 are the arrival lobby and the club.' : `There is no level ${level}: the tower has 33 storeys.`
      return { text: `${what} Homes are on levels 2 to 32.`, actions: [{ label: 'Open the availability chart', href: '/residences/' }], suggestions: follow }
    }
    const parts = list.map((h) => `${h.id} (${homeTypes[h.type].name}, ${facingLabel(h.facing).toLowerCase()}) is ${statusLabel(h.status).toLowerCase()}${h.status === 'sold' ? '' : ` at ${formatCr(h.price)}`}`)
    const firstOpen = list.find((h) => h.status === 'available')
    return {
      text: `On the ${ordinal(level)} floor: ${parts.join('; ')}.`,
      actions: firstOpen ? [{ label: `Open ${firstOpen.id} with its plan`, href: `/residences/?flat=${firstOpen.id}` }] : [{ label: 'Open the availability chart', href: '/residences/' }],
      suggestions: follow,
    }
  }
  return null
}

export type { AssistantReply, KbAction }
