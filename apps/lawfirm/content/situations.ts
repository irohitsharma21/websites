// The practice finder's notes: one per situation, written the way a managing clerk would explain it
// across the desk. General information as at December 2026, not legal advice (every note says so).
// `w` and `need` drive the in-browser matcher in lib/match.ts: concept id -> weight.
import type { Limit, PracticeSlug } from './practices'

export interface Situation {
  id: string
  practice: PracticeSlug
  /** The matter in the client's own words. */
  said: string
  /** How the firm reads it: two or three sentences. */
  reading: string
  steps: string[]
  limits: Limit[]
  /** Shown under (or instead of) the table of limits. */
  limitText?: string
  bring: string[]
  /** Where it is usually heard, as a phrase. */
  forum: string
  need: string[]
  w: Record<string, number>
}

export const situations: Situation[] = [
  // ───────────────────────── Property & tenancy
  {
    id: 'tenant-not-paying',
    practice: 'property-tenancy',
    said: 'My tenant has stopped paying rent.',
    reading:
      'This is usually two matters at once: recovering the arrears, and deciding whether you want the tenant to stay. Which court hears it depends on the monthly rent.',
    steps: [
      'Write down the rent, the months unpaid, and how rent was normally paid. Do not cut water or electricity and do not change the locks: self-help is unlawful and hands the tenant a case against you.',
      'Send a written demand through an advocate. Where the Delhi Rent Control Act applies (rent of ₹3,500 a month or less), the tenant has two months from that notice to pay before eviction can be sought for non-payment.',
      'If the rent is more than ₹3,500, end the tenancy by a 15-day notice and file a civil suit for possession, arrears, and charges for use of the premises until they are vacated.',
      'Ask the court to order the tenant to deposit the rent every month while the case runs.',
    ],
    limits: [
      { what: 'Time to pay after a demand notice, under the Rent Control Act', limit: '2 months' },
      { what: 'Notice ending a monthly tenancy', limit: '15 days' },
      { what: 'Suit for arrears of rent', limit: '3 years', note: 'counted separately for each month’s rent' },
    ],
    bring: [
      'The rent agreement, or the terms if it was oral.',
      'Rent receipts, or bank statements showing rent received and when it stopped.',
      'Proof that you own the premises: sale deed, or property-tax and electricity bills.',
      'Messages or letters about the unpaid rent.',
      'The tenant’s full name, and the police verification form if one was done.',
    ],
    forum: 'the Rent Controller, or the civil court of the district',
    need: ['tenant', 'rent+notpay'],
    w: { tenant: 4, rent: 3, notpay: 4, mylandlord: -7 },
  },
  {
    id: 'tenant-wont-vacate',
    practice: 'property-tenancy',
    said: 'The lease is over and my tenant will not vacate.',
    reading:
      'Once the term has ended, or a monthly tenancy has been ended by notice, a tenant paying more than ₹3,500 a month has no right to stay. Possession must still come through the court. It cannot be taken by force.',
    steps: [
      'Check the agreement: its end date, the notice clause, and whether it was registered.',
      'Send a notice ending the tenancy and asking for possession by a date. After that date, accept money only as charges for use of the premises, and say so in writing.',
      'File a suit for possession, and for damages at the market rent from the day the tenancy ended. Where the tenancy and its ending are admitted, the court can order possession early, without a full trial.',
      'If the rent is ₹3,500 or less, eviction is possible only on the grounds in the Rent Control Act, such as needing the premises for your own use.',
    ],
    limits: [
      { what: 'Notice ending a monthly tenancy', limit: '15 days' },
      { what: 'Claim for damages for overstaying', limit: '3 years', note: 'so only the last three years can be recovered' },
      { what: 'Suit for possession', limit: '12 years', note: 'from the end of the tenancy' },
    ],
    bring: [
      'The lease or rent agreement, and any renewal.',
      'Any notice already sent, with the postal receipt.',
      'A statement of rent received.',
      'Title papers of the premises.',
      'Messages in which the tenant accepts that the term is over, or asks for time.',
    ],
    forum: 'the civil court of the district; the Rent Controller where the rent is ₹3,500 or less',
    need: ['vacate', 'tenant+lease'],
    w: { tenant: 4, vacate: 5, lease: 2, mylandlord: -8, landlord: -2 },
  },
  {
    id: 'notice-to-vacate',
    practice: 'property-tenancy',
    said: 'My landlord has asked me to vacate.',
    reading:
      'A landlord cannot remove a tenant except through an order of a court. How strong your position is depends on the rent, the agreement, and the reason given.',
    steps: [
      'Do not ignore the notice and do not stop paying rent. Pay by bank transfer so that there is a record. If the landlord refuses rent, it can be sent by money order or deposited with the Rent Controller.',
      'Have the notice answered in writing within the time it gives.',
      'If a summons arrives in an eviction case for the landlord’s own need, you must apply for leave to defend within 15 days. This limit is strict.',
      'If you are locked out, or water or power is cut, that is unlawful. A police complaint and an urgent injunction are both open to you.',
    ],
    limits: [
      { what: 'Leave to defend an eviction for the landlord’s own need', limit: '15 days', note: 'from service of summons; the court cannot extend it' },
      { what: 'Written statement in a civil suit for possession', limit: '30 days', note: 'from service of summons' },
    ],
    bring: [
      'The rent agreement and all rent receipts or bank entries.',
      'The notice, with its envelope.',
      'Proof of how long you have lived or traded there: old bills, registrations, letters.',
      'Messages between you and the landlord.',
    ],
    forum: 'the Rent Controller, or the civil court of the district',
    need: ['mylandlord', 'landlord+vacate'],
    w: { mylandlord: 5, landlord: 2, vacate: 4, notice: 2, rent: 1 },
  },
  {
    id: 'builder-delay',
    practice: 'property-tenancy',
    said: 'The builder has not given possession of my flat.',
    reading:
      'Where the promised date has passed, a buyer can stay in the project and claim interest for every month of delay, or withdraw and claim a full refund with interest. Whether to go to RERA or to the consumer commission depends on which of these you want, and on where the project stands.',
    steps: [
      'Find the possession date in the builder–buyer agreement and count the delay after any grace period.',
      'Total what you have paid, with dates. Do not stop a home-loan instalment on your own; ask first about demands linked to stages not yet built.',
      'Look up the project on the RERA website of its State: Delhi, Haryana for Gurugram, Uttar Pradesh for Noida and Ghaziabad.',
      'Send a notice choosing refund, or possession with interest, and then file. If the builder has gone into insolvency, the claim must instead be lodged with the resolution professional.',
    ],
    limits: [
      { what: 'Consumer complaint', limit: '2 years', note: 'though delay is treated as continuing until possession is offered' },
      { what: 'Claim in a builder’s insolvency', limit: 'As notified', note: 'the public announcement gives the last date' },
    ],
    bring: [
      'The allotment letter and the builder–buyer agreement.',
      'Every payment receipt, and the bank’s loan statement.',
      'Demand letters and any offer of possession.',
      'Emails and messages about the delay.',
      'The project’s RERA registration number, if you have it.',
    ],
    forum: 'the Real Estate Regulatory Authority of the State, or the consumer commission',
    need: ['builder', 'flat+possession'],
    w: { builder: 5, possession: 3, flat: 2, tenant: -5, mylandlord: -5, family: -4, inherit: -4 },
  },
  {
    id: 'buying-property',
    practice: 'property-tenancy',
    said: 'I am buying a flat and want the papers checked.',
    reading:
      'Before any token money is paid, the seller’s title should be traced back through every earlier sale, and the property checked for loans, disputes and dues. It takes about a week and is the cheapest part of the purchase.',
    steps: [
      'Ask the seller for copies of the complete chain of title deeds, the latest property-tax receipt and electricity bill, and the mutation.',
      'We inspect the Sub-Registrar’s records for the last thirty years and check for mortgages, court cases and acquisition.',
      'For a society or DDA flat, we also check the allotment, the conveyance or freehold conversion, and a no-dues certificate.',
      'Only then sign an agreement to sell that states the price, the dates, and what happens if either side backs out. Pay by bank transfer.',
      'Register the sale deed. An agreement to sell, a power of attorney or a will does not make you the owner.',
    ],
    limits: [
      { what: 'Presenting the signed deed for registration', limit: '4 months', note: 'from the date it was signed' },
      { what: 'Suit to enforce an agreement to sell', limit: '3 years', note: 'from the date fixed for the sale, or from refusal' },
    ],
    bring: [
      'Whatever papers the seller or dealer has given you so far.',
      'The draft agreement to sell or receipt for token money, if any.',
      'The seller’s name and the full address of the property.',
      'Your loan sanction letter, if a bank is financing the purchase.',
    ],
    forum: 'the Sub-Registrar’s office; no court, if the checking is done first',
    need: ['buy'],
    w: { buy: 5, flat: 3, builder: -1, product: -2 },
  },
  {
    id: 'encroachment',
    practice: 'property-tenancy',
    said: 'Someone is building on my land or has occupied it.',
    reading:
      'Speed matters more than anything else here. A court will readily stop construction that has just begun. It is slow to order the demolition of something finished.',
    steps: [
      'Photograph the work today, with the date showing, and note the names of those doing it if you can.',
      'Put your site plan and title papers together so that the boundary can be shown.',
      'Complain in writing to the municipal corporation if the construction is unauthorised, and to the police if there is force or threat.',
      'File a suit for injunction with an application for an immediate stay. It can be heard within days.',
    ],
    limits: [
      { what: 'Summary suit to recover possession you held', limit: '6 months', note: 'from the day you were put out' },
      { what: 'Suit for possession on the strength of title', limit: '12 years' },
    ],
    bring: [
      'Title papers and the sanctioned site plan.',
      'Dated photographs or video of the construction or occupation.',
      'Copies of any complaint made to the police or the corporation.',
      'Names and addresses of the persons responsible, as far as known.',
    ],
    forum: 'the civil court of the district',
    need: ['encroach'],
    w: { encroach: 5, neighbour: 3, flat: 2 },
  },

  // ───────────────────────── Family & succession
  {
    id: 'died-without-will',
    practice: 'family-succession',
    said: 'My father died without a will.',
    reading:
      'His property passes to his legal heirs in shares fixed by the law of his religion. For a Hindu man these are, first, his widow, his children and his mother, in equal shares. Nothing transfers by itself: each kind of asset has its own procedure.',
    steps: [
      'Obtain several certified copies of the death certificate.',
      'List the heirs, with ages and addresses, and the assets: property, bank accounts, deposits, shares, insurance, provident fund, vehicles, and any loans.',
      'Check for nominations. A nominee can usually collect the money, though for most assets the heirs keep their shares.',
      'Apply to the Sub-Divisional Magistrate for a surviving-member certificate, which most Delhi authorities accept for mutation of property.',
      'For balances, shares and deposits without a nominee, apply to the District Judge for a succession certificate.',
      'If the heirs agree on who takes what, record it in a registered family settlement or relinquishment deed.',
    ],
    limits: [{ what: 'Application for a succession certificate', limit: 'No fixed limit', note: 'but accounts stay frozen until it is granted' }],
    bring: [
      'The death certificate.',
      'A list of heirs with ages, addresses and relationship.',
      'Passbooks, deposit receipts, share statements and insurance policies.',
      'Title papers of any house or land.',
      'Identity proof of each heir.',
    ],
    forum: 'the Sub-Divisional Magistrate and the District Judge',
    need: ['nowill', 'died'],
    w: { died: 4, nowill: 5, father: 1, inherit: 2 },
  },
  {
    id: 'make-a-will',
    practice: 'family-succession',
    said: 'I want to make a will.',
    reading:
      'A will needs no stamp paper and no particular form, but it must be signed by you in the presence of two witnesses, who also sign. Most disputes come from wills that were vague, unwitnessed, or made very late.',
    steps: [
      'List what you own and in whose name each asset stands. A will can deal only with your own share.',
      'Decide who gets what, who will be the executor, and who takes if a beneficiary dies before you.',
      'Have it drafted in plain language. Sign every page, and have two adult witnesses sign in your presence. A witness should preferably not be a beneficiary.',
      'Register it at the Sub-Registrar’s office. Registration is optional, but it makes the will far harder to challenge. A doctor’s certificate of fitness helps if you are elderly or unwell.',
      'Tell your executor where the original is kept.',
    ],
    limits: [{ what: 'Changing or cancelling a will', limit: 'At any time', note: 'the last valid will prevails' }],
    bring: [
      'A list of your property, accounts and investments, with copies of the title papers.',
      'Names, ages and addresses of the people you wish to benefit.',
      'The name of the person you want as executor.',
      'Any earlier will.',
      'Identity proof.',
    ],
    forum: 'the Sub-Registrar’s office',
    need: ['makewill', 'will'],
    w: { makewill: 6, will: 3, died: -4, nowill: -6, family: -1 },
  },
  {
    id: 'property-share',
    practice: 'family-succession',
    said: 'My brothers will not give me my share in the family house.',
    reading:
      'If the house was a parent’s and there is no valid will, each child ordinarily has a share, daughters included. A co-owner who is kept out can ask the court to divide the property or, where it cannot be divided, to sell it and divide the price.',
    steps: [
      'Establish how the house was held: in whose name, bought or inherited, and whether there is a will.',
      'Collect the death certificate and a list of all the heirs.',
      'Propose a family settlement in writing. A registered settlement or relinquishment deed is cheaper and quicker than any suit.',
      'If that fails, file a suit for partition, and ask that the others be restrained from selling or building in the meantime.',
    ],
    limits: [
      { what: 'Suit after your share has been openly denied', limit: '12 years' },
      { what: 'Challenge to a sale deed made behind your back', limit: '3 years', note: 'from the day you came to know of it' },
    ],
    bring: [
      'Whatever title papers you have, or the property’s address and the owner’s name.',
      'The death certificate of the parent, and the will if one is claimed.',
      'A family tree showing every heir.',
      'Messages or letters in which your share is admitted or refused.',
    ],
    forum: 'the civil court of the district; the Delhi High Court above ₹2 crore',
    need: ['inherit', 'family+flat'],
    w: { inherit: 4, family: 3, flat: 2, died: 1, partner: -4 },
  },
  {
    id: 'mutual-divorce',
    practice: 'family-succession',
    said: 'My spouse and I have agreed to separate.',
    reading:
      'A divorce by mutual consent is the quickest and least damaging route, provided the terms are settled in full first: money, the home, the children, and the withdrawal of any pending cases.',
    steps: [
      'Confirm that you have lived apart for at least a year. Apart can mean under one roof, but not as husband and wife.',
      'Agree the terms in writing: maintenance or a single payment, custody and visits, jewellery and belongings, any property, and existing complaints.',
      'File a joint petition, the first motion, in the Family Court where you last lived together or where the wife now lives.',
      'After six months, or sooner if the court waives the wait, appear for the second motion. The decree follows.',
    ],
    limits: [
      { what: 'Living apart before the petition', limit: '1 year' },
      { what: 'Wait between the first and second motion', limit: '6 months', note: 'which the court may waive' },
      { what: 'Second motion', limit: '18 months', note: 'at most, from the first' },
    ],
    bring: [
      'The marriage certificate, or the wedding card and photographs.',
      'Proof of the address where you last lived together.',
      'The terms you have agreed, even as rough notes.',
      'Birth certificates of the children.',
      'Identity proof of both spouses.',
    ],
    forum: 'the Family Court',
    need: ['divorce'],
    w: { divorce: 4, mutual: 5, husband: 1, contested: -4, partner: -6 },
  },
  {
    id: 'contested-divorce',
    practice: 'family-succession',
    said: 'I want a divorce and my spouse does not agree.',
    reading:
      'Without consent, a divorce must be earned on a ground the law recognises, such as cruelty, desertion for two years, or adultery. It is decided on evidence and takes time, so the first conversation is about what can be proved and whether a settlement is still possible.',
    steps: [
      'Write a dated account of the marriage and of the incidents you rely on. Keep messages, medical papers and any complaints already made.',
      'If you are unsafe, say so first. A protection order and the right to stay in the shared home can be sought within days.',
      'We send a notice or propose mediation. Many contested cases end as mutual-consent petitions once the terms are worked out.',
      'If not, file the petition in the Family Court, with applications for interim maintenance and for the children where needed.',
    ],
    limits: [
      { what: 'Earliest petition for divorce', limit: '1 year', note: 'after the marriage, save for exceptional hardship' },
      { what: 'Desertion as a ground', limit: '2 years', note: 'of continuous desertion before the petition' },
    ],
    bring: [
      'The marriage certificate, or the wedding card and photographs.',
      'Your dated account of events.',
      'Messages, emails, medical records and earlier complaints.',
      'Details of income and property on both sides.',
      'Birth certificates of the children.',
    ],
    forum: 'the Family Court',
    need: ['divorce', 'contested+husband'],
    w: { divorce: 4, contested: 4, husband: 2, mutual: -5, partner: -6 },
  },
  {
    id: 'no-maintenance',
    practice: 'family-succession',
    said: 'My husband has left and gives nothing for me or the children.',
    reading:
      'A wife and children who cannot maintain themselves can claim monthly maintenance, and the court can order an interim amount while the case is pending. The amount depends on his income and on your reasonable needs.',
    steps: [
      'Write down the household’s monthly expenses, and collect whatever shows his income: salary slips, bank statements, tax returns, business details.',
      'File for maintenance, with an application for interim maintenance from the date of filing.',
      'Both sides must file an affidavit of income, assets and expenses in a set form. Fill yours with care. It carries more weight than argument.',
      'If there has been violence, or you have been put out of the house, ask also for a protection order and the right to live in the shared home.',
    ],
    limits: [
      { what: 'Enforcing unpaid maintenance', limit: '1 year', note: 'from the date each amount fell due' },
      { what: 'Court’s target for deciding interim maintenance', limit: '60 days', note: 'in practice it often takes longer' },
    ],
    bring: [
      'Proof of the marriage.',
      'Birth certificates and school-fee receipts of the children.',
      'Rent, medical and other bills showing your monthly expenses.',
      'Anything that shows his job, business or property.',
      'Earlier complaints or orders, if any.',
    ],
    forum: 'the Family Court or the Magistrate',
    need: ['maintenance'],
    w: { maintenance: 5, husband: 2, child: 1, divorce: 1 },
  },
  {
    id: 'child-custody',
    practice: 'family-succession',
    said: 'We cannot agree on who the children will live with.',
    reading:
      'The court decides custody by one test, the welfare of the child. Neither parent has an automatic right, and an older child’s own wishes are heard. Most cases end in a parenting plan that gives one parent the home and the other regular time.',
    steps: [
      'Keep the child’s routine stable. Do not take the child out of school or out of the city without agreement; courts take a poor view of it.',
      'Record the present arrangement: where the child lives and studies, and who does what.',
      'Propose a parenting plan through mediation: weekdays, weekends, holidays, calls, and decisions about school.',
      'If there is no agreement, file a guardianship petition where the child ordinarily lives, with an application for interim custody or visits.',
    ],
    limits: [],
    limitText:
      'No fixed time limit applies. Delay changes the facts all the same: courts are slow to disturb an arrangement a child has settled into.',
    bring: [
      'The child’s birth certificate.',
      'School records and fee receipts.',
      'Medical records, if health is in question.',
      'Proof of where the child has been living.',
      'Any existing order or written arrangement.',
    ],
    forum: 'the Family Court',
    need: ['custody', 'child+divorce'],
    w: { custody: 5, child: 3, divorce: 1 },
  },

  // ───────────────────────── Cheque bounce & recovery
  {
    id: 'cheque-bounced',
    practice: 'cheque-bounce-recovery',
    said: 'A cheque given to me has bounced.',
    reading:
      'You have a criminal remedy under Section 138 of the Negotiable Instruments Act, and a civil claim for the money. The criminal remedy is quicker to bring, and it depends entirely on three dates.',
    steps: [
      'Collect the cheque and the bank’s return memo. Note the date on the memo: the clock starts there.',
      'Send a written demand notice to the drawer within 30 days, by registered or speed post to the correct address. Keep the receipt and the tracking report.',
      'Wait 15 days from delivery. If the money is not paid, file the complaint before the Magistrate within one month after that.',
      'If the drawer asks for time, the cheque can be presented again while it is still valid. Take advice before you do, because the dates start afresh.',
    ],
    limits: [
      { what: 'Demand notice to the drawer', limit: '30 days', note: 'from the bank’s return memo' },
      { what: 'Time the drawer has to pay', limit: '15 days', note: 'from receiving the notice' },
      { what: 'Complaint to the Magistrate', limit: '1 month', note: 'after those 15 days have run out' },
      { what: 'Civil suit for the money', limit: '3 years', note: 'from when the debt fell due' },
    ],
    bring: [
      'The original cheque and the bank’s return memo.',
      'Proof of why the cheque was given: invoice, loan paper, agreement, messages.',
      'The drawer’s full name and present address.',
      'Your bank statement for the period.',
      'Any notice already sent, with the postal receipt.',
    ],
    forum: 'the Metropolitan Magistrate, where your bank branch is',
    need: ['cheque'],
    w: { cheque: 4, bounce: 4, isent: 1, received: -1, legalnotice: -5, notice: -2, summons: -4 },
  },
  {
    id: 'cheque-notice-received',
    practice: 'cheque-bounce-recovery',
    said: 'I have received a legal notice for a bounced cheque.',
    reading:
      'The notice gives you 15 days from receipt. If the amount is paid in that time, no case can be filed under Section 138. If it is not, a criminal complaint may follow, so the decision to pay or to contest has to be made within those days.',
    steps: [
      'Note the date you received the notice, and keep the envelope.',
      'Decide, with advice, whether the money is owed. If it is, pay within 15 days by a traceable method and take a receipt. That ends the matter under Section 138.',
      'If it is not owed (the cheque was given as security, was misused, or the debt was already paid), send a reasoned reply within the 15 days and keep your proof ready.',
      'If a summons comes, appear on the date. The offence is bailable and can be settled at any stage, but a missed date can bring a warrant.',
    ],
    limits: [
      { what: 'Time to pay after receiving the notice', limit: '15 days' },
      { what: 'Time the other side then has to file a complaint', limit: '1 month' },
    ],
    bring: [
      'The notice, with its envelope.',
      'Your own account of the transaction, with dates.',
      'Bank statements showing what was received and repaid.',
      'Any agreement or message showing what the cheque was given for.',
      'The summons, if one has come.',
    ],
    forum: 'the Metropolitan Magistrate',
    need: ['cheque+notice', 'cheque+legalnotice', 'cheque+summons'],
    w: { cheque: 4, notice: 3, legalnotice: 2, received: 2, summons: 3, bounce: 1, isent: -6 },
  },
  {
    id: 'invoice-unpaid',
    practice: 'cheque-bounce-recovery',
    said: 'A customer is not paying my invoices.',
    reading:
      'A business debt backed by invoices and proof of delivery is among the easier claims to enforce. The route depends on the amount, on whether you are a registered micro or small enterprise, and on whether the buyer is a company.',
    steps: [
      'Send a statement of account and ask for written confirmation of the balance. A written acknowledgement, even by email, gives a fresh three years.',
      'Send a legal notice claiming the principal and interest.',
      'If you hold Udyam registration as a micro or small enterprise, refer the claim to the Facilitation Council, where interest runs at three times the bank rate.',
      'Otherwise file a commercial suit, after the mediation that must come first, or a summary suit on the invoices. Against a company that owes ₹1 crore or more, an insolvency application is also open.',
    ],
    limits: [
      { what: 'Suit on an unpaid invoice', limit: '3 years', note: 'from the date each invoice fell due' },
      { what: 'Payment to a micro or small supplier', limit: '45 days', note: 'is the longest credit the law allows' },
    ],
    bring: [
      'Purchase orders, invoices and delivery challans or e-way bills.',
      'Your ledger of the customer’s account.',
      'Emails or messages in which the customer accepts the balance or asks for time.',
      'Your Udyam registration certificate, if you have one.',
      'The customer’s full legal name and registered address.',
    ],
    forum: 'the Commercial Court, the Facilitation Council, or the NCLT',
    need: ['invoice+notpay', 'invoice+owed'],
    w: { invoice: 4, notpay: 3, owed: 1, tenant: -6, rent: -4, salary: -4, job: -3, fraud: -4, insurance: -5 },
  },
  {
    id: 'loan-not-returned',
    practice: 'cheque-bounce-recovery',
    said: 'I lent money to someone and it has not come back.',
    reading:
      'A personal loan can be recovered through the civil court if you can prove that the money was given and that it was a loan. Bank transfers and messages are usually enough. Cash with nothing in writing is hard.',
    steps: [
      'Gather the proof: the bank transfer, any promissory note or receipt, and messages that mention the loan or a promise to repay.',
      'Ask for repayment in writing (a message will do) and keep the reply. A written acknowledgement of the debt extends the time to sue.',
      'Send a legal notice with a date for repayment.',
      'File a suit for recovery with interest; a summary suit if there is a written promise to pay. If a repayment cheque is given and bounces, Section 138 becomes available as well.',
    ],
    limits: [{ what: 'Suit to recover a loan', limit: '3 years', note: 'from the date it was given, where no date for repayment was fixed' }],
    bring: [
      'Bank statements showing the transfer.',
      'Any promissory note, receipt or agreement.',
      'Messages or emails about the loan.',
      'The borrower’s full name and present address.',
    ],
    forum: 'the civil court of the district',
    need: ['owed'],
    w: { owed: 5, friend: 3, notpay: 1, cheque: -2, fraud: -4, husband: -2 },
  },

  // ───────────────────────── Civil & commercial
  {
    id: 'contract-broken',
    practice: 'civil-commercial-disputes',
    said: 'The other side has broken our contract.',
    reading:
      'You can claim the money due, damages for the loss or, in some cases, an order that the contract be carried out. What the contract says about notice, termination and disputes decides the first step.',
    steps: [
      'Read the contract for three clauses: termination, how disputes are resolved (arbitration or courts, and where), and any cap on liability.',
      'Keep performing your own side unless advised otherwise, and record the breach in writing at once.',
      'Send a notice setting out the breach and what you require, within the time the contract gives.',
      'If there is an arbitration clause, invoke it by notice; urgent protection can be had from the court meanwhile. If not, begin with mediation and then file a commercial suit.',
      'Take reasonable steps to reduce your loss. The law does not compensate for loss that could have been avoided.',
    ],
    limits: [
      { what: 'Suit or arbitration for breach of contract', limit: '3 years', note: 'from the date of the breach' },
      { what: 'Application to set aside an arbitral award', limit: '3 months', note: 'and 30 days more at most' },
    ],
    bring: [
      'The signed contract, with annexures and amendments.',
      'Purchase orders, invoices and proof of delivery or of work done.',
      'All correspondence about the breach, in date order.',
      'A rough calculation of what you have lost.',
    ],
    forum: 'the Commercial Court or an arbitral tribunal',
    need: ['breach'],
    w: { contract: 3, breach: 5, job: -3, builder: -4, husband: -3 },
  },
  {
    id: 'court-summons',
    practice: 'civil-commercial-disputes',
    said: 'I have received a summons from a court.',
    reading:
      'A summons means that a case has been filed and the court requires your answer. The time to answer is short and runs from the day you received it, so the first job is to find out exactly what has been filed, and the next date.',
    steps: [
      'Keep the envelope and write the date of receipt on it. Read the summons for the court, the case number and the next date.',
      'Do not contact the other side to argue, and do not ignore the date. If nobody appears, the court can proceed without you.',
      'We obtain the complete file and check the status of the case.',
      'In a civil suit, file a written statement within 30 days. In a summary suit, enter appearance within 10 days. In a criminal complaint, appear on the date given.',
      'If an order has already been passed in your absence, it can usually be set aside if you act within 30 days of knowing.',
    ],
    limits: [
      { what: 'Written statement in a civil suit', limit: '30 days', note: 'from service of the summons' },
      { what: 'Appearance in a summary suit', limit: '10 days' },
      { what: 'Application to set aside an order passed in your absence', limit: '30 days', note: 'from the order, or from when you learnt of it' },
    ],
    bring: [
      'The summons and every paper that came with it, in the envelope.',
      'Documents about the transaction the case concerns.',
      'Earlier notices and your replies.',
      'Identity proof.',
    ],
    forum: 'the court named in the summons',
    need: ['summons'],
    w: { summons: 6, received: 1, cheque: -2 },
  },
  {
    id: 'legal-notice-received',
    practice: 'civil-commercial-disputes',
    said: 'I have received a legal notice.',
    reading:
      'A legal notice is a formal demand, not a court case. It needs a considered written reply, because what you say, or fail to say, will be read out later if the matter reaches court.',
    steps: [
      'Note the date of receipt and the time the notice gives for a reply.',
      'Do not telephone the sender or reply on your own. Admissions made in anger are hard to withdraw.',
      'Collect the documents that answer each allegation.',
      'Have a reply sent within time. Where the claim is partly right, the reply is also the moment to offer a settlement without admitting liability.',
    ],
    limits: [
      { what: 'Reply to a legal notice', limit: '7 to 15 days', note: 'is what most notices allow; the notice itself says' },
      { what: 'Payment after a cheque-bounce notice', limit: '15 days', note: 'if the notice is under Section 138' },
    ],
    bring: [
      'The notice, with its envelope.',
      'The agreement, bills or other papers it refers to.',
      'Your own short account of what happened.',
      'Earlier correspondence with the sender.',
    ],
    forum: 'no court yet; the reply decides what follows',
    need: ['legalnotice', 'notice+received'],
    w: { legalnotice: 5, notice: 2, received: 2, cheque: -5, mylandlord: -5, vacate: -3, landlord: -2, summons: -4, isent: -4 },
  },

  // ───────────────────────── Consumer complaints
  {
    id: 'insurance-claim-rejected',
    practice: 'consumer-complaints',
    said: 'The insurance company has rejected my claim.',
    reading:
      'An insurer must give reasons for rejecting a claim, and the reasons must come from the policy. Rejections for non-disclosure, or for a technical delay, are often overturned.',
    steps: [
      'Ask for the rejection in writing, with the policy clause relied on, and for a copy of the proposal form you signed.',
      'Write to the insurer’s grievance officer. If there is no satisfactory answer in 30 days, the Insurance Ombudsman can be approached for claims of up to ₹50 lakh, without any fee.',
      'Alternatively, or for a larger claim, file a consumer complaint for the amount, interest and compensation.',
      'For a health claim, obtain the treating doctor’s certificate on the point in dispute, for example that the illness did not exist before the policy.',
    ],
    limits: [
      { what: 'Complaint to the Insurance Ombudsman', limit: '1 year', note: 'from the insurer’s final rejection' },
      { what: 'Consumer complaint', limit: '2 years', note: 'from the rejection' },
    ],
    bring: [
      'The policy, with its schedule and terms.',
      'The claim form and everything submitted with it.',
      'The letter or email of rejection.',
      'Hospital bills and discharge summary, or the surveyor’s report.',
      'Your correspondence with the insurer.',
    ],
    forum: 'the Insurance Ombudsman, or the consumer commission',
    need: ['insurance'],
    w: { insurance: 5, rejected: 3 },
  },
  {
    id: 'defective-product',
    practice: 'consumer-complaints',
    said: 'I bought something defective and the company will not replace it.',
    reading:
      'If a product has a defect, or a service was not what was promised, you are entitled to repair, replacement or refund, and to compensation for the trouble. The seller and the manufacturer can both be made to answer.',
    steps: [
      'Stop using the product if it is unsafe, and keep it. Do not hand it over without a job card or receipt.',
      'Complain in writing to the seller and the manufacturer, and keep the ticket numbers. Record each repair visit.',
      'Register the grievance on the National Consumer Helpline (1915), which resolves many complaints without a case.',
      'Send a legal notice asking for a specific remedy by a date.',
      'File a consumer complaint where you live. For a vehicle or appliance, an independent expert’s report on the defect strengthens the case considerably.',
    ],
    limits: [{ what: 'Consumer complaint', limit: '2 years', note: 'from when the defect appeared or the remedy was refused' }],
    bring: [
      'The invoice and proof of payment.',
      'The warranty card and the product’s brochure or listing.',
      'Job cards and complaint numbers, with dates.',
      'Photographs or video of the defect.',
      'The company’s replies.',
    ],
    forum: 'the District Consumer Commission, where you live',
    need: ['product'],
    w: { product: 4, rejected: 1, builder: -5, insurance: -5, job: -4, fraud: -4, tenant: -5, partner: -3, cheque: -4, husband: -3 },
  },
  {
    id: 'bank-fraud',
    practice: 'consumer-complaints',
    said: 'Money has gone from my account in a fraud.',
    reading:
      'Report first, argue later. If an unauthorised transaction is reported to the bank within three working days, and you did not share your password or OTP, the Reserve Bank’s rules put the loss on the bank.',
    steps: [
      'Call the bank’s helpline at once to block the card or account. Note the complaint number and the time.',
      'Report on the national cyber-crime helpline, 1930. An early report can freeze the money in the account that received it.',
      'File a written complaint with the bank within three working days, and ask for the amount to be credited back while it investigates.',
      'If the bank refuses, or does not answer within 30 days, complain to the Reserve Bank’s ombudsman or file a consumer complaint.',
    ],
    limits: [
      { what: 'Report to the bank, for you to bear no loss', limit: '3 working days', note: 'from the bank’s alert of the transaction' },
      { what: 'Bank’s time to credit the amount back', limit: '10 working days', note: 'from your report' },
      { what: 'Complaint to the Reserve Bank’s ombudsman', limit: '1 year', note: 'from the bank’s reply' },
    ],
    bring: [
      'The bank statement showing the transactions.',
      'SMS and email alerts, with their times.',
      'Complaint numbers from the bank and the cyber-crime helpline.',
      'The bank’s replies.',
    ],
    forum: 'the Reserve Bank’s ombudsman, or the consumer commission',
    need: ['fraud'],
    w: { fraud: 5, bank: 3 },
  },

  // ───────────────────────── Company & contracts
  {
    id: 'partner-exit',
    practice: 'company-contracts',
    said: 'My business partner wants to leave the business.',
    reading:
      'A partner can retire as the deed allows or, if the partnership is at will, by notice. What has to be settled is the value of that partner’s share, how and when it is paid, and who answers for the firm’s existing debts.',
    steps: [
      'Read the partnership deed, or the LLP or shareholders’ agreement, for the clauses on retirement, valuation and competition.',
      'Have accounts drawn up to the date of exit and agree a valuation, including goodwill and stock.',
      'Record the terms in a deed of retirement, and a fresh deed among those who continue.',
      'Give public notice and inform the Registrar of Firms, the bank and the GST department. Until public notice is given, the retiring partner stays liable to outsiders for new debts.',
      'In a company, the exit is a transfer of shares under the articles and any shareholders’ agreement. A deadlock may need the NCLT.',
    ],
    limits: [{ what: 'Suit for accounts of a dissolved firm', limit: '3 years', note: 'from the date of dissolution' }],
    bring: [
      'The partnership deed, LLP agreement or shareholders’ agreement.',
      'Balance sheets of the last three years.',
      'Bank statements of the firm.',
      'A list of the firm’s loans, guarantees and pending contracts.',
      'Messages recording what the partners have said to one another.',
    ],
    forum: 'none, if settled by deed; otherwise arbitration, the civil court or the NCLT',
    need: ['partner'],
    w: { partner: 4, exit: 4, business: 1, start: -3 },
  },
  {
    id: 'starting-business',
    practice: 'company-contracts',
    said: 'I am starting a business with a friend.',
    reading:
      'Agree in writing now, while you are still friends, on four things: who puts in what, who decides what, how profits are drawn, and how either of you can leave. The form of the business follows from the answers.',
    steps: [
      'Choose the form. A partnership is simple, but each partner is personally liable without limit. An LLP or a private company limits liability and costs a little more to run.',
      'Write the agreement: capital, roles, salaries and drawings, decisions that need both of you, and what happens on exit, death or dispute.',
      'Register the firm with the Registrar of Firms, or the LLP or company with the Registrar of Companies. Then the bank account, GST and Udyam registration as needed.',
      'Search and apply for the trade mark before the signboard is painted.',
    ],
    limits: [],
    limitText:
      'There is no deadline for registering a partnership firm. Until it is registered, though, the firm cannot go to court to enforce its contracts.',
    bring: [
      'The proposed name, and two alternatives.',
      'Names and addresses of the partners or shareholders.',
      'What each will bring in, and what each will do.',
      'The lease or ownership paper of the premises.',
    ],
    forum: 'the Registrar of Firms or the Registrar of Companies',
    need: ['start+business', 'start+partner'],
    w: { start: 4, business: 3, partner: 2, friend: 1, exit: -3 },
  },
  {
    id: 'contract-review',
    practice: 'company-contracts',
    said: 'I have been asked to sign a contract and want it read first.',
    reading:
      'A review tells you what you are promising, what you are exposed to, and which clauses are worth pushing back on. It is usually done in two or three working days.',
    steps: [
      'Send the complete draft, with every annexure, and tell us the deal as you understand it.',
      'We mark the clauses that matter: payment, term and termination, liability and indemnity, exclusivity, and where disputes are heard.',
      'You get written comments in plain language, with suggested wording for the changes worth asking for.',
      'Check the stamp duty before signing. An unstamped agreement cannot be relied on in court until duty and a penalty are paid.',
    ],
    limits: [],
    limitText: 'No legal deadline applies, only the commercial one. Do not sign under pressure of time what you would not sign at leisure.',
    bring: [
      'The full draft, in an editable form if possible.',
      'Emails that set out what was agreed.',
      'Earlier agreements between the same parties.',
    ],
    forum: 'no court; this is advice before signing',
    need: ['review+contract'],
    w: { review: 4, contract: 4, breach: -5, job: -1 },
  },
  {
    id: 'name-copied',
    practice: 'company-contracts',
    said: 'Someone is using my shop’s name.',
    reading:
      'A trade name is protected by registration and, even without it, by long and honest use. The earlier user generally prevails, so the first task is to prove when and where you began using the name.',
    steps: [
      'Collect proof of first use: old invoices, photographs of the signboard, registrations, packaging, advertisements.',
      'Search the trade marks register to see whether either side has applied.',
      'Apply to register your mark, if you have not.',
      'Send a notice asking them to stop. If the copying continues, a suit for infringement or passing off, with an application for an interim injunction, can be filed where you carry on business.',
    ],
    limits: [{ what: 'Opposing their trade mark once it is advertised', limit: '4 months', note: 'from publication in the Trade Marks Journal' }],
    limitText: 'There is no fixed limit for objecting to continued copying, but delay weakens a request for an urgent injunction.',
    bring: [
      'Your earliest invoices, bills and photographs showing the name in use.',
      'Your trade mark certificate or application, if any.',
      'Photographs of the other side’s shop, packaging or website.',
      'Instances of customers being confused, if you know of any.',
    ],
    forum: 'the Commercial Court or the Delhi High Court; the Trade Marks Registry',
    need: ['brand'],
    w: { brand: 4, copying: 4, business: 1 },
  },

  // ───────────────────────── Employment
  {
    id: 'job-terminated',
    practice: 'employment',
    said: 'I have been removed from my job without notice.',
    reading:
      'Your rights depend on what you were in law (a worker or a manager), how long you had served, and what the appointment letter says. Nearly everyone is entitled at least to notice, or pay in place of notice, and to all earned dues.',
    steps: [
      'Do not sign a resignation or a final settlement you do not agree with. If you are made to, write “under protest” beside your signature and keep a copy.',
      'Keep your own employment papers: the appointment letter, salary slips, appraisals, and the messages by which you were told.',
      'Send a written demand for reinstatement or for your dues: notice pay, salary to date, leave encashment, bonus and gratuity.',
      'A worker can then approach the conciliation officer and, if there is no settlement, the tribunal. A manager’s remedy is a civil suit for dues and damages.',
    ],
    limits: [
      { what: 'Worker’s challenge to dismissal', limit: '2 years', note: 'under the Industrial Relations Code; older cases may differ' },
      { what: 'Notice, or pay instead, after three months’ service', limit: '1 month', note: 'in a Delhi shop or office' },
      { what: 'Employer’s time to pay wages due on removal', limit: '2 working days' },
    ],
    bring: [
      'The appointment letter and any later letters.',
      'The termination letter, or the email or message that ended the job.',
      'Salary slips and bank statements of the last year.',
      'Appraisals, warnings or show-cause notices, if any.',
      'The staff handbook, if you have it.',
    ],
    forum: 'the conciliation officer and the Industrial Tribunal; the civil court for managers',
    need: ['fired'],
    w: { fired: 5, job: 2, salary: 1, partner: -2, harass: -2 },
  },
  {
    id: 'dues-not-paid',
    practice: 'employment',
    said: 'My employer has not paid my salary or final dues.',
    reading:
      'Earned salary and final dues are a debt. The employer cannot hold them back to make you serve notice or sign a release. Wages must be paid within two working days of your leaving.',
    steps: [
      'Work out what is due: salary, leave encashment, bonus or incentive, expenses claimed, and gratuity if you have served five years.',
      'Write to the employer with the figures and a date. Keep proof that you returned the laptop and other company property.',
      'Send a legal notice. Many employers pay at this stage.',
      'File a claim before the authority under the wage code, or a civil suit if you were in a managerial post. For provident fund, complain on the EPFO grievance portal.',
    ],
    limits: [
      { what: 'Employer’s time to pay wages after you leave', limit: '2 working days' },
      { what: 'Gratuity, once payable', limit: '30 days', note: 'after which interest runs' },
      { what: 'Claim for unpaid wages', limit: '3 years' },
    ],
    bring: [
      'The appointment letter and the last increment letter.',
      'Salary slips, and bank statements showing the last salary credited.',
      'Your resignation and its acceptance, or the termination letter.',
      'The final settlement statement, if one was issued.',
      'Emails asking for the dues, and the replies.',
    ],
    forum: 'the authority under the wage code, or the civil court',
    need: ['salary', 'job+notpay'],
    w: { salary: 4, notpay: 3, job: 3, fired: -1, tenant: -6, husband: -4 },
  },
  {
    id: 'workplace-harassment',
    practice: 'employment',
    said: 'I am being sexually harassed at work.',
    reading:
      'The law requires your employer to have an Internal Committee, which must inquire into a written complaint, in confidence, within 90 days. You can ask for relief while it does: a transfer, leave, or that the other person no longer reports on your work.',
    steps: [
      'Write down each incident: the date, the place, what was said or done, and who was present. Save messages and emails.',
      'File a written complaint with the Internal Committee within three months of the last incident. If the employer has fewer than ten workers, or no committee, the Local Committee of the district hears it.',
      'You may ask for conciliation instead of an inquiry, but money cannot be its basis.',
      'If the conduct is also a crime, a police complaint can be made alongside. The committee’s inquiry does not prevent it.',
      'We can advise you quietly before you decide anything. A first conversation commits you to nothing.',
    ],
    limits: [
      { what: 'Complaint to the committee', limit: '3 months', note: 'from the last incident; the committee may allow three more' },
      { what: 'Committee’s inquiry', limit: '90 days' },
      { what: 'Appeal against the committee’s findings', limit: '90 days' },
    ],
    bring: [
      'Your dated account of the incidents.',
      'Messages, emails and call records.',
      'Names of anyone who saw or was told at the time.',
      'The employer’s policy on harassment, if there is one.',
      'Your appointment letter.',
    ],
    forum: 'the Internal Committee of the employer, or the Local Committee',
    need: ['harass'],
    w: { harass: 6, job: 2 },
  },
  {
    id: 'non-compete',
    practice: 'employment',
    said: 'My company says I cannot join a competitor.',
    reading:
      'A clause that stops you from taking another job after you leave is generally unenforceable in India. Clauses about confidential information, and about approaching clients or staff, are a different matter and can be enforced.',
    steps: [
      'Read the appointment letter for the notice period, any bond, and the confidentiality and non-solicitation clauses.',
      'Serve the notice period, or agree a buy-out in writing. Leaving without notice gives the employer a money claim.',
      'Take nothing with you: no client lists, files, code or designs. Return devices and get a receipt.',
      'If you receive a notice from the employer, have it answered. A training bond is enforceable only to the extent of the real cost of the training.',
    ],
    limits: [],
    limitText: 'No fixed limit applies. What matters is the notice period in your appointment letter, and answering any notice within the time it gives.',
    bring: [
      'The appointment letter and any bond or agreement signed later.',
      'The new offer letter.',
      'Any notice or email from the present employer.',
      'Your resignation and the reply to it.',
    ],
    forum: 'the civil court, if the employer sues; often no court at all',
    need: ['compete'],
    w: { compete: 6, job: 1, fired: -1 },
  },
]

export const situationById = (id: string) => situations.find((s) => s.id === id)
