// The practice finder's matcher. Runs entirely in the browser: no network, no model.
// A query is reduced to "concepts" (tenant, rent, not paying …) by small patterns that also know the
// common Hinglish words, and each written situation scores the concepts it cares about.

export interface Matchable {
  id: string
  /** Alternatives; each is one concept or several joined by "+". At least one alternative must hold. */
  need: string[]
  w: Record<string, number>
}

const C: Record<string, RegExp> = {
  tenant: /\b(tenants?|kiraye?daa?rs?|kirayadaa?r|kiraydaa?r|renter|lodger|paying guest|pg)\b/,
  landlord: /\b(landlords?|landlady|makaa?n ?maa?lik|house ?owner)\b/,
  mylandlord:
    /\b(my|our) (landlord|landlady|makaa?n ?maa?lik|house ?owner|owner)\b|\bi am (a |the )?tenant\b|\bwe are tenants\b|\bas a tenant\b|\b(live|living|stay|staying|shop) on rent\b|\b(landlord|landlady|makaa?n ?maa?lik|owner) (has |is |wants? |asked |asking |told |telling |sent |forcing )/,
  rent: /\b(rent|rents|rental|kiraa?y[ae]|arrears)\b/,
  notpay:
    /\b(not pay\w*|stopp?\w* pay\w*|not paid|unpaid|hasnt paid|has not paid|havent paid|have not paid|doesnt pay|does not pay|didnt pay|did not pay|wont pay|will not pay|refus\w* to pay|nahin? de\w*|nahi diy\w*|default\w*|overdue|outstanding|bakaya|not giving|not clearing|non ?payment|no payment|payment (is )?(due|stuck|pending)|pending)\b/,
  vacate:
    /\b(vacat\w*|evict\w*|move out|moving out|khaa?li|get out|wont leave|not leaving|will not leave|refus\w* to (leave|go|move)|overstay\w*|wont go|will not go|possession back|not moving)\b/,
  lease: /\b(lease|leave and licen[cs]e|rent agreement|agreement (is |has )?(over|expired|ended)|11 months?|eleven months?|tenancy)\b/,
  notice: /\b(notices?)\b/,
  legalnotice: /\b(legal notice|lawyers? notice|advocates? notice|notice from (a |an |the |his |her |their )?(lawyer|advocate|vakil)|vakil ka notice|kanooni notice)\b/,
  received: /\b(received|receive|got|getting|served|sent (to )?me|sent us|has sent|have been sent|aaya|aayi|mila|came|issued to me)\b/,
  isent: /\b(i|we) (have |had |already )?(sent|send|issued|gave|given|served)\b/,
  builder: /\b(builders?|developer|promoter|under construction|rera|booked (a |an |my )?(flat|apartment|unit))\b/,
  possession: /\b(possession|handover|hand over|handed over|delay\w*|stuck|stalled|not (delivered|ready|complete\w*|finished))\b/,
  flat: /\b(flats?|apartment|plot|villa|house|property|properties|makaa?n|ghar|zameen|jameen|zamin|land|shop|dukaa?n|floor|kothi)\b/,
  buy: /\b(buy|buying|purchas\w*|khareed\w*|kharid\w*|registry|sale deed|title (check|search|papers?)|papers? check\w*|check\w* (the )?papers|due diligence|agreement to sell|bayana|token money)\b/,
  encroach:
    /\b(encroach\w*|kabza|qabza|kabja|occupied|occupying|trespass\w*|illegal construction|unauthori[sz]ed construction|building on|built on|constructing on|boundary|blocking|blocked|grabb?\w*)\b/,
  neighbour: /\b(neighbou?rs?|padosi|next door|adjoining)\b/,
  cheque: /\b(cheques?|chek|chq|138|checks? (bounc|dishon|return)\w*|(bounc|dishon)\w* checks?|check (got |has |was )?(bounc|dishon|return)\w*)\b/,
  bounce: /\b(bounc\w*|dishono?u?r\w*|returned|return memo|insufficient funds?|stopp?ed payment|stop payment)\b/,
  owed: /\b(owe[sd]?|udhaa?r|loan|lent|lend|borrow\w*|karza?|money back|return\w* (my |the |our )?(money|paise|amount)|not return\w*|wapas|vapas|repay\w*|paise nahi)\b/,
  friend: /\b(friends?|relatives?|brother in law|cousin|dost|rishtedaa?r|colleague|acquaintance|someone)\b/,
  invoice: /\b(invoices?|bills?|customers?|clients?|buyers?|supplied|supply|supplier|goods|vendor|msme|udyam|dues|debtors?|party)\b/,
  died: /\b(died|death|dead|passed away|expired|demise|guzar\w*|deceased|no more|late (father|mother|husband|wife))\b/,
  will: /\b(a|the|his|her|my|our|no|any|without|make|making|write|writing|register\w*|fathers?|mothers?|left) will\b|\bwill (deed|made|was made|registered)\b|\b(vasiyat|wasiyat|testament|probate)\b/,
  nowill: /\b(without (a |any |making a )?will|no will|bina vasiyat|bina wasiyat|intestate|(did not|didnt|never) (make|made|leave|left|write|wrote) (a |any )?will|never made)\b/,
  makewill: /\b(make|making|write|writing|draft\w*|prepare|preparing|register\w*|need|want) (a |an |my |our |the )?will\b|\b(vasiyat|wasiyat) (ban\w*|likh\w*|kar\w*)|\bestate plan\w*/,
  inherit: /\b(inherit\w*|succession|heirs?|share|hissa|virasat|ancestral|partition|batwara|bantwara)\b/,
  family: /\b(brothers?|sisters?|bhai|behe?n|uncle|chacha|tau|relatives?|family|siblings?|step ?mother|in ?laws)\b/,
  father: /\b(father|mother|parents?|pita|papa|mummy|husband|wife|grandfather|dada|nana)\b/,
  divorce: /\b(divorc\w*|talaa?q|separat\w*|end (the |our |my )?marriage|alag ho\w*)\b/,
  mutual: /\b(mutual\w*|agreed|both (of us )?(agree|want)|amicabl\w*|consent|aapsi)\b/,
  contested:
    /\b(does not agree|doesnt agree|not agree\w*|not ready|refus\w*|cruel\w*|contest\w*|one sided|without (his|her) consent|violen\w*|beats?|beating|hits?|dowry|dahej|tortur\w*|affair|adulter\w*|desert\w*|abus\w*|maar\w*)\b/,
  maintenance:
    /\b(maintenance|alimony|kharcha|guzara|gives? (me |us )?nothing|not giving (any |me )?(money|expenses|kharcha)|no money for|deserted|abandon\w*|left (me|us)|does not support|doesnt support)\b/,
  husband: /\b(husband|pati|spouse|wife|patni|biwi)\b/,
  child: /\b(child|children|kids?|son|daughter|bachch?\w*|baby)\b/,
  custody: /\b(custody|visitation|guardian\w*|who (will )?(keep|gets?)|live with|access to (my )?(child|son|daughter|kids?))\b/,
  contract: /\b(contracts?|agreements?|mou|deal|purchase order|work order|terms)\b/,
  breach:
    /\b(breach\w*|broke\w*|violat\w*|not (honou?r\w*|perform\w*|deliver\w*|complet\w*|supplied)|backed out|back\w* out|terminated (the |our )?(contract|agreement)|did not deliver|didnt deliver)\b/,
  summons: /\b(summons?|saman|court notice|notice from (the |a )?court|case (has been |is |was )?filed against|sued me|court case against|warrant|court date|tareekh|tarikh)\b/,
  insurance: /\b(insur\w*|bima|beema|mediclaim|policy|tpa|cashless|(health|motor|accident|car|life) claim)\b/,
  rejected: /\b(reject\w*|repudiat\w*|denied|deny|denying|refus\w*|declin\w*|not (paying|settling|approving|replacing|refunding)|short ?paid|will not replace|wont replace)\b/,
  product:
    /\b(products?|defect\w*|faulty|damaged|not working|stopped working|kharaa?b|car|vehicle|scooter|bike|phone|mobile|laptop|fridge|refrigerator|ac|tv|television|washing machine|appliance|furniture|online order|refund|replace\w*|warranty|service cent\w*|bought|airline|flight|hospital)\b/,
  fraud: /\b(fraud\w*|scam\w*|cyber|hack\w*|unauthori[sz]ed (transaction|payment|debit)|upi|otp|phishing|debited|deducted|withdrawn|stolen|cheated|thagi|dhoka)\b/,
  bank: /\b(bank|account|card|credit card|debit card|atm|wallet|net ?banking)\b/,
  partner: /\b(partners?|partnership|co ?founders?|saa?jhedaa?r|shareholders?|co ?owner of (the )?(business|company))\b/,
  exit: /\b(exit\w*|leave|leaving|quit\w*|retir\w*|wants? out|walk\w* out|dissol\w*|split\w*|separat\w*|buy ?out|(his|her|my) share|alag)\b/,
  business: /\b(business|firm|company|startup|start up|shop|venture|dhandha|kaa?robaa?r|llp|pvt|private limited)\b/,
  start: /\b(start|starting|started|open|opening|set(ting)? up|incorporat\w*|register\w* (a |my |our )?(company|firm|llp|business)|new (business|company|firm|venture|shop)|launch\w*)\b/,
  review: /\b(review\w*|read|check\w*|vet\w*|vetting|look (at|over)|before (i |we )?sign\w*|asked to sign|go through)\b/,
  brand: /\b(brand|trade ?marks?|logo|(shop|business|company|brand|firm|product|same|similar|my) name|shops name|passing off)\b/,
  copying: /\b(copy\w*|copied|using (my|our)|same name|similar name|stole|stolen|infring\w*|imitat\w*|duplicate|nakli|fake)\b/,
  job: /\b(job|naukri|employment|employer|employee|boss|hr|workplace|appointment letter|offer letter|resign\w*|manager)\b/,
  fired: /\b(terminat\w*|fired|sacked|removed|dismiss\w*|laid off|lay ?off|retrench\w*|nikaa?l\w*|asked to (resign|leave)|forced (to resign|resignation)|let go)\b/,
  salary: /\b(salary|salaries|wages|tankha\w*|full and final|fnf|gratuity|pf|provident fund|bonus|incentive|notice pay|leave encashment|relieving letter|experience letter|final dues)\b/,
  harass: /\b(harass\w*|posh|sexual\w*|molest\w*|inappropriate\w*|touch\w*|advances|stalk\w*|misbehav\w*|chhed\w*)\b/,
  compete: /\b(non ?compete|competitors?|bond|rival|garden leave|non ?solicit\w*|(cannot|cant|not allow\w* to|stop\w* me from) join\w*)\b/,
}

/** Broad subject words, used only when no written situation fits: we can still name the practice area. */
const AREA: [string, RegExp][] = [
  ['family-succession', /\b(divorc\w*|marriage|married|maintenance|alimony|custody|(a|the|my|his|her) will|succession|heirs?|inherit\w*|probate|adopt\w*|domestic violence|dowry|498a|talaa?q|vasiyat|husband|wife|shaadi)\b/],
  ['property-tenancy', /\b(property|flat|plot|land|house|rent|lease|tenant|landlord|registry|mutation|sale deed|rera|partition|title|zameen|makaa?n|kabza|builder|society)\b/],
  ['employment', /\b(job|employer|employee|salary|terminat\w*|fired|resign\w*|gratuity|pf|harass\w*|posh|notice period|bond|appraisal|naukri|labour|workman|hr)\b/],
  ['cheque-bounce-recovery', /\b(cheques?|138|recover\w*|loan|debt|invoice|msme|insolven\w*|udhaa?r|money|paise|payment)\b/],
  ['consumer-complaints', /\b(consumer|defect\w*|refund|warranty|insur\w*|hospital|negligen\w*|airline|flight|online order|bank|upi|service|product|doctor)\b/],
  ['company-contracts', /\b(company|partners?|partnership|llp|shareholders?|directors?|trade ?marks?|contracts?|agreements?|franchise|startup|founders?|nda|roc|business|gst)\b/],
  ['civil-commercial-disputes', /\b(arbitrat\w*|injunction|stay|defam\w*|decree|appeal|writ|suit|damages|specific performance|mediat\w*|court|case|notice|dispute)\b/],
]

export function normalise(q: string): string {
  return q
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9₹\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function conceptsIn(query: string): Set<string> {
  const q = normalise(query)
  const found = new Set<string>()
  if (!q) return found
  for (const id in C) if (C[id].test(q)) found.add(id)
  return found
}

export interface Ranked {
  id: string
  score: number
}

/** Best-matching situations, strongest first. Empty when nothing is a fair match. */
export function rank<T extends Matchable>(query: string, items: T[], max = 4): Ranked[] {
  const found = conceptsIn(query)
  if (found.size === 0) return []
  const scored: Ranked[] = []
  for (const it of items) {
    const anchored = it.need.some((alt) => alt.split('+').every((c) => found.has(c)))
    if (!anchored) continue
    let score = 0
    for (const c in it.w) if (found.has(c)) score += it.w[c]
    if (score >= 3) scored.push({ id: it.id, score })
  }
  scored.sort((a, b) => b.score - a.score)
  const top = scored[0]?.score ?? 0
  return scored.filter((r) => r.score >= Math.max(3, top * 0.5)).slice(0, max)
}

/** When no situation fits: the practice area the words point to, if any. */
export function areaFor(query: string): string | null {
  const q = normalise(query)
  if (q.length < 3) return null
  for (const [slug, re] of AREA) if (re.test(q)) return slug
  return null
}
