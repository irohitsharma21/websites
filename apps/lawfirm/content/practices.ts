// The seven practice areas ("chapters"). Written in plain Indian legal English.
// General information as at December 2026; every page says so. Fees are indicative ranges in rupees.

export type PracticeSlug =
  | 'civil-commercial-disputes'
  | 'property-tenancy'
  | 'family-succession'
  | 'cheque-bounce-recovery'
  | 'consumer-complaints'
  | 'company-contracts'
  | 'employment'

export interface Limit {
  what: string
  limit: string
  note?: string
}
export interface MarginNote {
  label: string
  text: string
}
export interface Practice {
  slug: PracticeSlug
  name: string
  /** Short name for tight places (form select, running lines). */
  short: string
  summary: string
  /** One line for the contents list: where the work is heard. */
  heardAt: string
  opening: string[]
  openingNote: MarginNote
  work: string[]
  workNote?: MarginNote
  forums: { name: string; what: string }[]
  limits: Limit[]
  limitsNote: MarginNote
  bring: string[]
  fees: { work: string; from: number; to: number }[]
  feeText: string
  feeNote?: MarginNote
}

export const practices: Practice[] = [
  {
    slug: 'civil-commercial-disputes',
    name: 'Civil & commercial disputes',
    short: 'Civil & commercial disputes',
    summary: 'Suits, injunctions, arbitration and appeals over money, contracts and rights.',
    heardAt: 'District Courts, Delhi High Court, arbitral tribunals',
    opening: [
      'A civil dispute is any disagreement the law settles without sending anyone to prison: money owed under a contract, goods not supplied, a boundary built over, a statement that damages a reputation. We advise on whether a case is worth bringing, send and answer legal notices, and conduct suits, arbitrations and appeals from the first draft to the last hearing.',
      'Most disputes are decided by documents, and many ought to settle. We say so early and try mediation where the other side is willing, because a decree three years from now is often worth less than a fair settlement this quarter.',
    ],
    openingNote: {
      label: 'Mediation first',
      text: 'A commercial suit cannot ordinarily be filed until mediation has been tried, unless urgent relief is needed. Section 12A, Commercial Courts Act, 2015.',
    },
    work: [
      'Legal notices and replies.',
      'Suits for recovery of money, damages, declaration and specific performance.',
      'Urgent relief: temporary injunctions and stay orders.',
      'Commercial suits, including the mediation that must come before them.',
      'Arbitration: appointing the arbitrator, the hearings, and challenges to the award.',
      'Appeals, revisions and writ petitions before the Delhi High Court.',
      'Execution: turning a decree into money or possession.',
    ],
    forums: [
      { name: 'District Courts', what: 'Civil suits valued up to ₹2 crore, and commercial suits from ₹3 lakh. Saket, Tis Hazari, Patiala House, Karkardooma, Rohini and Dwarka.' },
      { name: 'Delhi High Court', what: 'Suits above ₹2 crore on its original side; appeals, writ petitions and arbitration matters.' },
      { name: 'Arbitral tribunals', what: 'Where the contract has an arbitration clause, including the Delhi International Arbitration Centre.' },
      { name: 'Court mediation centres', what: 'Before a commercial suit, and at any stage of a case if both sides agree.' },
      { name: 'Supreme Court of India', what: 'Special leave petitions, filed through an Advocate-on-Record.' },
    ],
    limits: [
      { what: 'Suit for money due, or for breach of contract', limit: '3 years', note: 'from the date the money fell due or the contract was broken' },
      { what: 'Written statement after summons are served', limit: '30 days', note: 'in a commercial suit the court can never allow more than 120' },
      { what: 'Application to set aside an arbitral award', limit: '3 months', note: 'and 30 days more at most, for good reason' },
      { what: 'Appeal against a decree', limit: '30 to 90 days', note: 'depending on the court appealed to' },
    ],
    limitsNote: {
      label: 'Limitation',
      text: 'The periods are set by the Limitation Act, 1963. A court can excuse a late appeal for good reason. It cannot excuse a late suit, however good the reason.',
    },
    bring: [
      'The contract, purchase orders, invoices and delivery challans.',
      'All letters, emails and WhatsApp messages between the parties, in date order.',
      'Any notice sent or received, with the postal receipt or tracking report.',
      'Bank statements showing what was paid, and when.',
      'Any court papers served on you, with the envelope they came in.',
      'Identity proof; for a company or firm, the letter authorising you to act.',
    ],
    fees: [
      { work: 'Legal notice, or reply to one', from: 7500, to: 15000 },
      { work: 'Plaint, drafted and filed, District Court', from: 60000, to: 150000 },
      { work: 'Written statement and reply to interim application', from: 40000, to: 100000 },
      { work: 'Each effective hearing, District Court', from: 7500, to: 15000 },
      { work: 'Each effective hearing, High Court', from: 30000, to: 60000 },
      { work: 'Arbitration, each sitting', from: 25000, to: 50000 },
    ],
    feeText:
      'Court fee on a money suit is calculated on the amount claimed and is paid to the court at filing. It is added to what the other side must pay if you succeed, and part of it is refunded if the case settles in mediation.',
  },
  {
    slug: 'property-tenancy',
    name: 'Property & tenancy',
    short: 'Property & tenancy',
    summary: 'Buying, selling, letting and recovering houses, flats, shops and land.',
    heardAt: 'Rent Controller, civil courts, RERA, Sub-Registrar',
    opening: [
      'Property is where most Delhi families keep their savings, and where one missing paper can cost more than any fee. We check title before a purchase, draft and register sale deeds, leases and family settlements, and act for owners, tenants and buyers when something goes wrong: unpaid rent, a tenant who stays on, a builder who has not delivered, relatives who cannot agree on a partition.',
      'In a Delhi tenancy the first question is the rent. At ₹3,500 a month or less, the Delhi Rent Control Act usually applies and the tenant can be evicted only on the grounds it lists. Above that figure the tenancy can be ended by notice, and possession recovered through the civil court.',
    ],
    openingNote: {
      label: 'The ₹3,500 line',
      text: 'Premises let at more than ₹3,500 a month are outside the Delhi Rent Control Act, 1958. Section 3(c).',
    },
    work: [
      'Title search and a written report before purchase.',
      'Agreements to sell, sale deeds, gift deeds and relinquishment deeds, and their registration.',
      'Leases, leave-and-licence agreements, and notices ending a tenancy.',
      'Eviction and recovery of rent for landlords; defence of tenants.',
      'Suits for possession, partition, injunction and specific performance.',
      'Complaints against builders for delay, refund and defects.',
      'Applications by senior citizens to protect their home.',
    ],
    workNote: {
      label: 'Registration',
      text: 'A lease for more than a year must be registered and stamped, which is why most rent agreements run for eleven months. An unregistered long lease is weak evidence when it is needed most.',
    },
    forums: [
      { name: 'Rent Controller', what: 'Eviction and rent where the Delhi Rent Control Act applies. Sits in each district court.' },
      { name: 'Civil courts', what: 'Possession, partition, injunction and specific performance. The Delhi High Court above ₹2 crore.' },
      { name: 'Real Estate Regulatory Authority', what: 'Delay, refund and defects in registered projects: Delhi, Haryana for Gurugram, Uttar Pradesh for Noida and Ghaziabad.' },
      { name: 'Sub-Registrar of Assurances', what: 'Registration of deeds, leases and wills.' },
      { name: 'District Magistrate', what: 'Senior citizens seeking protection, or the removal of a relative who mistreats them.' },
    ],
    limits: [
      { what: 'Notice ending a monthly tenancy', limit: '15 days', note: 'under the Transfer of Property Act' },
      { what: 'Tenant’s leave to defend an eviction for the landlord’s own need', limit: '15 days', note: 'from service of summons; the court cannot extend it' },
      { what: 'Presenting a signed deed for registration', limit: '4 months', note: 'from the date it was signed' },
      { what: 'Suit to enforce an agreement to sell', limit: '3 years', note: 'from the date fixed for the sale, or from refusal' },
      { what: 'Suit for arrears of rent', limit: '3 years', note: 'counted separately for each month’s rent' },
      { what: 'Suit for possession', limit: '12 years', note: 'from when the other side’s possession became wrongful' },
    ],
    limitsNote: {
      label: 'Power of attorney sales',
      text: 'An agreement to sell, a general power of attorney and a will, taken together, do not transfer ownership. Only a registered sale deed does.',
    },
    bring: [
      'Title papers: the sale deed, earlier deeds in the chain, mutation, property-tax and electricity bills.',
      'The rent agreement or lease, rent receipts and bank entries showing rent.',
      'Any notice exchanged, with proof of posting.',
      'For a builder matter: allotment letter, builder–buyer agreement, receipts, demand letters and any offer of possession.',
      'A site plan or photographs, if the dispute is about boundaries, construction or possession.',
      'Identity proof; where the owner has died, the death certificate and a list of heirs.',
    ],
    fees: [
      { work: 'Title search and written report', from: 15000, to: 40000 },
      { work: 'Sale deed or agreement to sell, with registration', from: 20000, to: 50000 },
      { work: 'Lease or leave-and-licence agreement', from: 7500, to: 20000 },
      { work: 'Notice ending a tenancy', from: 7500, to: 12000 },
      { work: 'Eviction petition or suit for possession, drafted and filed', from: 50000, to: 125000 },
      { work: 'Each effective hearing', from: 6000, to: 12000 },
      { work: 'Complaint against a builder, through to the order', from: 60000, to: 125000 },
    ],
    feeText:
      'Stamp duty and registration fees go to the government and depend on the value, the area and the buyer. We work them out for you before the deed is typed.',
  },
  {
    slug: 'family-succession',
    name: 'Family & succession',
    short: 'Family & succession',
    summary: 'Wills, inheritance, divorce, maintenance and the care of children.',
    heardAt: 'Family Courts, District Judge, Sub-Registrar',
    opening: [
      'Family matters arrive with grief or anger attached, and they are decided under different laws according to religion and to how a marriage was performed. We draft and register wills, obtain succession certificates and probate, and act in divorce, maintenance, custody and partition with as little damage as the facts allow.',
      'Where both sides can still talk, we prefer a written settlement and a petition by mutual consent. Where they cannot, we prepare the case fully from the first day, because family courts decide on affidavits of income and assets as much as on what is said in the witness box.',
    ],
    openingNote: {
      label: 'Which law',
      text: 'Hindus, Sikhs, Jains and Buddhists: Hindu Marriage Act, 1955 and Hindu Succession Act, 1956. Civil and inter-faith marriages: Special Marriage Act, 1954. Muslims, Christians and Parsis have their own law of marriage and inheritance.',
    },
    work: [
      'Wills and codicils, and their registration; advice on gifts and family settlements.',
      'Succession certificates, probate and letters of administration.',
      'Transfer of a deceased person’s house, accounts, shares and deposits to the heirs.',
      'Divorce by mutual consent, and contested petitions.',
      'Maintenance for a spouse, children and parents.',
      'Custody, guardianship and visitation.',
      'Protection and residence orders under the domestic violence law.',
    ],
    workNote: {
      label: 'Daughters',
      text: 'A daughter has had the same right as a son in Hindu joint-family property since 2005, whether or not her father was alive on that date.',
    },
    forums: [
      { name: 'Family Courts', what: 'Divorce, maintenance, custody and guardianship. One in each district court complex.' },
      { name: 'District Judge', what: 'Succession certificates, probate and letters of administration.' },
      { name: 'Magistrate', what: 'Complaints of domestic violence and urgent protection orders.' },
      { name: 'Sub-Registrar', what: 'Registration of wills, gift deeds and family settlements.' },
      { name: 'Sub-Divisional Magistrate', what: 'Surviving-member certificates, used in Delhi to transfer property and accounts.' },
      { name: 'Delhi High Court', what: 'Appeals; probate and partition of estates above ₹2 crore.' },
    ],
    limits: [
      { what: 'Earliest petition for divorce', limit: '1 year', note: 'after the marriage, save for exceptional hardship' },
      { what: 'Living apart before a petition by mutual consent', limit: '1 year' },
      { what: 'Wait between the first and second motion', limit: '6 months', note: 'which the court may waive' },
      { what: 'Enforcing unpaid maintenance', limit: '1 year', note: 'from the date each amount fell due' },
      { what: 'Applying for probate', limit: '3 years', note: 'generally, from when the need to apply arose' },
    ],
    limitsNote: {
      label: 'Probate',
      text: 'In Delhi a will can usually be acted on without probate. Banks, housing societies and buyers may still ask for one.',
    },
    bring: [
      'The marriage certificate, or the wedding card and photographs; where you last lived together.',
      'For maintenance: salary slips, tax returns and bank statements of the last three years, as far as you have them, for both sides.',
      'For succession: the death certificate, the will if there is one, a list of heirs with ages and addresses, and a list of property, accounts and investments.',
      'Title papers of any property concerned.',
      'Earlier orders, complaints or settlements between the parties.',
      'Identity and address proof.',
    ],
    fees: [
      { work: 'Will, drafted and registered', from: 15000, to: 30000 },
      { work: 'Divorce by mutual consent, both motions', from: 50000, to: 90000 },
      { work: 'Contested petition or reply, drafted and filed', from: 50000, to: 100000 },
      { work: 'Each effective hearing, Family Court', from: 6000, to: 12000 },
      { work: 'Succession certificate, through to grant', from: 40000, to: 75000 },
      { work: 'Probate or letters of administration', from: 75000, to: 200000 },
    ],
    feeText:
      'Court fee on a succession certificate or probate is a percentage of the estate it covers. It is paid to the court, not to us, and we tell you the figure before filing.',
  },
  {
    slug: 'cheque-bounce-recovery',
    name: 'Cheque bounce & recovery',
    short: 'Cheque bounce & recovery',
    summary: 'Dishonoured cheques, unpaid invoices and loans that are not coming back.',
    heardAt: 'Metropolitan Magistrate, Commercial Courts, NCLT',
    opening: [
      'When a cheque is returned unpaid, the law gives its holder a quick criminal remedy, but only if the holder keeps to its calendar. Three dates matter: the bank’s return memo, the demand notice, and the complaint. Miss the second and the remedy under Section 138 is usually gone, though the money can still be claimed in a civil suit.',
      'We act for both sides: those who are owed, and those who have been sent a notice or a summons. Where there is no cheque, we recover through a summary suit, the commercial court, the facilitation council for small enterprises or insolvency proceedings, whichever fits the debt and the debtor.',
    ],
    openingNote: {
      label: 'Section 138',
      text: 'Negotiable Instruments Act, 1881. Punishment is up to two years, or a fine of up to twice the cheque amount, or both. The offence can be settled at any stage.',
    },
    work: [
      'Demand notices under Section 138, and replies to them.',
      'Complaints before the Magistrate, and defence of the accused.',
      'Settlement and compounding at any stage.',
      'Summary suits on cheques, invoices and written contracts.',
      'References to the facilitation council for delayed payments to small enterprises.',
      'Insolvency applications where a company owes ₹1 crore or more.',
      'Execution of decrees: attachment of accounts, salary and property.',
    ],
    workNote: {
      label: 'Where to file',
      text: 'The complaint lies where the bank branch in which you deposited the cheque is situated, not where the drawer lives.',
    },
    forums: [
      { name: 'Metropolitan Magistrate', what: 'Complaints under Section 138. Each district has courts set apart for cheque cases.' },
      { name: 'District and Commercial Courts', what: 'Summary suits and suits for recovery of money.' },
      { name: 'Micro and Small Enterprises Facilitation Council', what: 'Delayed payments owed to a registered micro or small enterprise.' },
      { name: 'National Company Law Tribunal, New Delhi', what: 'Insolvency of a company that has defaulted on ₹1 crore or more.' },
      { name: 'Lok Adalat and mediation centres', what: 'Settlement of pending cheque cases and money suits.' },
    ],
    limits: [
      { what: 'Presenting the cheque to the bank', limit: '3 months', note: 'from the date written on it' },
      { what: 'Demand notice to the drawer', limit: '30 days', note: 'from the bank’s memo that the cheque is unpaid' },
      { what: 'Time the drawer has to pay', limit: '15 days', note: 'from receiving the notice' },
      { what: 'Complaint to the Magistrate', limit: '1 month', note: 'after those 15 days have run out' },
      { what: 'Appearance in a summary suit', limit: '10 days', note: 'from service of the summons' },
      { what: 'Civil suit for the money', limit: '3 years', note: 'from when the debt fell due' },
    ],
    limitsNote: {
      label: 'Small enterprises',
      text: 'A buyer must pay a registered micro or small supplier within 45 days at most. After that, interest runs at three times the bank rate, compounded monthly. Sections 15 and 16, MSMED Act, 2006.',
    },
    bring: [
      'The original cheque and the bank’s return memo.',
      'Proof of the debt: invoices, ledger, loan agreement, promissory note, or messages admitting it.',
      'The demand notice, postal receipt and tracking report, if a notice has gone.',
      'Your bank statement showing the loan or supply, and any part-payment.',
      'The other side’s full name and present address; for a firm or company, who signed the cheque.',
      'If you are the one summoned: the notice or summons with its envelope, and whatever shows what the cheque was really for.',
    ],
    fees: [
      { work: 'Demand notice under Section 138, or reply', from: 5000, to: 10000 },
      { work: 'Complaint, drafted and filed, up to summoning', from: 30000, to: 50000 },
      { work: 'Each effective hearing before the Magistrate', from: 4000, to: 8000 },
      { work: 'Summary suit, drafted and filed', from: 60000, to: 125000 },
      { work: 'Reference to the facilitation council', from: 40000, to: 80000 },
      { work: 'Insolvency application before the NCLT', from: 150000, to: 300000 },
    ],
    feeText:
      'A complaint under Section 138 carries only a nominal court fee. A civil suit carries court fee on the amount claimed, so for small debts with a cheque the complaint is usually the economical route.',
  },
  {
    slug: 'consumer-complaints',
    name: 'Consumer complaints',
    short: 'Consumer complaints',
    summary: 'Defective goods, poor service, rejected insurance claims and delayed flats.',
    heardAt: 'District, State and National Consumer Commissions',
    opening: [
      'A consumer complaint is the least formal way to take on a company. There is no fee for small claims, you can file where you live rather than where the company sits, and the commission can order a refund, a replacement, compensation and costs.',
      'It is still a case that turns on paper. We put the claim in order, send a notice that says exactly what is wanted, and file before the District, State or National Commission according to the amount paid. For insurance and banking complaints we first consider the ombudsman, which is free and often quicker.',
    ],
    openingNote: {
      label: 'Where to file',
      text: 'You may file where you live or work, not only where the company has its office. Section 34, Consumer Protection Act, 2019.',
    },
    work: [
      'Notices to sellers, builders, insurers, hospitals, airlines and banks.',
      'Complaints and appeals before the District, State and National Commissions.',
      'Insurance: health, motor, life and property claims rejected or paid short.',
      'Flats and plots: delay in possession, refund with interest, defects.',
      'Medical negligence, after an independent medical opinion.',
      'Complaints to the Insurance Ombudsman and the Reserve Bank’s ombudsman.',
      'Enforcing an order the company has ignored.',
    ],
    workNote: {
      label: 'Who is a consumer',
      text: 'Someone who buys for personal use, or to earn a living by self-employment. Goods bought for resale or for a commercial purpose are outside the Act.',
    },
    forums: [
      { name: 'District Commission', what: 'Where you paid up to ₹50 lakh for the goods or service.' },
      { name: 'Delhi State Commission', what: 'Above ₹50 lakh and up to ₹2 crore; appeals from the district.' },
      { name: 'National Commission, New Delhi', what: 'Above ₹2 crore; appeals from the State Commission.' },
      { name: 'Insurance Ombudsman', what: 'Claims of up to ₹50 lakh against an insurer, without any fee.' },
      { name: 'Reserve Bank Integrated Ombudsman', what: 'Complaints against banks, cards and payment apps.' },
    ],
    limits: [
      { what: 'Consumer complaint', limit: '2 years', note: 'from the date the cause of complaint arose' },
      { what: 'Appeal to the State Commission', limit: '45 days', note: 'from the District Commission’s order' },
      { what: 'Appeal to the National Commission', limit: '30 days', note: 'from the State Commission’s order' },
      { what: 'Complaint to the Insurance Ombudsman', limit: '1 year', note: 'from the insurer’s final rejection' },
      { what: 'Reporting an unauthorised bank transaction', limit: '3 working days', note: 'for the customer to bear none of the loss' },
    ],
    limitsNote: {
      label: 'Commission fee',
      text: 'Nothing is charged on a claim where up to ₹5 lakh was paid. Above that the fee rises in steps from ₹200.',
    },
    bring: [
      'The bill, invoice or receipt, and proof of payment.',
      'The warranty card, policy, brochure or advertisement that made the promise.',
      'Every complaint you have made: emails, app tickets, call references and letters, with dates.',
      'The company’s replies, including any letter of rejection.',
      'Photographs, repair job cards, medical records or an expert’s report, as the case needs.',
      'For a flat: allotment letter, agreement, payment schedule and receipts.',
    ],
    fees: [
      { work: 'Notice to the company', from: 5000, to: 10000 },
      { work: 'Complaint before the District Commission, through to the order', from: 40000, to: 90000 },
      { work: 'Complaint or appeal before the State Commission', from: 75000, to: 150000 },
      { work: 'Complaint or appeal before the National Commission', from: 150000, to: 300000 },
      { work: 'Ombudsman complaint, prepared for you to file', from: 7500, to: 15000 },
      { work: 'Execution of an order', from: 20000, to: 40000 },
    ],
    feeText:
      'For most consumer matters we quote one fee for the whole case, so that the cost is known before you decide whether the claim is worth pursuing.',
  },
  {
    slug: 'company-contracts',
    name: 'Company & contracts',
    short: 'Company & contracts',
    summary: 'Setting up, running and leaving a business, and the agreements in between.',
    heardAt: 'Registrar of Companies, NCLT, Trade Marks Registry',
    opening: [
      'Most business disputes we see began as a document nobody read closely: a partnership deed copied from another firm, a supply contract with no payment date, a shareholders’ agreement silent on what happens when a founder leaves. We draft and review the agreements an owner-run business actually signs, and advise on its structure and compliance.',
      'When partners or shareholders fall out, we look first for an exit the documents already allow. If there is none we negotiate one, and go to the tribunal or to arbitration only when that fails.',
    ],
    openingNote: {
      label: 'Unregistered firms',
      text: 'A partnership firm that is not registered cannot sue to enforce its contracts, and its partners cannot sue one another on the deed. Section 69, Indian Partnership Act, 1932.',
    },
    work: [
      'Choosing between a proprietorship, partnership, LLP and private company, and setting it up.',
      'Partnership deeds, LLP agreements, and founders’ and shareholders’ agreements.',
      'Admission, retirement and exit of partners; dissolution and settlement of accounts.',
      'Supply, distribution, franchise, service and agency contracts; confidentiality agreements.',
      'Commercial leases for shops, offices and godowns.',
      'Trade mark applications and oppositions, and notices to those copying a name.',
      'Resolutions and annual filings, in step with your chartered accountant.',
      'Petitions against oppression and mismanagement.',
    ],
    workNote: {
      label: 'Non-compete clauses',
      text: 'A clause that stops someone from carrying on a trade or taking a job after the contract ends is generally void. Section 27, Indian Contract Act, 1872.',
    },
    forums: [
      { name: 'Registrar of Companies, Delhi and Haryana', what: 'Incorporation and filings of companies and LLPs.' },
      { name: 'Registrar of Firms', what: 'Registration of partnership firms and changes in them.' },
      { name: 'Trade Marks Registry, New Delhi', what: 'Applications, objections and oppositions.' },
      { name: 'National Company Law Tribunal, New Delhi', what: 'Shareholder disputes, oppression and mismanagement, insolvency.' },
      { name: 'Arbitral tribunals', what: 'Disputes under agreements with an arbitration clause.' },
      { name: 'Commercial Courts and the Delhi High Court', what: 'Suits on contracts and trade marks.' },
    ],
    limits: [
      { what: 'Opposing a trade mark after it is advertised', limit: '4 months', note: 'from publication in the Trade Marks Journal' },
      { what: 'Reply to the Registry’s examination report', limit: '1 month', note: 'from receiving it' },
      { what: 'Filing a company’s accounts and annual return', limit: '30 and 60 days', note: 'after the annual general meeting' },
      { what: 'Suit for accounts of a dissolved firm', limit: '3 years', note: 'from the date of dissolution' },
      { what: 'Claim under a contract', limit: '3 years', note: 'from the breach' },
    ],
    limitsNote: {
      label: 'Stamp duty',
      text: 'An agreement that is not duly stamped cannot be relied on in court until the duty and a penalty are paid. It is cheaper to stamp it on the day it is signed.',
    },
    bring: [
      'The partnership deed or LLP agreement, or the company’s memorandum and articles.',
      'Any shareholders’ or founders’ agreement, and the register of shareholders.',
      'The contract in question, with every annexure and later amendment.',
      'Balance sheets of the last three years.',
      'Emails and messages recording what was agreed or disputed.',
      'For a trade mark: the name or logo as used, the date of first use, and a few old invoices or labels.',
    ],
    fees: [
      { work: 'Review of a contract, with written comments', from: 10000, to: 40000 },
      { work: 'Drafting a commercial agreement', from: 25000, to: 100000 },
      { work: 'Partnership deed, or deed of retirement', from: 20000, to: 50000 },
      { work: 'Shareholders’ or founders’ agreement', from: 75000, to: 200000 },
      { work: 'Trade mark application, each class', from: 8000, to: 12000 },
      { work: 'Monthly retainer for a business', from: 35000, to: 125000 },
    ],
    feeText:
      'Official fees and stamp duty are passed on at cost. A retainer covers an agreed number of hours each month. Unused hours are not carried forward, and extra hours are billed at the same rate.',
  },
  {
    slug: 'employment',
    name: 'Employment & workplace',
    short: 'Employment & workplace',
    summary: 'Hiring, dismissal, unpaid dues and complaints at work, for employers and employees.',
    heardAt: 'Conciliation Officer, Industrial Tribunal, Internal Committees',
    opening: [
      'Employment law in India changed on 21 November 2025, when the four labour codes came into force and replaced, among others, the Industrial Disputes Act and the Payment of Gratuity Act. Much is familiar. Some time limits and definitions are not, and matters that began earlier may still run under the old law. The first thing we do is work out which regime your dates fall under.',
      'We act for employees who have been dismissed, underpaid or harassed, and for employers who want to hire, discipline and part with people lawfully. Most of this work ends in a settlement, and a carefully drafted one prevents the second dispute.',
    ],
    openingNote: {
      label: 'The labour codes',
      text: 'Code on Wages, 2019; Industrial Relations Code, 2020; Code on Social Security, 2020; Occupational Safety, Health and Working Conditions Code, 2020.',
    },
    work: [
      'Appointment letters, service rules, and confidentiality and notice clauses.',
      'Advice on termination, retrenchment and closure; domestic enquiries.',
      'Claims for unpaid salary, notice pay, bonus, gratuity and provident fund.',
      'Challenges to dismissal before the conciliation officer and the tribunal.',
      'Complaints of sexual harassment: advice to complainants, respondents and Internal Committees.',
      'Separation agreements and full-and-final settlements.',
      'Disputes over training bonds, non-compete and non-solicitation clauses.',
    ],
    workNote: {
      label: 'Harassment at work',
      text: 'Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013. Every employer with ten or more workers must have an Internal Committee.',
    },
    forums: [
      { name: 'Conciliation Officer, Labour Department', what: 'The first stop for a worker’s dispute over dismissal or dues.' },
      { name: 'Industrial Tribunal and Labour Courts', what: 'Dismissal, retrenchment and industrial disputes. Rouse Avenue Courts.' },
      { name: 'Internal Committee or Local Committee', what: 'Complaints of sexual harassment at the workplace.' },
      { name: 'Authorities under the wage and social-security codes', what: 'Unpaid wages, gratuity and provident fund.' },
      { name: 'Civil courts', what: 'Managers and senior staff who are not ‘workers’ in law; contracts and bonds.' },
      { name: 'Delhi High Court', what: 'Writ petitions against awards and orders.' },
    ],
    limits: [
      { what: 'Complaint of sexual harassment', limit: '3 months', note: 'from the incident; the committee may allow three more' },
      { what: 'Worker’s challenge to dismissal', limit: '2 years', note: 'under the Industrial Relations Code; older cases may differ' },
      { what: 'Wages due to an employee who leaves or is removed', limit: '2 working days', note: 'is the employer’s time to pay' },
      { what: 'Gratuity, once it is payable', limit: '30 days', note: 'after which interest runs' },
      { what: 'Notice before removing an employee of over three months’ service', limit: '1 month', note: 'or pay instead, in a Delhi shop or office' },
      { what: 'Civil suit for salary or damages', limit: '3 years' },
    ],
    limitsNote: {
      label: 'Gratuity',
      text: 'Fifteen days’ wages for each completed year, after five years of service. A fixed-term employee now qualifies after one year.',
    },
    bring: [
      'The appointment letter, later increment or promotion letters, and the staff handbook if you have it.',
      'Salary slips, Form 16 and bank statements showing salary credits.',
      'The termination letter or show-cause notice, or the emails and messages by which you were told.',
      'If you resigned: the resignation, its acceptance, the relieving letter and the final settlement statement.',
      'Your provident fund passbook.',
      'For a harassment complaint: a dated account in your own words, with any messages and the names of witnesses.',
    ],
    fees: [
      { work: 'Legal notice, or reply to one', from: 7500, to: 12000 },
      { work: 'Appointment letter and core policies, for an employer', from: 25000, to: 60000 },
      { work: 'Negotiating a separation or settlement', from: 30000, to: 75000 },
      { work: 'Claim before the conciliation officer and tribunal, drafted and filed', from: 40000, to: 80000 },
      { work: 'Each effective hearing', from: 5000, to: 8000 },
      { work: 'Advising an Internal Committee, each sitting', from: 10000, to: 20000 },
    ],
    feeText:
      'For an employee with a modest claim we quote, where we can, a single fee for the whole matter, so that the cost is known at the start.',
  },
]

export const practiceBySlug = (slug: string) => practices.find((p) => p.slug === slug)
