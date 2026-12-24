export interface Plan {
  id: string
  name: string
  who: string
  monthly: number
  yearly: number
  maxRiders: number | null
  points: string[]
}
// Invented, plausible prices: rupees per rider per month. "yearly" is the monthly rate when billed for a year.
export const PLANS: Plan[] = [
  { id: 'akela', name: 'Akela', who: 'One rider, one round a day', monthly: 0, yearly: 0, maxRiders: 1, points: ['1 rider', '25 stops a round', 'Lists on WhatsApp', 'Add stops by typing or pasting'] },
  { id: 'dukaan', name: 'Dukaan', who: 'A shop with its own delivery boys', monthly: 249, yearly: 199, maxRiders: 5, points: ['Up to 5 riders', '80 stops a round', 'Import from a sheet', 'Standing orders that repeat', 'Add a stop while the rider is out'] },
  { id: 'distributor', name: 'Distributor', who: 'Several rounds a day, tempos and two-wheelers', monthly: 449, yearly: 359, maxRiders: null, points: ['Any number of riders', '200 stops a round', 'Morning and evening rounds', 'Pinned, urgent and timed stops', 'Twelve months of past rounds as a sheet'] },
]

export const FEATURES: [string, string, string, string][] = [
  ['Riders', '1', 'Up to 5', 'No limit'],
  ['Stops in one round', '25', '80', '200'],
  ['Rounds a day', '1', '1', '4'],
  ['Regular customers saved', '50', '500', '5,000'],
  ['Lists on WhatsApp', 'Yes', 'Yes', 'Yes'],
  ['Import from a sheet (CSV)', 'No', 'Yes', 'Yes'],
  ['Standing orders', 'No', 'Yes', 'Yes'],
  ['Add a stop mid-round', 'No', 'Yes', 'Yes'],
  ['Pinned and urgent stops', 'No', 'No', 'Yes'],
  ['Time asked for by the customer', 'No', 'No', 'Yes'],
  ['Past rounds kept', '7 days', '3 months', '12 months'],
  ['Help', 'Docs', 'On WhatsApp', 'WhatsApp and phone'],
]

export const FAQ: [string, string][] = [
  ['Is the free plan really free?', 'Yes. One rider and 25 stops a round, for as long as you like, with no card or UPI mandate asked. It exists because a shop with one delivery boy is exactly who should try this first.'],
  ['What counts as a rider?', 'Anyone who gets a list on a given day. You are billed for the largest number of riders you used in one round that month, not for every name you have saved.'],
  ['Does the rider need an app or a smartphone?', 'No app. The list is an ordinary WhatsApp message, so any phone with WhatsApp works. For a rider without WhatsApp you can print the list or read it out.'],
  ['Does it follow real roads?', 'Yes, distances are measured along roads, not as the crow flies. It does not know about traffic, one-way timings or a road dug up this week; you can pin a stop to work around those.'],
  ['Will it always find the shortest round?', 'Not always, and nobody honest can promise that. It finds a very good round in under a second. On a dozen stops that is usually the best possible; on eighty it can be slightly off.'],
  ['Can I stop paying?', 'Any time. A monthly plan ends when the month does. A yearly plan is refunded for the full months you have not used. Your account drops to the free plan and keeps its data.'],
  ['Can I buy it from this page?', 'No. This website is a concept and Pheri is a fictional company, so nothing here can be bought and the sign-up form is a demo.'],
]
