// Single source of truth for the fictional resort: page copy, booking engine and the assistant all read this.
export const resort = {
  name: 'Aath Pehar',
  line: 'A hill resort near Mukteshwar',
  address: 'Sitla, near Mukteshwar, Nainital district, Uttarakhand 263138',
  phone: '+91 5942 555 0105',
  email: 'stay@aathpehar.example',
  altitude: 'about 2,100 m',
  checkIn: '2:00 pm',
  checkOut: '11:00 am',
  rooms: 15,
} as const

export type RoomId = 'oak' | 'deodar' | 'himdarshan' | 'bagicha'

export interface Room {
  id: RoomId
  name: string
  kind: string
  sizeSqFt: number
  bed: string
  floor: string
  looksAt: string
  maxAdults: number
  maxChildren: number
  /** Number of this type in the house. */
  count: number
  /** Per night, for two adults, breakfast included, before taxes. */
  weekday: number
  /** Friday and Saturday nights. */
  weekend: number
  pets: boolean
  blurb: string
  features: string[]
  /** Which pehar's view illustrates the room (index into content/pehars). */
  viewAt: number
}

export const rooms: Room[] = [
  {
    id: 'oak', name: 'Oak Room', kind: 'Garden-level room', sizeSqFt: 280, bed: 'Queen bed', floor: 'Ground floor, opens to the orchard',
    looksAt: 'Plum and apple trees, with the valley through them', maxAdults: 2, maxChildren: 1, count: 6,
    weekday: 6800, weekend: 7900, pets: true,
    blurb: 'The simplest room in the house: a queen bed, a writing desk and a door straight onto the orchard grass.',
    features: ['Sit-out on the orchard', 'Oil-filled heater', 'Rain shower', 'Pets welcome'], viewAt: 3,
  },
  {
    id: 'deodar', name: 'Deodar Room', kind: 'Valley room with balcony', sizeSqFt: 340, bed: 'King bed', floor: 'First floor',
    looksAt: 'The whole valley from a private balcony', maxAdults: 2, maxChildren: 1, count: 5,
    weekday: 8900, weekend: 10400, pets: false,
    blurb: 'Upstairs, with a balcony wide enough for two chairs and a tea tray. The ridges start where the railing ends.',
    features: ['Private balcony', 'King bed', 'Window seat', 'Oil-filled heater'], viewAt: 1,
  },
  {
    id: 'himdarshan', name: 'Himdarshan Suite', kind: 'Corner suite with bukhari', sizeSqFt: 520, bed: 'King bed and a daybed', floor: 'First floor, north-east corner',
    looksAt: 'The snow line from Trishul to Panchachuli, from the bed', maxAdults: 2, maxChildren: 2, count: 2,
    weekday: 13500, weekend: 15800, pets: false,
    blurb: 'Two walls of glass at the corner of the house, a wood-burning bukhari and a bathtub by the window. Dawn reaches this room first.',
    features: ['Wood-burning bukhari', 'Bathtub with a view', 'Snow line from the bed', 'Wrap-around balcony'], viewAt: 0,
  },
  {
    id: 'bagicha', name: 'Bagicha Cottage', kind: 'Two-bedroom stone cottage', sizeSqFt: 780, bed: 'One king, two singles', floor: 'Stands alone at the edge of the orchard',
    looksAt: 'The orchard by day, the lights of Almora by night', maxAdults: 4, maxChildren: 2, count: 2,
    weekday: 18500, weekend: 21500, pets: true,
    blurb: 'For families and old friends: two bedrooms, a sitting room with a fireplace and its own stone sit-out for the bonfire.',
    features: ['Two bedrooms, two baths', 'Fireplace', 'Own sit-out and fire pit', 'Pets welcome'], viewAt: 5,
  },
]

/** Rates are for two adults (four in the cottage) with breakfast. */
export const pricing = {
  weekendNights: [5, 6] as number[], // Friday, Saturday (Date.getDay())
  extraAdult: 2200, // per night, with breakfast, where the room allows a third/fifth adult — not offered; kept for copy
  childWithBed: 1200, // per child 6–12 per night; under 6 stay free
  petPerNight: 800,
  seasons: [
    { id: 'peak', label: 'Peak season', note: '15 Apr – 30 Jun and 20 Dec – 5 Jan', factor: 1.25, ranges: [['04-15', '06-30'], ['12-20', '12-31'], ['01-01', '01-05']] },
    { id: 'monsoon', label: 'Monsoon', note: '15 Jul – 15 Sep', factor: 0.8, ranges: [['07-15', '09-15']] },
    { id: 'regular', label: 'Regular season', note: 'the rest of the year', factor: 1, ranges: [] },
  ] as { id: 'peak' | 'monsoon' | 'regular'; label: string; note: string; factor: number; ranges: [string, string][] }[],
  mealPlans: [
    { id: 'breakfast', label: 'Breakfast only', note: 'Included in every tariff', adult: 0, child: 0 },
    { id: 'half', label: 'Breakfast and dinner', note: 'Kumaoni dinner by the fire', adult: 1400, child: 700 },
    { id: 'full', label: 'All meals', note: 'Breakfast, lunch from the kitchen garden, dinner', adult: 2300, child: 1150 },
  ] as { id: 'breakfast' | 'half' | 'full'; label: string; note: string; adult: number; child: number }[],
  gst: {
    lowRate: 0.05, highRate: 0.18, threshold: 7500, meals: 0.05,
    assumption: 'GST is estimated at 5% on nights priced up to ₹7,500 and 18% on nights above that; meals at 5%. The final invoice may differ.',
  },
  minNights: 1,
  maxNights: 14,
  /** Booking window, in days from today. */
  windowDays: 300,
}

export const policies = {
  cancellation: 'Free cancellation until 7 days before arrival. From 7 days to 72 hours before, half the first night is charged. Inside 72 hours the first night is charged in full. For peak-season dates the free period ends 15 days before arrival.',
  children: 'Children of every age are welcome. Under 6 stay and eat free in their parents\' room; a cot is free on request. Ages 6 to 12 are charged ₹1,200 a night with an extra bed.',
  pets: 'Dogs and cats are welcome in the Oak Rooms and the Bagicha Cottage (both open onto the orchard) at ₹800 a night. They are not allowed in the dining room.',
  alcohol: 'We do not serve alcohol. You are welcome to bring your own to your room or the terrace.',
  payment: 'Nothing is paid on this website. In a real booking we would confirm by phone and take a 25% advance by bank transfer.',
  power: 'Every room has power backup for lights and charging. Heaters run on the mains, so in a long outage we light the bukharis.',
}

export const reach = [
  { from: 'Kathgodam railway station', km: 62, time: 'about 2 hr 30 min', note: 'The nearest railhead. The Shatabdi and the Ranikhet Express from Delhi both end here; our driver can meet the train (₹3,200 one way).' },
  { from: 'Nainital', km: 48, time: 'about 1 hr 45 min', note: 'Via Bhowali and Ramgarh.' },
  { from: 'Pantnagar airport', km: 96, time: 'about 3 hr 30 min', note: 'Flights are few; check before planning around one.' },
  { from: 'Delhi', km: 345, time: '8 to 9 hours', note: 'Moradabad bypass, Rampur, Haldwani, Bhimtal, Bhowali, Ramgarh. Leave by 6 am and you are here for lunch.' },
]

export const weather = [
  { months: 'December to February', temp: '0 to 12°C', note: 'Cold, bright days and the sharpest snow views. Snowfall is possible in January; the road is usually cleared within a day.' },
  { months: 'March and April', temp: '8 to 20°C', note: 'Rhododendrons turn the oak forest red. Light woollens in the evening.' },
  { months: 'May and June', temp: '12 to 26°C', note: 'Warm days, cool nights. Plums and peaches ripen; haze can soften the snow line by noon.' },
  { months: 'July to mid-September', temp: '14 to 22°C', note: 'Monsoon: mist through the deodars, green everything, few visitors. Expect leeches on forest trails and the odd road delay.' },
  { months: 'Mid-September to November', temp: '6 to 18°C', note: 'Washed-clean air and the longest views of the year. Apples in October.' },
]

export const walks = [
  { name: 'The temple ridge', length: '4 km each way', time: 'about 1 hr 15 min', note: 'Through oak and rhododendron forest to the Mukteshwar temple and the cliffs of Chauli ki Jali. Leave at 9 for the light.' },
  { name: 'The orchard loop', length: '1.5 km', time: '40 minutes', note: 'Around our own terraces and the neighbouring apple orchards. Good before breakfast, fine in slippers.' },
  { name: 'Sitla forest trail', length: '6 km', time: 'about 2 hr 30 min', note: 'A quiet contour path through reserve forest. Birders ask for it by name: laughingthrushes, barbets, and in winter the odd Himalayan griffon overhead.' },
]

export const food = {
  intro: 'One kitchen, one long table, and a garden that decides the menu. Most vegetables travel about forty metres.',
  dishes: ['Bhatt ki churkani (black soyabean, slow-cooked in an iron kadhai)', 'Aloo ke gutke with jakhiya', 'Mandua roti with home-made ghee', 'Bhaang ki chutney', 'Pahadi raita with mustard', 'Jhangora kheer'],
  timings: 'Bed tea from 6 am. Breakfast 8 to 10, lunch 1 to 2:30, tea at 5, dinner 8 to 9:30.',
  diet: 'The kitchen is vegetarian on Tuesdays; chicken and mutton curries are available other days. Jain and no-onion-garlic meals on a day\'s notice.',
}
