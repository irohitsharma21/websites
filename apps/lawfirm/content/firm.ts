// Plain facts about the (fictional) firm. Name, address and phone come from docs/brands.json.
export const firm = {
  name: 'Raizada Kidwai & Bhalla',
  style: 'Advocates & Solicitors',
  short: 'RKB',
  locality: 'Nizamuddin East',
  city: 'New Delhi',
  pin: '110013',
  phone: '+91 11 5550 0103',
  /** First consultation: fixed fee and length. */
  consultFee: 2500,
  consultMinutes: 45,
  /** Fee figures on this site are stated as at this month. */
  feesAsAt: 'December 2026',
} as const

export const hours = [
  { days: 'Monday to Friday', time: '10 am to 7 pm' },
  { days: 'Saturday', time: '10 am to 2 pm' },
  { days: 'Sunday and court holidays', time: 'Closed' },
] as const

/** Meeting windows offered by the consultation form. Mornings on weekdays are for court. */
export const windows = [
  { id: 'wk-late', label: '4 pm to 5.30 pm', on: 'weekday' },
  { id: 'wk-eve', label: '5.30 pm to 7 pm', on: 'weekday' },
  { id: 'sat-am', label: '10 am to 12 noon', on: 'saturday' },
  { id: 'sat-noon', label: '12 noon to 2 pm', on: 'saturday' },
] as const

export const modes = [
  { id: 'chambers', label: 'In person', detail: 'at chambers, Nizamuddin East' },
  { id: 'phone', label: 'By phone', detail: 'we call the number you give' },
  { id: 'video', label: 'By video', detail: 'a link is sent by email' },
] as const
