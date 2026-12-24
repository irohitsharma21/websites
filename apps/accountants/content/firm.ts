export const firm = {
  name: 'Kathuria Bisht & Co.',
  style: 'Chartered Accountants',
  locality: 'Sector 34, Chandigarh',
  address: 'Sector 34, Chandigarh 160022',
  phone: '+91 172 555 0117',
  hours: [
    ['Monday to Friday', '10:00 am – 6:30 pm'],
    ['Saturday', '10:00 am – 2:00 pm'],
    ['Sunday', 'Closed'],
  ] as [string, string][],
  partners: [
    { name: 'Meenakshi Kathuria', work: 'Income tax, audit and assessments' },
    { name: 'Devendra Bisht', work: 'GST, payroll and company law' },
  ],
}

export interface Service {
  id: string
  name: string
  what: string
  get: string
  give: string
  from: number
  to: number
  basis: string
}

export const services: Service[] = [
  {
    id: 'gst',
    name: 'GST returns',
    what: 'Registration, monthly or quarterly returns, and the annual return.',
    get: 'GSTR-1 and 3B filed on time, input credit matched with what your suppliers filed, and one line from us each month: this much to pay, by this date.',
    give: 'Sales and purchase bills by the 5th, and the month’s bank statement.',
    from: 2500,
    to: 6000,
    basis: 'a month',
  },
  {
    id: 'itr',
    name: 'Income tax returns',
    what: 'For salaried people, pensioners, landlords, investors and NRIs.',
    get: 'Your return prepared from your papers, old and new regime compared in rupees, and the refund followed up until it reaches your bank.',
    give: 'Salary certificate, bank and broker statements, rent and home-loan papers.',
    from: 1500,
    to: 7500,
    basis: 'a return',
  },
  {
    id: 'books',
    name: 'Bookkeeping',
    what: 'Your accounts written up every month, in Tally or Zoho Books.',
    get: 'Bank reconciled, who owes you and whom you owe listed, and a one-page profit summary by the 25th.',
    give: 'Bills, bank statements and cash vouchers. A shared folder or clear phone photos will do.',
    from: 5000,
    to: 18000,
    basis: 'a month',
  },
  {
    id: 'audit',
    name: 'Audit',
    what: 'Statutory audit of companies and tax audit of businesses.',
    get: 'Signed audit report, and a plain list of what we found and what to put right before next year.',
    give: 'Closed books, stock statement, and bank and loan confirmations.',
    from: 35000,
    to: 250000,
    basis: 'a year',
  },
  {
    id: 'roc',
    name: 'Company and LLP filings',
    what: 'Everything the Registrar of Companies expects in a year.',
    get: 'Accounts and annual return filed, board and AGM minutes drafted, changes in directors and shares recorded.',
    give: 'Signed accounts, and word of any change in directors, address or shareholding when it happens.',
    from: 18000,
    to: 60000,
    basis: 'a year',
  },
  {
    id: 'payroll',
    name: 'TDS and payroll',
    what: 'Salaries, and every deduction that goes with them.',
    get: 'Monthly salary sheet; TDS, PF and ESI worked out and deposited; quarterly statements filed; certificates issued to staff.',
    give: 'Attendance, new joiners and leavers by the 28th.',
    from: 2000,
    to: 8000,
    basis: 'a month',
  },
  {
    id: 'notices',
    name: 'Notices and assessments',
    what: 'When a letter arrives from the tax office.',
    get: 'We read it, tell you in plain words what it asks, draft the reply and appear for you.',
    give: 'The notice, the same day you receive it.',
    from: 5000,
    to: 40000,
    basis: 'a matter',
  },
]

export const month: { day: number; text: string; ours: boolean }[] = [
  { day: 5, text: 'You send last month’s bills and bank statement', ours: false },
  { day: 7, text: 'TDS deposited', ours: true },
  { day: 11, text: 'GSTR-1 filed', ours: true },
  { day: 15, text: 'PF and ESI paid', ours: true },
  { day: 20, text: 'GSTR-3B filed, GST paid', ours: true },
  { day: 25, text: 'Books closed; one-page summary sent to you', ours: true },
]

export const promises: string[] = [
  'A written fee note before any work starts. No bill you did not expect.',
  'A partner reads every return before it is filed.',
  'A reminder a week before each due date, with the amount.',
  'Plain words. If we write “ITC mismatch”, we also write what it means for you.',
]

export const needs: string[] = ['GST returns', 'Income tax return', 'Bookkeeping', 'Audit', 'Company or LLP filings', 'TDS and payroll', 'A notice I have received', 'Something else']
