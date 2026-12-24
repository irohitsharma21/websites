// Shop policies and practical information. The help page and the assistant both read this file.
export const shop = {
  name: 'Peeli Batti',
  city: 'Moradabad',
  address: 'Delhi Road, Moradabad, Uttar Pradesh 244001',
  phone: '+91 591 555 0110',
  hours: 'Monday to Saturday, 10 am to 6 pm',
  freeShippingFrom: 2999,
  shipping: 149,
  codFee: 49,
  codLimit: 15000,
  returnDays: 10,
  returnPickup: 199,
  warrantyMonths: 12,
}

export const ZONES = [
  { digits: '12', name: 'Delhi NCR, Haryana, Punjab, UP, Uttarakhand, Himachal, J&K', days: '2–4 days' },
  { digits: '34', name: 'Rajasthan, Gujarat, Maharashtra, MP, Chhattisgarh, Goa', days: '4–6 days' },
  { digits: '56', name: 'Telangana, Andhra, Karnataka, Tamil Nadu, Kerala', days: '5–7 days' },
  { digits: '78', name: 'West Bengal, Odisha, Bihar, Jharkhand and the North-East', days: '5–8 days' },
]
export function zoneFor(pin: string) {
  const d = pin.trim()[0]
  return ZONES.find((z) => z.digits.includes(d)) ?? null
}

export const delivery = [
  'Every lamp is packed at our workshop on Delhi Road, Moradabad. Lamps in stock leave within 2 working days; made-to-order finishes take 12 days and say so on the lamp’s page.',
  'Delivery is free on orders of ₹2,999 or more. Below that we charge a flat ₹149 anywhere in India.',
  'We send by surface courier with tracking. From dispatch: 2–4 days in North India, 4–6 days in the West and Centre, 5–7 days in the South, 5–8 days in the East and North-East.',
  'Glass globes travel double-boxed with the globe packed separately. If anything arrives broken, send us a photo within 48 hours and we replace the part, or the whole lamp, at our cost.',
  'Cash on delivery is available on orders up to ₹15,000, for a ₹49 handling charge.',
]
export const returns = [
  'You have 10 days from delivery to send a lamp back, unused and in its original box.',
  'We arrange the pickup. ₹199 is deducted from the refund for the return courier, unless the lamp was damaged or not what you ordered.',
  'Refunds go back to the original payment method within 5–7 working days of the lamp reaching us. Cash-on-delivery orders are refunded to a bank account.',
  'Bulbs, and lamps made to order in a special finish or cord length, cannot be returned unless faulty.',
  'The holder, wiring and switch carry a 12-month warranty. Bring or send the lamp to the workshop and we repair it free.',
]
export const bulbs = [
  { q: 'B22 or E27?', a: 'B22 is the bayonet cap used in most Indian homes: two side pins, push and twist. E27 is the screw cap. Most of our lamps take B22; the closed opal globes (Moti, Taak, Chaand, Teen Moti) take E27 because the bulb sits deeper. The holder type is printed on every lamp’s page and on the box.' },
  { q: 'Which bulb gives the “peeli batti” light?', a: 'Ask for a warm white LED marked 2700K. For a softer, more golden light at a bedside, a 2200K filament LED of 4 W is lovely. Avoid 6500K “cool daylight” bulbs in these lamps: brass and cane look grey under them.' },
  { q: 'How bright?', a: 'A 7 W LED (about 600 lumens) suits a table lamp. Floor lamps can take 9–12 W. Never go above the maximum wattage on the lamp’s page; closed globes are LED only, 9 W at most.' },
  { q: 'Changing a bulb', a: 'Switch off at the wall and let the bulb cool. For B22, push in gently and turn anticlockwise. For globes, unscrew the glass by its brass collar, not by the globe.' },
  { q: 'Wall lights and pendants', a: 'These are hard-wired and must be fitted by an electrician. Wall lights cover a standard 3-inch round junction box. Pendants come with a ceiling cup and hook, and the cord is cut to length while fitting.' },
]
export const care = [
  { q: 'Brass', a: 'Antique brass is unlacquered and will deepen in colour. To brighten it, rub with brass polish or lemon and salt, rinse and dry fully. Polished brass is lacquered: a dry cloth only, never polish.' },
  { q: 'Cane', a: 'Dust with a soft, dry paintbrush. Keep cane out of rain and away from coolers; if it gets wet, dry it in shade.' },
  { q: 'Glass', a: 'Wipe with a damp cloth when the lamp is cold. A little vinegar in the water takes off fingerprints.' },
  { q: 'Fabric shades', a: 'A lint roller or a soft clothes brush. Do not wash; the shade is stitched to a wire frame that can rust.' },
]
