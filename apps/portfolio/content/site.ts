export const person = {
  name: 'Ira Dhanoa',
  role: 'Documentary and portrait photographer',
  place: 'Landour, Mussoorie',
  address: 'Landour, Mussoorie, Uttarakhand 248179',
  phone: '+91 135 555 0109',
  reach: 'Works across North India',
}

export const commissions = [
  {
    id: 'wedding',
    name: 'Weddings, documented',
    what: 'Two days from the first morning ritual to the send-off. One photographer, no posed line-ups unless the family asks.',
    price: 180000,
    unit: 'for two days',
    extra: 'Each further day ₹70,000',
  },
  {
    id: 'portrait',
    name: 'Portrait sitting',
    what: 'Two hours at your home or place of work, in the light that is already there. Fifteen finished pictures.',
    price: 18000,
    unit: 'a sitting',
    extra: 'Landour and Dehradun; elsewhere plus travel',
  },
  {
    id: 'assignment',
    name: 'Editorial and NGO assignments',
    what: 'Day-rate work for magazines, publishers and field organisations, with captions written on the day.',
    price: 45000,
    unit: 'a day',
    extra: 'Half day ₹28,000',
  },
  {
    id: 'workshop',
    name: 'Workshop records',
    what: 'A two-day visit to a craft workshop: the people, the process and the finished pieces, with a short written note.',
    price: 60000,
    unit: 'a visit',
    extra: 'Usage for the workshop’s own catalogue included',
  },
] as const

export const kinds = ['A wedding', 'A portrait sitting', 'An editorial or NGO assignment', 'A workshop record', 'Something else'] as const

/** What /enquire/?kind=… chooses in the form, in the order of `commissions`. */
export const kindOf = (id: string | null) => kinds[commissions.findIndex((c) => c.id === id)]
