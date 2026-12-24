// The assistant's knowledge base, built from the same content files the pages use.
import type { KbEntry, AssistantOptions } from '@rohit/kit/assistant'
import { formatINR } from '@rohit/kit/inr'
import { lamps, TYPES, MATERIALS } from './lamps'
import { shop, delivery, returns, bulbs, care, ZONES } from './info'

const list = (ls: typeof lamps) => ls.map((l) => `${l.name} (${l.kind.toLowerCase()}, ${formatINR(l.price)})`).join('; ')
const cheapest = [...lamps].sort((a, b) => a.price - b.price)

const lampEntries: KbEntry[] = lamps.map((l) => ({
  id: `lamp-${l.slug}`,
  label: l.name,
  ask: [l.name, `tell me about ${l.name}`, `${l.name} price`, `how big is the ${l.name}`, l.kind, `${l.name} bulb`, `${l.name} size`],
  keywords: [l.name, l.slug],
  answer: `${l.name} is our ${l.kind.toLowerCase()}. ${l.line} It costs ${formatINR(l.price)} before options. Height ${l.height}; width ${l.width}. It takes a ${l.holder} bulb, up to ${l.maxWatt} W LED. ${l.fitting}`,
  action: { label: `Add ${l.name} to cart`, event: 'pb:add', data: { slug: l.slug } },
  next: ['delivery-time', 'bulb-type', 'returns'],
}))

const typeWords: Record<string, string[]> = {
  table: ['table lamps', 'bedside lamp', 'desk lamp', 'side table lamp', 'study lamp'],
  floor: ['floor lamps', 'standing lamp', 'lamp for beside the sofa', 'tall lamp'],
  wall: ['wall lights', 'wall lamp', 'sconce', 'bracket light'],
  pendant: ['pendants', 'hanging lamp', 'ceiling lamp', 'lamp over dining table', 'hanging light'],
}
const typeEntries: KbEntry[] = TYPES.map((t) => ({
  id: `type-${t.id}`,
  label: t.plural,
  ask: typeWords[t.id],
  keywords: [t.id, t.plural],
  answer: `We make ${lamps.filter((l) => l.type === t.id).length} ${t.plural.toLowerCase()}: ${list(lamps.filter((l) => l.type === t.id))}. Ask me about any one by name.`,
  action: { label: `See ${t.plural.toLowerCase()}`, href: `/shop/?type=${t.id}` },
  next: lamps.filter((l) => l.type === t.id).slice(0, 3).map((l) => `lamp-${l.slug}`),
}))
const materialEntries: KbEntry[] = MATERIALS.filter((m) => m.id !== 'fabric').map((m) => ({
  id: `mat-${m.id}`,
  label: `${m.label} lamps`,
  ask: [`${m.label} lamps`, `lamps made of ${m.label}`, `do you have ${m.label}`],
  keywords: [m.id],
  answer: `In ${m.label.toLowerCase()}: ${list(lamps.filter((l) => l.materials.includes(m.id)))}.`,
  action: { label: `See ${m.label.toLowerCase()} lamps`, href: `/shop/?material=${m.id}` },
}))

export const kb: KbEntry[] = [
  ...lampEntries,
  ...typeEntries,
  ...materialEntries,
  {
    id: 'cheapest', label: 'Least expensive lamps',
    ask: ['cheapest lamp', 'lamps under 3000', 'budget lamp', 'lowest price', 'what is your price range', 'how much do lamps cost'],
    keywords: ['cheapest', 'budget', 'range'],
    answer: `Prices run from ${formatINR(cheapest[0].price)} to ${formatINR(cheapest[cheapest.length - 1].price)}. The three least expensive are ${list(cheapest.slice(0, 3))}. GST is included in every price.`,
    action: { label: 'See lamps, lowest price first', href: '/shop/?sort=low' },
    next: cheapest.slice(0, 3).map((l) => `lamp-${l.slug}`),
  },
  {
    id: 'delivery-time', label: 'Delivery time',
    ask: ['how long does delivery take', 'when will it arrive', 'delivery time', 'how many days', 'do you deliver to my city', 'do you ship across india', 'delivery to delhi mumbai bangalore'],
    keywords: ['delivery', 'arrive', 'days', 'dispatch'],
    answer: `${delivery[0]} After dispatch: ${ZONES.map((z) => `${z.days} for PIN codes starting ${z.digits.split('').join(' or ')}`).join(', ')}. We deliver anywhere in India with courier tracking.`,
    action: { label: 'Check your PIN code', href: '/help/#delivery' },
    next: ['delivery-charge', 'breakage', 'returns'],
  },
  {
    id: 'delivery-charge', label: 'Delivery charge',
    ask: ['delivery charge', 'is delivery free', 'shipping cost', 'how much is shipping', 'free delivery'],
    keywords: ['shipping', 'free'],
    answer: delivery[1],
    next: ['delivery-time', 'cod'],
  },
  {
    id: 'breakage', label: 'If it arrives broken',
    ask: ['what if it arrives broken', 'glass broke in transit', 'damaged lamp', 'packing', 'is the glass safe in courier'],
    keywords: ['broken', 'damaged', 'breakage', 'packing', 'cracked'],
    answer: delivery[3],
    next: ['returns', 'warranty'],
  },
  {
    id: 'cod', label: 'Payment and COD',
    ask: ['cash on delivery', 'do you have cod', 'how can i pay', 'payment methods', 'can i pay by upi', 'emi'],
    keywords: ['cod', 'cash', 'payment', 'upi', 'card'],
    answer: `A real Peeli Batti would take UPI, debit and credit cards, and cash on delivery on orders up to ${formatINR(shop.codLimit)} for a ${formatINR(shop.codFee)} handling charge. This website is a concept, so the checkout is a demo: it asks only for a payment method, never for card or UPI details, and takes no money.`,
    action: { label: 'Open your cart', href: '/cart/' },
  },
  {
    id: 'returns', label: 'Returns',
    ask: ['can i return a lamp', 'return policy', 'refund', 'exchange', 'i do not like it can i send it back', 'how do returns work'],
    keywords: ['return', 'refund', 'exchange'],
    answer: `${returns[0]} ${returns[1]} ${returns[2]} ${returns[3]}`,
    action: { label: 'Read the returns policy', href: '/help/#returns' },
    next: ['warranty', 'breakage'],
  },
  {
    id: 'warranty', label: 'Warranty',
    ask: ['is there a warranty', 'guarantee', 'what if the switch stops working', 'repair'],
    keywords: ['warranty', 'guarantee', 'repair', 'fault'],
    answer: returns[4],
    next: ['returns'],
  },
  {
    id: 'bulb-type', label: 'B22 or E27?',
    ask: ['which bulb fits', 'b22 or e27', 'what holder', 'bulb holder type', 'will my bulb fit', 'pin type or screw type bulb'],
    keywords: ['b22', 'e27', 'holder', 'bayonet', 'screw'],
    answer: bulbs[0].a,
    action: { label: 'Bulbs and fitting, in full', href: '/help/#bulbs' },
    next: ['bulb-warm', 'bulb-included', 'bulb-bright'],
  },
  {
    id: 'bulb-warm', label: 'Which bulb is “peeli batti”?',
    ask: ['which bulb gives warm light', 'what colour temperature', 'warm white or cool white', '2700k', 'yellow light bulb', 'peeli batti bulb'],
    keywords: ['warm', 'yellow', '2700k', '2200k', 'kelvin', 'peeli'],
    answer: bulbs[1].a,
    next: ['bulb-bright', 'bulb-included'],
  },
  {
    id: 'bulb-bright', label: 'How bright a bulb?',
    ask: ['how many watts', 'how bright', 'maximum wattage', 'can i use a 12 watt bulb'],
    keywords: ['watt', 'wattage', 'bright', 'lumens'],
    answer: bulbs[2].a,
    next: ['bulb-type'],
  },
  {
    id: 'bulb-included', label: 'Is a bulb included?',
    ask: ['is the bulb included', 'does it come with a bulb', 'do i need to buy a bulb'],
    keywords: ['included', 'comes'],
    answer: 'A bulb is an option on every lamp’s page: a warm 2700K LED of 7 W for ₹180, an extra-warm 2200K filament LED of 4 W for ₹260, or no bulb if you would rather fit your own. Teen Moti needs three bulbs, so the option adds three.',
    next: ['bulb-type', 'bulb-warm'],
  },
  {
    id: 'bulb-change', label: 'Changing a bulb',
    ask: ['how do i change the bulb', 'how to open the globe', 'replace bulb'],
    keywords: ['change', 'replace', 'open'],
    answer: bulbs[3].a,
  },
  {
    id: 'fitting', label: 'Fitting wall lights and pendants',
    ask: ['how do i install a wall light', 'do i need an electrician', 'how to hang a pendant', 'does it have a plug', 'installation', 'cord length'],
    keywords: ['install', 'installation', 'electrician', 'hang', 'plug', 'wiring', 'cord'],
    answer: `${bulbs[4].a} Table lamps come with a 2 m braided cord, an inline switch and a 6 A two-pin plug; floor lamps have a 2.5 m cord and a foot switch. Nothing to install on those.`,
    action: { label: 'Bulbs and fitting, in full', href: '/help/#bulbs' },
  },
  {
    id: 'care-brass', label: 'Looking after brass',
    ask: ['how do i clean brass', 'brass has gone dark', 'will the brass tarnish', 'polish brass', 'antique or polished brass'],
    keywords: ['tarnish', 'polish', 'lacquer', 'antique', 'polished'],
    answer: care[0].a,
    action: { label: 'Care, in full', href: '/help/#care' },
    next: ['care-cane', 'care-glass'],
  },
  {
    id: 'care-cane', label: 'Looking after cane',
    ask: ['how do i clean cane', 'can cane go outside', 'cane in the rain', 'can i use it on a balcony'],
    keywords: ['outdoor', 'outside', 'rain', 'balcony', 'verandah', 'dust'],
    answer: `${care[1].a} Our cane lamps are for covered spaces: a verandah with a roof is fine, an open balcony is not.`,
    next: ['care-brass', 'care-glass'],
  },
  {
    id: 'care-glass', label: 'Glass and fabric shades',
    ask: ['how do i clean the glass globe', 'clean the shade', 'wash fabric shade'],
    keywords: ['globe', 'shade', 'wash', 'fingerprints'],
    answer: `${care[2].a} For fabric shades: ${care[3].a}`,
  },
  {
    id: 'contact', label: 'Workshop and contact',
    ask: ['where are you', 'what is your address', 'phone number', 'can i visit the workshop', 'do you have a showroom', 'working hours', 'how do i contact you'],
    keywords: ['address', 'workshop', 'showroom', 'moradabad', 'visit'],
    answer: `The workshop is on ${shop.address}; it is a workshop rather than a showroom, and it sells online only. Phone ${shop.phone}, ${shop.hours}. Please note this website is a concept and the business is fictional, so that number is not a real line.`,
    action: { label: 'Open the help page', href: '/help/#contact' },
  },
  {
    id: 'about', label: 'What is Peeli Batti?',
    ask: ['what is peeli batti', 'who are you', 'tell me about the shop', 'what does peeli batti mean', 'who makes the lamps', 'where are the lamps made'],
    keywords: ['peeli', 'batti', 'made', 'makes', 'handmade'],
    answer: '“Peeli batti” is plain Hindi for the yellow light: the warm bulb people ask for at the electrical shop. The shop sells twelve lamps in brass, cane and glass. The metalwork and wiring are done at the workshop in Moradabad, the cane is woven in Bareilly and the opal glass is blown in Firozabad.',
    next: ['type-table', 'cheapest', 'delivery-time'],
  },
  {
    id: 'switches', label: 'Why does every lamp have a switch?',
    ask: ['what are the switches for', 'why does the page change colour', 'how do i turn the lamps on', 'switch all off'],
    keywords: ['switch', 'colour', 'color', 'dark'],
    answer: 'Each lamp on the site was pictured twice from the same spot, off and on. Flick its switch and you see the light it actually gives; the page gets warmer with every lamp you turn on, and remembers them when you come back. “Switch all off” is at the top of the page.',
  },
  {
    id: 'buy', label: 'How do I order?',
    ask: ['how do i order', 'i want to buy', 'place an order', 'checkout', 'open my cart'],
    keywords: ['order', 'buy', 'checkout', 'cart'],
    answer: 'Open a lamp, choose the finish, shade, cord and bulb, and add it to the cart. The cart stays on this device. Checkout asks for a delivery address and a payment method. It is a demo: no order is placed and no money is taken.',
    action: { label: 'Open your cart', href: '/cart/' },
    next: ['cod', 'delivery-time'],
  },
  {
    id: 'not-sold', label: 'What we do not sell',
    ask: ['do you sell ceiling fans', 'do you have tube lights', 'do you sell chandeliers', 'led strip lights', 'do you sell switches and wires', 'do you sell furniture', 'diyas and candles', 'outdoor garden lights', 'do you make custom lamps', 'bulk order for a hotel'],
    keywords: ['fan', 'fans', 'tubelight', 'tube', 'chandelier', 'strip', 'furniture', 'diya', 'candle', 'garden', 'custom', 'bulk', 'wholesale', 'hotel'],
    answer: 'No. Peeli Batti sells only its own twelve lamps: table lamps, floor lamps, wall lights and pendants, plus the bulbs offered with them. There are no fans, tube lights, chandeliers, LED strips, garden lights or custom and bulk orders on this site.',
    action: { label: 'See the twelve lamps', href: '/shop/' },
  },
  {
    id: 'track', label: 'Track an order',
    ask: ['where is my order', 'track my order', 'order status', 'tracking number'],
    keywords: ['track', 'tracking', 'status'],
    answer: 'Orders on this website are demos, so there is nothing to track: nothing was sent and nothing was charged. On a real shop you would get a courier tracking link by SMS when the lamp leaves the workshop.',
  },
]

export const assistantOptions: AssistantOptions = {
  business: 'Peeli Batti',
  greeting: 'Namaste. I am the Peeli Batti website assistant: automated, not a person. I answer from what is written on this site: the twelve lamps, sizes and bulbs, delivery, returns and care. What would you like to know?',
  unknown: 'I do not have that on this site, so I would rather not guess. I can tell you about any of the twelve lamps, bulbs (B22 or E27), delivery times, returns and care. For anything else, the help page has everything the shop has written down.',
  starters: ['type-table', 'bulb-type', 'delivery-time', 'returns'],
  fallbackAction: { label: 'Open the help page', href: '/help/' },
  synonyms: {
    lamp: ['light', 'lights', 'lamps', 'lighting'],
    pendant: ['hanging', 'ceiling', 'jhoomar'],
    return: ['wapas', 'send back'],
    clean: ['cleaning', 'maintain', 'maintenance', 'care'],
    size: ['height', 'width', 'big', 'dimension', 'dimensions', 'tall', 'small'],
    bulb: ['led', 'bulbs'],
  },
}
