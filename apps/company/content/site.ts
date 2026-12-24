export const brand = {
  group: 'Uttarpath Group',
  short: 'Uttarpath',
  operating: 'Uttarpath Logistics',
  address: 'Mathura Road (NH-19), Faridabad, Haryana 121003',
  phone: '+91 129 555 0115',
  hours: 'Monday to Saturday, 9:30 am to 6:30 pm',
  description:
    'Uttarpath Group moves freight across North India: scheduled road freight, warehousing, cold chain and last-mile delivery between 24 cities from Amritsar to Varanasi.',
}

export const nav = [
  { href: '/services/', label: 'Services' },
  { href: '/network/', label: 'Network' },
  { href: '/careers/', label: 'Careers' },
  { href: '/contact/', label: 'Contact' },
]

export interface ServiceInfo {
  id: string
  name: string
  line: string
  body: string
  included: string[]
  forWhom: string
  charged: string
  where: string
}

export const services: ServiceInfo[] = [
  {
    id: 'road-freight',
    name: 'Road freight',
    line: 'Full and part truck loads on a nightly schedule.',
    body: 'Line-haul trucks leave every hub at night and reach the next hub by morning. Part loads travel hub to hub and are delivered from the nearest depot; full truck loads run direct from your gate to the consignee.',
    included: [
      'Pickup from your factory or godown, booked by 6:00 pm for same-night departure',
      'Closed-body trucks from 14 ft to 32 ft, with GPS on every line-haul vehicle',
      'E-way bill and consignment note raised by us from your invoice',
      'Tracking link by SMS, and a photographed proof of delivery within 24 hours',
    ],
    forWhom: 'Manufacturers and distributors who ship to the same North Indian markets every week: auto components, FMCG, apparel, electricals, paper and packaging.',
    charged: 'Part load by chargeable weight and lane; full truck load by vehicle size and lane. Rates are fixed for the contract period, with no separate loading charge at our hubs.',
    where: 'All 24 cities',
  },
  {
    id: 'warehousing',
    name: 'Warehousing',
    line: 'Racked and floor storage next to the highway.',
    body: 'Shared warehouses for stock that should sit closer to your buyers. Goods are received, counted and put away the same day, and orders picked before the evening line haul leaves.',
    included: [
      'Pallet racking and floor storage, in shared or dedicated bays',
      'Stock visible to you online, with a daily closing report by email',
      'Kitting, labelling, repacking and returns inspection',
      'Registered as your additional place of business, so you can invoice from our address',
    ],
    forWhom: 'Brands and distributors who want two-day delivery in Punjab, Haryana, Delhi NCR, Rajasthan and Uttar Pradesh without leasing their own godown.',
    charged: 'Per pallet position or per square foot each month, plus handling per carton in and out. Minimum commitment is three months.',
    where: 'Ludhiana, Ambala, Panipat, Ghaziabad, Gurugram, Faridabad, Jaipur, Lucknow, Kanpur and Varanasi',
  },
  {
    id: 'cold-chain',
    name: 'Cold chain',
    line: 'Chilled and frozen, logged the whole way.',
    body: 'Reefer trucks and cold rooms for goods that cannot break temperature. Each trip carries data loggers, and the temperature record is sent with the proof of delivery.',
    included: [
      'Chilled (+2 °C to +8 °C) and frozen (−18 °C and below) reefer trucks',
      'Cold rooms with dock shelters at eight cold-chain points',
      'A temperature log for every trip and every room, kept for one year',
      'Pre-cooling before loading, and a refusal if the vehicle is not at temperature',
    ],
    forWhom: 'Pharmaceutical distributors, dairies, frozen food and ice cream brands, and fresh produce exporters moving stock to Delhi NCR.',
    charged: 'Per trip by vehicle size and temperature band, or per pallet per day in cold rooms.',
    where: 'Ludhiana, Chandigarh, Dehradun, Faridabad, Jaipur, Agra, Lucknow and Varanasi',
  },
  {
    id: 'last-mile',
    name: 'Last mile',
    line: 'City delivery to shops and homes.',
    body: 'City stations take over from the depot and deliver within the municipal area in small commercial vehicles and electric three-wheelers. Three delivery attempts are standard.',
    included: [
      'Delivery to retail counters, offices and homes, with a call before arrival',
      'Cash and UPI collection on delivery, remitted twice a week with a statement',
      'Returns collected and sent back to your warehouse or ours',
      'Evening and Sunday delivery in Delhi NCR',
    ],
    forWhom: 'Online sellers, distributors serving kirana and chemist counters, and brands with their own website orders.',
    charged: 'Per delivered shipment by weight slab and city zone. Returns are charged at the forward rate.',
    where: '15 cities, including all five hubs',
  },
]

// One consignment, start to finish. Times follow the same rule the lane planner uses.
export const journey = {
  title: 'A part load from Ludhiana to Kanpur',
  steps: [
    { time: 'Day 1 · 4:30 pm', place: 'Ludhiana', text: 'Collected from the sender’s factory. Weighed, labelled and scanned at the door.' },
    { time: 'Day 1 · 9:00 pm', place: 'Ludhiana hub', text: 'Loaded on the night line haul down NH-44.' },
    { time: 'Day 2 · 5:00 am', place: 'Faridabad hub', text: 'Cross-docked to the Kanpur truck. No storage, no second invoice.' },
    { time: 'Day 2 · 6:00 pm', place: 'Kanpur hub', text: 'Unloaded and sorted by delivery route for the morning.' },
    { time: 'Day 3 · by 1:00 pm', place: 'Kanpur', text: 'Delivered. A photograph of the signed note reaches the sender the same day.' },
  ],
}
