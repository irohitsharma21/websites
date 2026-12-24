// Knowledge base for the website assistant. Every answer is assembled from content/stay.ts and
// content/pehars.ts, so the assistant cannot say something the pages do not.
import type { AssistantOptions, KbAction, KbEntry } from '@rohit/kit/assistant'
import { conceptLink } from '@rohit/kit/concept'
import { formatINR } from '@rohit/kit/inr'
import { clockLabel, pehars } from '../content/pehars'
import { food, policies, pricing, reach, resort, rooms, walks, weather, type Room } from '../content/stay'
import { SLUG } from '../site'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const weekendDays = pricing.weekendNights.map((d) => DAYS[d]).join(' and ')
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const firstSentence = (t: string) => {
  const i = t.indexOf('. ')
  return i === -1 ? t : t.slice(0, i + 1)
}
const pct = (factor: number) => (factor === 1 ? 'the listed tariff' : `${Math.round(Math.abs(factor - 1) * 100)}% ${factor > 1 ? 'higher' : 'lower'}`)
const sleeps = (r: Room) => `up to ${count(r.maxAdults, 'adult')} and ${count(r.maxChildren, 'child', 'children')}`
const rateLine = (r: Room) => `${formatINR(r.weekday)} a night on weeknights and ${formatINR(r.weekend)} on ${weekendDays}`
const bookRoom = (r: Room): KbAction => ({ label: `Book the ${r.name}`, href: `/book/?room=${r.id}` })
const bookAny: KbAction = { label: 'Open the booking page', href: '/book/' }
const concept = conceptLink(SLUG)

const cheapest = [...rooms].sort((a, b) => a.weekday - b.weekday)[0]
const railhead = reach.find((r) => /railhead/i.test(r.note)) ?? reach[0]
const petRooms = rooms.filter((r) => r.pets)
const warm = rooms.map((r) => ({ r, f: r.features.filter((f) => /heater|bukhari|fireplace/i.test(f)) })).filter((x) => x.f.length)

const roomWords: Record<Room['id'], string[]> = {
  oak: ['oak', 'banj', 'garden', 'ground', 'simplest'],
  deodar: ['deodar', 'devdar', 'balcony', 'upstairs'],
  himdarshan: ['himdarshan', 'suite', 'bathtub', 'corner'],
  bagicha: ['bagicha', 'cottage', 'family', 'families', 'group', 'friends', 'bedroom', 'bedrooms'],
}

const roomEntries: KbEntry[] = rooms.map((r) => ({
  id: `room-${r.id}`,
  label: r.name,
  ask: [`tell me about the ${r.name}`, `${r.name} price`, `how big is the ${r.name}`, `what is in the ${r.name}`, r.kind],
  keywords: roomWords[r.id],
  answer:
    `${r.name}: ${r.kind.toLowerCase()}, ${r.sizeSqFt} sq ft, ${r.bed.toLowerCase()}. ${r.floor}. ${r.blurb}\n` +
    `It looks at: ${r.looksAt.charAt(0).toLowerCase()}${r.looksAt.slice(1)}.\n` +
    `In the room: ${r.features.join(', ').toLowerCase()}. Sleeps ${sleeps(r)}; there ${r.count === 1 ? 'is' : 'are'} ${r.count} of these.\n` +
    `Tariff: ${rateLine(r)}, for ${count(r.maxAdults, 'adult')} with breakfast, before season and taxes.`,
  action: bookRoom(r),
  next: ['tariffs', 'seasons', 'meal-plans'],
}))

const reachWords: string[][] = [
  ['kathgodam', 'train', 'railway', 'station', 'railhead', 'rail', 'shatabdi', 'pickup', 'driver', 'taxi', 'cab'],
  ['nainital', 'bhowali', 'ramgarh'],
  ['pantnagar', 'airport', 'flight', 'flights', 'fly', 'plane', 'air'],
  ['delhi', 'noida', 'gurgaon', 'ncr', 'drive', 'driving', 'road'],
]
const reachEntries: KbEntry[] = reach.map((r, i) => ({
  id: `reach-${i}`,
  label: `From ${r.from.split(' ')[0]}`,
  ask: [`how far is ${r.from}`, `distance from ${r.from}`, `how to come from ${r.from}`, `${r.from} se kitna door`],
  keywords: reachWords[i] ?? [],
  answer: `From ${r.from}: ${r.km} km, ${r.time} by road. ${r.note}`,
  next: ['reach', 'check-times', 'book'],
}))

const walkWords: string[][] = [
  ['temple', 'mandir', 'ridge', 'chauli', 'jali', 'cliff', 'cliffs'],
  ['loop', 'short', 'easy', 'slippers'],
  ['forest', 'bird', 'birds', 'birding', 'birdwatching', 'birders'],
]
const walkEntries: KbEntry[] = walks.map((w, i) => ({
  id: `walk-${i}`,
  label: w.name,
  ask: [`tell me about ${w.name} walk`, `how long is ${w.name}`, `${w.name} walk`],
  keywords: walkWords[i] ?? [],
  answer: `${w.name}: ${w.length}, ${w.time}. ${w.note}`,
  next: ['walks', 'weather', 'food'],
}))

const weatherWords: string[][] = [
  ['december', 'january', 'february', 'dec', 'jan', 'feb', 'winter', 'snowfall', 'snow', 'cold', 'sardi', 'christmas'],
  ['march', 'april', 'mar', 'apr', 'spring', 'rhododendron', 'buransh', 'holi'],
  ['may', 'june', 'jun', 'summer', 'garmi', 'hot'],
  ['july', 'august', 'september', 'jul', 'aug', 'monsoon', 'rain', 'rains', 'rainy', 'barish', 'leech', 'leeches', 'landslide'],
  ['october', 'november', 'september', 'oct', 'nov', 'sep', 'sept', 'autumn', 'diwali', 'dussehra', 'apples'],
]
const weatherEntries: KbEntry[] = weather.map((w, i) => ({
  id: `weather-${i}`,
  label: w.months,
  ask: [`weather in ${w.months}`, `temperature in ${w.months}`, `how cold is it in ${w.months}`, `what to pack for ${w.months}`],
  keywords: weatherWords[i] ?? [],
  answer: `${w.months}: ${w.temp}. ${w.note}`,
  next: ['weather', 'seasons', 'walks'],
}))

const peharWords: Record<string, string[]> = {
  dawn: ['dawn', 'sunrise', 'terrace', 'subah'],
  morning: ['morning'],
  noon: ['noon', 'midday', 'dopahar'],
  afternoon: ['afternoon', 'nap', 'charpai', 'relax'],
  dusk: ['dusk', 'sunset', 'pakora', 'pakoras', 'shaam'],
  evening: ['evening', 'bonfire', 'campfire', 'almora', 'lights'],
  midnight: ['midnight', 'stars', 'stargazing', 'milky', 'sky', 'night', 'raat'],
  smallhours: ['quiet', 'bottle', 'embers', 'deer'],
}
const peharEntries: KbEntry[] = pehars.map((p) => ({
  id: `pehar-${p.id}`,
  label: `${p.name} at the resort`,
  ask: [`what happens at ${p.name}`, `what do guests do in the ${p.name}`, p.title],
  keywords: peharWords[p.id] ?? [],
  answer: `${p.name} (${p.watch.toLowerCase()}, around ${clockLabel(p.hour)}): ${p.title.toLowerCase()}. ${p.body}`,
  next: ['day', 'food', 'walks'],
}))

const core: KbEntry[] = [
  {
    id: 'rooms',
    label: 'The rooms',
    ask: ['what rooms do you have', 'room types', 'how many rooms', 'which room should I take', 'how many people can stay in a room', 'kaun se kamre hain', 'accommodation options'],
    keywords: ['room', 'types', 'capacity', 'occupancy', 'sleeps'],
    answer:
      `There are ${resort.rooms} rooms in ${rooms.length} types:\n` +
      rooms.map((r) => `${r.name} (${r.count}): ${r.kind.toLowerCase()}, ${r.sizeSqFt} sq ft, sleeps ${sleeps(r)}.`).join('\n') +
      '\nAsk about any one by name for the details.',
    action: bookAny,
    next: rooms.slice(0, 3).map((r) => `room-${r.id}`),
  },
  {
    id: 'tariffs',
    label: 'Room tariffs',
    ask: ['what are the room rates', 'how much is a room', 'price per night', 'tariff', 'kitna kiraya hai', 'ek raat ka kitna', 'room ka rate kya hai', 'cheapest room', 'which is the cheapest room', 'most expensive room'],
    keywords: ['price', 'kiraya', 'cheapest'],
    answer:
      `Per night, with breakfast, before taxes (weeknight / ${weekendDays}):\n` +
      rooms.map((r) => `${r.name}: ${formatINR(r.weekday)} / ${formatINR(r.weekend)} for ${count(r.maxAdults, 'adult')}`).join('\n') +
      `\nThe least expensive is the ${cheapest.name}. Peak season is ${pct(pricing.seasons[0].factor)} and monsoon ${pct(pricing.seasons[1].factor)}. The booking page prices every night of your stay.`,
    action: bookAny,
    next: ['seasons', 'meal-plans', 'gst'],
  },
  {
    id: 'seasons',
    label: 'Seasons and rates',
    ask: ['when is peak season', 'peak season dates', 'off season discount', 'monsoon discount', 'season rates', 'do rates change by season', ...MONTH_NAMES.map((m) => `tariff in ${m}`)],
    keywords: ['season', 'peak', 'discount', 'offer', 'seasonal'],
    answer:
      pricing.seasons.map((s) => `${s.label} (${s.note}): ${s.factor === 1 ? 'the listed tariff applies' : `tariffs are ${pct(s.factor)}`}.`).join('\n') +
      `\n${weekendDays} nights are charged at the weekend tariff all year.`,
    next: ['tariffs', 'weather', 'best-time'],
  },
  {
    id: 'weekend',
    label: 'Weekend rates',
    ask: ['weekend rates', 'is the weekend more expensive', 'friday saturday price', 'weekday rate', 'which nights are weekend'],
    keywords: ['weekend', 'weekday', 'weeknight', 'friday', 'saturday', 'sunday'],
    answer: `${weekendDays} nights are weekend nights; every other night is a weeknight.\n` + rooms.map((r) => `${r.name}: ${rateLine(r)}.`).join('\n'),
    next: ['seasons', 'meal-plans', 'book'],
  },
  {
    id: 'meal-plans',
    label: 'Meal plans',
    ask: ['what meal plans do you have', 'is breakfast included', 'are meals included', 'dinner charges', 'all meals price', 'map plan', 'cp plan', 'ap plan', 'khana included hai kya'],
    keywords: ['plan', 'plans', 'included', 'map', 'ap', 'cp'],
    answer:
      pricing.mealPlans
        .map((m) => `${m.label}: ${m.adult === 0 ? 'no extra charge' : `${formatINR(m.adult)} per adult and ${formatINR(m.child)} per child, per night`}. ${m.note}.`)
        .join('\n') + `\nMeals are taxed at ${Math.round(pricing.gst.meals * 100)}%.`,
    next: ['food', 'meal-timings', 'children'],
  },
  {
    id: 'gst',
    label: 'Taxes',
    ask: ['is gst included', 'what are the taxes', 'tax on room', 'gst kitna lagega', 'are prices inclusive of tax'],
    keywords: ['gst', 'tax', 'taxes', 'inclusive'],
    answer: `Tariffs are shown before tax. ${pricing.gst.assumption} The booking page shows the tax line and the total before you confirm.`,
    next: ['tariffs', 'payment', 'book'],
  },
  {
    id: 'book',
    label: 'Book a stay',
    ask: ['how do I book', 'I want to book a room', 'make a booking', 'reserve a room', 'room book karna hai', 'booking kaise kare', 'start a booking'],
    keywords: ['book'],
    answer:
      `The booking page lets you pick a room and dates and shows the price night by night, the taxes and the total. Stays run from ${count(pricing.minNights, 'night')} to ${pricing.maxNights} nights.\n` +
      `You can also tell me here, for example "12 to 15 March, 2 adults, Deodar Room", and I will carry it over. ${policies.payment}`,
    action: bookAny,
    next: ['tariffs', 'cancellation', 'rooms'],
  },
  {
    id: 'availability',
    label: 'Availability',
    ask: ['is a room available', 'do you have rooms free', 'availability for my dates', 'are you full', 'sold out', 'room khali hai kya'],
    keywords: ['available', 'full', 'sold'],
    answer: `I cannot see availability from this chat. The calendar on the booking page marks the sold-out nights for each room type. There are ${resort.rooms} rooms: ${rooms.map((r) => `${r.count} × ${r.name}`).join(', ')}.`,
    action: bookAny,
    next: ['book', 'rooms', 'seasons'],
  },
  {
    id: 'stay-length',
    label: 'Length of stay',
    ask: ['minimum stay', 'maximum stay', 'how many nights can I book', 'can I stay one night', 'how far ahead can I book', 'advance booking'],
    keywords: ['minimum', 'maximum', 'advance', 'ahead', 'long'],
    answer: `You can book from ${count(pricing.minNights, 'night')} to ${pricing.maxNights} nights, for dates up to ${pricing.windowDays} days from today.`,
    action: bookAny,
    next: ['book', 'cancellation', 'tariffs'],
  },
  {
    id: 'reach',
    label: 'How to reach',
    ask: ['how do I reach', 'how to get there', 'where is the resort', 'directions', 'nearest railway station', 'nearest airport', 'kaise pahunche', 'kahan hai', 'how far from the station', 'route'],
    keywords: ['location', 'nearest', 'travel'],
    answer:
      `${resort.name} is at ${resort.address}, at ${resort.altitude}. The nearest railhead is ${railhead.from} (${railhead.km} km, ${railhead.time} by road).\n` +
      reach.map((r) => `${r.from}: ${r.km} km, ${r.time}.`).join('\n'),
    next: reach.slice(0, 3).map((_, i) => `reach-${i}`),
  },
  {
    id: 'altitude',
    label: 'Altitude',
    ask: ['how high is the resort', 'what is the altitude', 'height above sea level', 'kitni unchai'],
    keywords: ['altitude', 'height', 'high', 'elevation', 'unchai'],
    answer: `The house stands at ${resort.altitude}, in Sitla near Mukteshwar.`,
    next: ['weather', 'reach', 'snow-view'],
  },
  {
    id: 'food',
    label: 'Food',
    ask: ['what food do you serve', 'what is on the menu', 'tell me about the food', 'kumaoni food', 'khana kaisa hai', 'khane mein kya milta hai', 'local dishes'],
    keywords: ['food', 'kumaoni', 'thali', 'dishes', 'cuisine', 'kitchen'],
    answer: `${food.intro}\nOn the table: ${food.dishes.join('; ')}.\n${food.diet}`,
    next: ['meal-timings', 'meal-plans', 'alcohol'],
  },
  {
    id: 'meal-timings',
    label: 'Meal timings',
    ask: ['what time is breakfast', 'dinner time', 'lunch timing', 'when is tea served', 'meal timings', 'khana kab milta hai'],
    keywords: ['time', 'tea', 'chai'],
    answer: food.timings,
    next: ['food', 'meal-plans', 'check-times'],
  },
  {
    id: 'diet',
    label: 'Veg, non-veg and Jain',
    ask: ['is the food vegetarian', 'do you serve non veg', 'jain food', 'no onion garlic', 'chicken or mutton', 'vegan'],
    keywords: ['nonveg', 'non-veg', 'chicken', 'mutton', 'onion', 'garlic', 'tuesday', 'vegan', 'eggs'],
    answer: food.diet,
    next: ['food', 'meal-timings', 'alcohol'],
  },
  {
    id: 'alcohol',
    label: 'Alcohol',
    ask: ['do you serve alcohol', 'is there a bar', 'can we bring our own drinks', 'sharab milti hai kya'],
    keywords: ['alcohol'],
    answer: policies.alcohol,
    next: ['food', 'pehar-evening', 'meal-timings'],
  },
  {
    id: 'walks',
    label: 'Walks',
    ask: ['what walks are there', 'what is there to do', 'things to do nearby', 'any treks', 'sightseeing', 'activities', 'ghoomne ke liye kya hai', 'places to see'],
    keywords: ['walk', 'activity', 'activities', 'sightseeing', 'do'],
    answer: walks.map((w) => `${w.name}: ${w.length}, ${w.time}.`).join('\n') + '\nAsk about any one for the route.',
    next: walks.map((_, i) => `walk-${i}`),
  },
  {
    id: 'weather',
    label: 'Weather by month',
    ask: ['what is the weather like', 'how cold does it get', 'temperature', 'mausam kaisa hai', 'what should I pack', 'weather by month'],
    keywords: ['weather', 'pack', 'woollens'],
    answer: weather.map((w) => `${w.months}: ${w.temp}.`).join('\n') + '\nName a month and I will tell you what it is like.',
    next: ['weather-0', 'weather-3', 'best-time'],
  },
  {
    id: 'best-time',
    label: 'Best time to visit',
    ask: ['what is the best time to visit', 'best month to come', 'when should we come', 'best season', 'kab aana chahiye'],
    keywords: ['best', 'ideal', 'recommend'],
    answer: 'It depends on what you want from the hills:\n' + weather.map((w) => `${w.months}: ${firstSentence(w.note)}`).join('\n'),
    next: ['weather', 'seasons', 'snow-view'],
  },
  {
    id: 'snow-view',
    label: 'The snow view',
    ask: ['can we see the himalayas', 'which peaks can you see', 'is there a snow view', 'which room has the best view', 'can you see snow peaks from the room', 'pahad dikhte hain kya'],
    keywords: ['view', 'himalaya', 'himalayas', 'trishul', 'nanda', 'devi', 'panchachuli', 'peaks', 'mountain', 'mountains', 'snowline'],
    answer:
      `The house faces the snow line. ${firstSentence(pehars[0].body)} ${firstSentence(pehars[4].body)}\n` +
      rooms.map((r) => `${r.name}: ${r.looksAt.charAt(0).toLowerCase()}${r.looksAt.slice(1)}.`).join('\n') +
      `\n${weather[0].months}: ${firstSentence(weather[0].note)} ${weather[4].months}: ${firstSentence(weather[4].note)}`,
    next: ['room-himdarshan', 'best-time', 'pehar-dawn'],
  },
  {
    id: 'pets',
    label: 'Pets',
    ask: ['are pets allowed', 'can I bring my dog', 'pet friendly rooms', 'pet charges', 'kya paltu la sakte hain', 'kutta la sakte hain kya'],
    keywords: ['pet'],
    answer: `${policies.pets} Pet-friendly rooms: ${petRooms.map((r) => r.name).join(' and ')}.`,
    action: petRooms[0] ? bookRoom(petRooms[0]) : bookAny,
    next: petRooms.slice(0, 2).map((r) => `room-${r.id}`).concat('children'),
  },
  {
    id: 'children',
    label: 'Children',
    ask: ['are children allowed', 'child policy', 'charges for kids', 'extra bed for a child', 'is a cot available', 'bachche ke liye kitna', 'bachchon ka charge', 'is it good for kids'],
    keywords: ['child', 'cot', 'crib', 'extra', 'bed'],
    answer: policies.children,
    next: ['room-bagicha', 'meal-plans', 'pets'],
  },
  {
    id: 'cancellation',
    label: 'Cancellation',
    ask: ['what is the cancellation policy', 'can I cancel my booking', 'will I get a refund', 'free cancellation', 'change my dates', 'booking cancel karna hai'],
    keywords: ['cancel', 'policy'],
    answer: policies.cancellation,
    next: ['payment', 'seasons', 'book'],
  },
  {
    id: 'payment',
    label: 'Payment',
    ask: ['how do I pay', 'do you take advance', 'payment options', 'can I pay by upi', 'pay at the hotel', 'advance kitna dena hai'],
    keywords: ['payment', 'advance', 'deposit', 'transfer'],
    answer: `${policies.payment} This website never asks for card or UPI details.`,
    next: ['cancellation', 'gst', 'book'],
  },
  {
    id: 'heating',
    label: 'Heating and power',
    ask: ['is there heating in the rooms', 'do rooms have heaters', 'is there power backup', 'electricity cuts', 'will it be cold in the room', 'what is a bukhari', 'light chali jaye to'],
    keywords: ['heater', 'heating', 'bukhari', 'power', 'backup', 'electricity', 'generator', 'inverter', 'geyser', 'warm'],
    answer: `${warm.map((x) => `${x.r.name}: ${x.f.join(', ').toLowerCase()}`).join('. ')}. A bukhari is a wood-burning stove.\n${policies.power}`,
    next: ['weather-0', 'room-himdarshan', 'rooms'],
  },
  {
    id: 'check-times',
    label: 'Check-in and check-out',
    ask: ['what time is check in', 'check out time', 'early check in', 'late check out', 'check in kab hai'],
    keywords: ['check', 'checkin', 'checkout', 'check-in', 'check-out', 'arrival'],
    answer: `Check-in is from ${resort.checkIn} and check-out is by ${resort.checkOut}. The website does not say anything about early check-in or late check-out, so I cannot promise either.`,
    next: ['reach', 'meal-timings', 'book'],
  },
  {
    id: 'contact',
    label: 'Address and phone',
    ask: ['what is your phone number', 'how can I contact you', 'email address', 'what is the address', 'can I call someone', 'baat kaise kare', 'whatsapp number'],
    keywords: ['contact', 'address', 'pincode', 'pin'],
    answer: `${resort.name}, ${resort.address}.\nPhone ${resort.phone}, email ${resort.email}. Both are fictional because this is a concept website, so please do not call or write: nobody is at the other end.`,
    action: bookAny,
    next: ['reach', 'concept', 'book'],
  },
  {
    id: 'name',
    label: 'What "Aath Pehar" means',
    ask: ['what does aath pehar mean', 'why is it called aath pehar', 'meaning of the name', 'what is a pehar', 'aath pehar ka matlab'],
    keywords: ['aath', 'pehar', 'meaning', 'name', 'matlab', 'called'],
    answer: `"Aath pehar" means the eight watches of the day: the old North Indian way of dividing day and night into eight parts of about three hours. This website follows one day at the resort through all eight: ${pehars.map((p) => p.name.toLowerCase()).join(', ')}.`,
    next: ['day', 'pehar-dawn', 'pehar-midnight'],
  },
  {
    id: 'day',
    label: 'A day at the resort',
    ask: ['what does a day look like', 'what do guests do all day', 'daily routine', 'what is the experience like', 'din bhar kya karte hain'],
    keywords: ['day', 'routine', 'itinerary', 'experience'],
    answer: pehars.map((p) => `${clockLabel(p.hour)}: ${p.title.toLowerCase()}`).join('\n'),
    next: ['pehar-dawn', 'pehar-evening', 'walks'],
  },
  {
    id: 'concept',
    label: 'Is this a real resort?',
    ask: ['is this a real hotel', 'is this resort real', 'is this website genuine', 'who made this website', 'is this a demo'],
    keywords: ['real', 'fake', 'fictional', 'concept', 'demo', 'genuine', 'sample'],
    answer: `No. ${concept.disclosure} The rooms, tariffs and phone number are invented for the sample.`,
    action: { label: concept.label, href: concept.href },
    next: ['name', 'rooms', 'book'],
  },
  {
    id: 'not-mentioned',
    label: 'Wi-Fi, parking and other facilities',
    ask: ['is there wifi', 'mobile network', 'is there parking', 'do you have a swimming pool', 'is there a spa', 'is there a tv in the room', 'do you have a gym', 'room service', 'laundry', 'ev charging', 'do you host weddings', 'conference hall'],
    keywords: ['wifi', 'wi-fi', 'internet', 'network', 'signal', 'jio', 'airtel', 'parking', 'pool', 'swimming', 'spa', 'massage', 'tv', 'television', 'gym', 'laundry', 'wedding', 'conference', 'ev', 'lift', 'wheelchair'],
    answer: `The website does not say anything about that, and I will not guess. I can only answer from what is written here: rooms, tariffs, meals, walks, weather, how to reach and the house policies. In a real booking you would ask the resort directly; on this concept site the number ${resort.phone} is fictional.`,
    next: ['rooms', 'heating', 'food'],
  },
]

export const kb: KbEntry[] = [...core, ...roomEntries, ...reachEntries, ...walkEntries, ...weatherEntries, ...peharEntries]

/** Said when someone asks whether they are talking to a person. */
export const IDENTITY = `No, I am a program: the automated assistant on the ${resort.name} concept website. I answer only from what is written on this site, and I can fill in dates and a room on the booking page. No person reads this chat, and nothing you type here is sent anywhere.`

export const assistantOptions: AssistantOptions = {
  business: resort.name,
  greeting:
    `Namaste. I am the automated assistant for the ${resort.name} concept website: a program, not a person. I answer only from what is written on this site. Ask about rooms, tariffs, the road up, food, walks or the weather, or tell me your dates and I will start a booking.`,
  unknown:
    `I do not know that: this website does not say. I can only answer from what is written here, so I will not guess. You can try the booking page, or note the resort's number, ${resort.phone} (fictional, because this is a concept site).`,
  starters: ['tariffs', 'reach', 'food', 'weather', 'book'],
  fallbackAction: bookAny,
  synonyms: {
    room: ['kamra', 'kamre', 'accommodation', 'stay', 'rukna', 'theherna'],
    price: ['kiraya', 'kiraaya', 'bhada', 'tarrif'],
    location: ['pahunche', 'pahunchna', 'pahuche', 'pahunchein', 'aana', 'getting'],
    cancel: ['cancellation', 'cancelled', 'refund', 'refundable', 'postpone', 'reschedule'],
    pet: ['pets', 'dog', 'dogs', 'cat', 'cats', 'puppy', 'paltu', 'kutta', 'janwar'],
    child: ['children', 'kid', 'kids', 'baby', 'infant', 'toddler', 'bachche', 'bachcha', 'bacche', 'bachchon', 'bachchey'],
    weather: ['temperature', 'climate', 'mausam', 'thand', 'forecast'],
    walk: ['walks', 'trek', 'treks', 'trekking', 'hike', 'hikes', 'hiking', 'trail', 'trails', 'ghoomna', 'ghoomne', 'sair'],
    food: ['bhojan', 'khaana', 'khane', 'eat'],
    alcohol: ['liquor', 'drink', 'drinks', 'beer', 'wine', 'whisky', 'whiskey', 'rum', 'bar', 'sharab', 'daru'],
    snow: ['barf', 'baraf', 'snowing'],
    view: ['views', 'nazara', 'scenery'],
  },
}
