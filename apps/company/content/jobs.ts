export const functions = ['Operations', 'Fleet and transport', 'Warehousing', 'Cold chain', 'Last mile', 'Sales', 'Technology', 'Finance'] as const
export type Fn = (typeof functions)[number]

export const bands = ['Up to 2 years', '2–5 years', '5–8 years', '8 years or more'] as const
export type Band = (typeof bands)[number]

export interface Job {
  slug: string
  title: string
  fn: Fn
  city: string
  band: Band
  shift: string
  ctc: string
  posted: string
  summary: string
  does: string[]
  needs: string[]
}

export const jobs: Job[] = [
  {
    slug: 'hub-operations-manager-faridabad',
    title: 'Hub Operations Manager',
    fn: 'Operations',
    city: 'Faridabad',
    band: '8 years or more',
    shift: 'Full-time, rotating shifts',
    ctc: '₹14–18 lakh a year',
    posted: '18 Dec 2026',
    summary: 'Run the Faridabad cross-dock: every truck in, every truck out, on the clock.',
    does: [
      'Own the nightly plan for inbound unloading, sorting and outbound loading',
      'Lead three shift supervisors and the dock teams across two shifts',
      'Keep mis-routes and short shipments under the monthly target, and explain every exception',
      'Work with line-haul planning so that no truck waits at the gate',
    ],
    needs: [
      'Eight or more years in hub or cross-dock operations, at least three leading a site',
      'Comfortable with a warehouse or transport management system and with Excel',
      'Hindi and working English; you will write the morning report yourself',
    ],
  },
  {
    slug: 'line-haul-planner-faridabad',
    title: 'Line-Haul Planner (night shift)',
    fn: 'Fleet and transport',
    city: 'Faridabad',
    band: '2–5 years',
    shift: 'Full-time, 8:00 pm to 5:00 am',
    ctc: '₹5.5–7.5 lakh a year',
    posted: '15 Dec 2026',
    summary: 'Decide which truck carries what tonight on the NH-19 and NH-44 lanes.',
    does: [
      'Match booked volume to vehicles by 8:30 pm each night',
      'Track every line-haul truck and call ahead when one will be late',
      'Arrange a market vehicle when a scheduled truck is down',
      'Close the night with a departure and arrival report',
    ],
    needs: [
      'Two to five years in transport planning or a control tower',
      'Knowledge of North Indian highways, toll points and entry restrictions',
      'Steady on the phone with drivers at 3:00 am',
    ],
  },
  {
    slug: 'fleet-maintenance-supervisor-kanpur',
    title: 'Fleet Maintenance Supervisor',
    fn: 'Fleet and transport',
    city: 'Kanpur',
    band: '5–8 years',
    shift: 'Full-time, day shift',
    ctc: '₹6–8 lakh a year',
    posted: '11 Dec 2026',
    summary: 'Keep the Kanpur line-haul vehicles roadworthy and their papers current.',
    does: [
      'Plan preventive maintenance so that trucks are serviced between trips, not during them',
      'Inspect tyres, brakes and reefer units and sign off each vehicle before departure',
      'Manage spares, workshop vendors and breakdown recovery on the Kanpur lanes',
      'Track fitness, permit, insurance and pollution certificates for each vehicle',
    ],
    needs: [
      'Diploma or ITI in automobile or mechanical trades',
      'Five or more years maintaining medium and heavy commercial vehicles',
      'Able to read a telematics report and act on it',
    ],
  },
  {
    slug: 'warehouse-shift-lead-ludhiana',
    title: 'Warehouse Shift Lead',
    fn: 'Warehousing',
    city: 'Ludhiana',
    band: '2–5 years',
    shift: 'Full-time, rotating shifts',
    ctc: '₹4.2–5.5 lakh a year',
    posted: '20 Dec 2026',
    summary: 'Lead one shift of receiving, put-away and picking at the Ludhiana warehouse.',
    does: [
      'Allocate the shift’s work and check that every inward is put away the same day',
      'Release pick lists so that orders are staged before the evening line haul',
      'Run a cycle count on a part of the stock every day',
      'Train new pickers and forklift operators on safe handling',
    ],
    needs: [
      'Two to five years on a warehouse floor, with handheld scanners',
      'Forklift or reach-truck licence is an advantage',
      'Punjabi or Hindi, and basic written English',
    ],
  },
  {
    slug: 'inventory-controller-ghaziabad',
    title: 'Inventory Controller',
    fn: 'Warehousing',
    city: 'Ghaziabad',
    band: '2–5 years',
    shift: 'Full-time, day shift',
    ctc: '₹4.5–6 lakh a year',
    posted: '9 Dec 2026',
    summary: 'Make the stock in the system and the stock on the rack the same number.',
    does: [
      'Reconcile inward, outward and returns every day in the warehouse system',
      'Investigate every variance and report it to the customer with a cause',
      'Prepare the daily closing stock report for each customer',
      'Support monthly stock audits',
    ],
    needs: [
      'Two to five years in inventory control for a third-party warehouse',
      'Strong Excel: lookups, pivot tables and clean data',
      'A habit of counting twice',
    ],
  },
  {
    slug: 'cold-chain-quality-executive-agra',
    title: 'Cold Chain Quality Executive',
    fn: 'Cold chain',
    city: 'Agra',
    band: 'Up to 2 years',
    shift: 'Full-time, rotating shifts',
    ctc: '₹3.2–4.2 lakh a year',
    posted: '21 Dec 2026',
    summary: 'Check that nothing leaves or enters the Agra cold rooms out of temperature.',
    does: [
      'Read and file the data-logger record for every reefer trip',
      'Check pre-cooling before loading, and stop a load that is not at temperature',
      'Calibrate room sensors and loggers on schedule',
      'Maintain cleaning and pest-control records for audits',
    ],
    needs: [
      'Graduate in food technology, pharmacy, microbiology or a related science',
      'Freshers are welcome; we train on the equipment',
      'Careful record keeping',
    ],
  },
  {
    slug: 'reefer-fleet-coordinator-lucknow',
    title: 'Reefer Fleet Coordinator',
    fn: 'Cold chain',
    city: 'Lucknow',
    band: '2–5 years',
    shift: 'Full-time, day shift with on-call nights',
    ctc: '₹5–6.5 lakh a year',
    posted: '5 Dec 2026',
    summary: 'Plan and follow every chilled and frozen trip out of Lucknow.',
    does: [
      'Plan reefer trips against pharma and dairy delivery windows',
      'Watch live temperature and location, and act before an excursion, not after',
      'Coordinate diesel, drivers and reefer-unit servicing',
      'Send the trip temperature report with each proof of delivery',
    ],
    needs: [
      'Two to five years in transport coordination, ideally temperature-controlled',
      'Understands what +2 °C to +8 °C means for the product, not only for the truck',
      'Available on the phone for night escalations by rota',
    ],
  },
  {
    slug: 'last-mile-station-manager-jaipur',
    title: 'Last-Mile Station Manager',
    fn: 'Last mile',
    city: 'Jaipur',
    band: '5–8 years',
    shift: 'Full-time, six-day week',
    ctc: '₹7–9 lakh a year',
    posted: '16 Dec 2026',
    summary: 'Run city delivery for Jaipur from one station: riders, routes, cash and returns.',
    does: [
      'Plan daily routes for vans and electric three-wheelers',
      'Hire, train and schedule delivery associates',
      'Reconcile cash and UPI collections every evening',
      'Bring down failed first attempts with better calling and slotting',
    ],
    needs: [
      'Five or more years in last-mile or courier operations, two leading a station',
      'Knows Jaipur by locality, including walled-city access timings',
      'Honest with numbers when the day has gone badly',
    ],
  },
  {
    slug: 'delivery-team-leader-chandigarh',
    title: 'Delivery Team Leader',
    fn: 'Last mile',
    city: 'Chandigarh',
    band: 'Up to 2 years',
    shift: 'Full-time, six-day week',
    ctc: '₹2.8–3.6 lakh a year',
    posted: '19 Dec 2026',
    summary: 'Lead a team of twelve delivery associates covering the Tricity.',
    does: [
      'Hand out the morning load and check that every shipment is scanned out',
      'Ride along on new routes and with new associates',
      'Call customers for failed attempts and re-slot the delivery',
      'Hand over cash and undelivered shipments at close',
    ],
    needs: [
      'One to two years in delivery, courier or field sales',
      'Two-wheeler licence and a smartphone',
      'Punjabi and Hindi',
    ],
  },
  {
    slug: 'key-account-manager-fmcg-faridabad',
    title: 'Key Account Manager, FMCG',
    fn: 'Sales',
    city: 'Faridabad',
    band: '5–8 years',
    shift: 'Full-time, travel across Delhi NCR',
    ctc: '₹10–13 lakh a year, plus incentive',
    posted: '12 Dec 2026',
    summary: 'Look after consumer-goods shippers who use more than one Uttarpath service.',
    does: [
      'Hold the monthly review with each account, with service numbers on the table',
      'Find the next lane or warehouse the customer should move to us, and price it',
      'Sort out claims and billing disputes before they become escalations',
      'Bring operations in early when a customer is planning a launch or a season',
    ],
    needs: [
      'Five or more years selling or managing logistics accounts',
      'Can read a freight rate card and a profit-and-loss statement',
      'Based in or willing to move to Faridabad',
    ],
  },
  {
    slug: 'branch-sales-executive-kanpur',
    title: 'Branch Sales Executive',
    fn: 'Sales',
    city: 'Kanpur',
    band: '2–5 years',
    shift: 'Full-time, field role',
    ctc: '₹4–5.5 lakh a year, plus incentive',
    posted: '3 Dec 2026',
    summary: 'Win part-load business from Kanpur’s leather, textile and packaging units.',
    does: [
      'Visit shippers in Panki, Dada Nagar and Jajmau through the week',
      'Quote lanes from the rate card and close within the approved discount',
      'Hand new customers over to the depot with a clear first-pickup plan',
      'Collect outstanding payments for your accounts',
    ],
    needs: [
      'Two to five years in transport, courier or industrial sales in Kanpur',
      'Own two-wheeler',
      'Hindi, and enough English for a written quotation',
    ],
  },
  {
    slug: 'backend-engineer-tracking-faridabad',
    title: 'Backend Engineer, Tracking',
    fn: 'Technology',
    city: 'Faridabad',
    band: '2–5 years',
    shift: 'Full-time, hybrid (three days at the head office)',
    ctc: '₹16–24 lakh a year',
    posted: '14 Dec 2026',
    summary: 'Build the services that turn scans and GPS pings into a tracking page people trust.',
    does: [
      'Design and run the event pipeline for scans, vehicle location and delivery proof',
      'Own the customer-facing tracking and booking APIs',
      'Improve arrival-time estimates using our own lane history',
      'Share on-call for the systems you build',
    ],
    needs: [
      'Two to five years building backend services in Go, Java, Python or Node.js',
      'Solid with PostgreSQL and a message queue',
      'Curious enough to spend a night at the hub seeing how a scan really happens',
    ],
  },
  {
    slug: 'management-trainee-operations-varanasi',
    title: 'Management Trainee, Operations',
    fn: 'Operations',
    city: 'Varanasi',
    band: 'Up to 2 years',
    shift: 'Full-time, rotating shifts',
    ctc: '₹3.6–4.2 lakh a year',
    posted: '22 Dec 2026',
    summary: 'A twelve-month programme across hub, warehouse and city delivery in Varanasi.',
    does: [
      'Spend four months each in the hub, the warehouse and last-mile delivery',
      'Run one improvement project in each rotation and present the result',
      'Cover for a shift supervisor from the sixth month',
      'Move to a supervisor role at the end of the programme',
    ],
    needs: [
      'Graduate or MBA from 2025 or 2026, any discipline',
      'Willing to work nights and stand on a dock',
      'Hindi, and clear written English',
    ],
  },
  {
    slug: 'accounts-executive-freight-billing-faridabad',
    title: 'Accounts Executive, Freight Billing',
    fn: 'Finance',
    city: 'Faridabad',
    band: 'Up to 2 years',
    shift: 'Full-time, day shift',
    ctc: '₹3–4 lakh a year',
    posted: '8 Dec 2026',
    summary: 'Turn delivered consignments into correct invoices, on time.',
    does: [
      'Raise freight invoices against proof of delivery and the contract rate',
      'Match customer deductions and follow up on short payments',
      'Prepare data for the monthly GST returns with the accounts team',
      'Answer customers’ billing questions within one working day',
    ],
    needs: [
      'B.Com or equivalent; up to two years in accounts receivable',
      'Working knowledge of GST invoicing and Tally or a similar package',
      'Accuracy first, speed second',
    ],
  },
]

export const jobCities = Array.from(new Set(jobs.map((j) => j.city))).sort()
export const jobFunctions = functions.filter((f) => jobs.some((j) => j.fn === f))
