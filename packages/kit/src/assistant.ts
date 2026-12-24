// A small on-device "website assistant" engine: it answers only from the knowledge base a site gives it,
// can hand over to a booking/enquiry action, and says so plainly when it does not know.
// No network, no paid API. Each site builds its own chat window on top of this.

export interface KbAction {
  label: string
  /** Internal link to open, e.g. "/book/?room=deodar". */
  href?: string
  /** Or a custom event name the site listens for, e.g. "open-booking". */
  event?: string
  /** Optional payload for the event. */
  data?: Record<string, string>
}

export interface KbEntry {
  id: string
  /** Ways a visitor might ask this: questions and short phrases, English or Hinglish. */
  ask: string[]
  /** Extra trigger words that strongly indicate this entry. */
  keywords?: string[]
  /** The answer, written from the site's own content. */
  answer: string
  action?: KbAction
  /** Entry ids to suggest next. */
  next?: string[]
  /** Short label for suggestion chips. */
  label?: string
}

export interface AssistantReply {
  kind: 'answer' | 'unknown' | 'greeting' | 'identity' | 'thanks'
  text: string
  entryId?: string
  action?: KbAction
  /** Suggested follow-up questions (labels of entries). */
  suggestions: { id: string; label: string }[]
  score: number
}

export interface AssistantOptions {
  /** Name of the business, used in the fixed replies. */
  business: string
  /** What to say when nothing matches. Should offer the phone/enquiry route. */
  unknown: string
  greeting: string
  /** Entry ids offered at the start and after an unknown. */
  starters: string[]
  /** Site-specific synonyms, e.g. { room: ['suite', 'cottage', 'kamra'] }. */
  synonyms?: Record<string, string[]>
  /** Action offered together with the unknown reply (e.g. "Leave an enquiry"). */
  fallbackAction?: KbAction
}

const STOP = new Set(
  'a an the is are was were be been am do does did can could would should will shall may i me my we our you your it its this that these those of in on at to for from with by and or but if so as about into than then there here what which who whom how when where why please tell know want need like get got have has had any some all also just ka ki ke ko hai hain kya mujhe mera meri aap aapka ap h hu hoon tha thi se par pe bhi toh to na ji'.split(
    ' ',
  ),
)

// Small Hinglish / colloquial map onto the English words entries are written in.
const BASE_SYN: Record<string, string[]> = {
  price: ['cost', 'rate', 'rates', 'charge', 'charges', 'fee', 'fees', 'kitna', 'kitne', 'kitni', 'paisa', 'paise', 'rupees', 'rs', 'tariff', 'pricing', 'daam', 'kimat', 'keemat', 'budget', 'expensive', 'cheap'],
  time: ['timing', 'timings', 'hours', 'open', 'opening', 'close', 'closing', 'kab', 'baje', 'samay', 'schedule'],
  location: ['address', 'where', 'kahan', 'kaha', 'located', 'directions', 'reach', 'map', 'route', 'far', 'distance', 'near', 'nearby', 'pata', 'door', 'dur', 'doori', 'rasta'],
  book: ['booking', 'reserve', 'reservation', 'appointment', 'slot', 'schedule', 'visit', 'buk', 'karna', 'karwana'],
  contact: ['phone', 'call', 'number', 'email', 'whatsapp', 'talk', 'speak', 'baat', 'sampark'],
  payment: ['pay', 'upi', 'card', 'cash', 'emi', 'instalment', 'installment', 'loan', 'refund', 'cancel', 'cancellation'],
  parking: ['park', 'valet', 'car'],
  food: ['meal', 'meals', 'breakfast', 'lunch', 'dinner', 'khana', 'veg', 'vegetarian', 'jain', 'restaurant', 'menu'],
  delivery: ['deliver', 'shipping', 'ship', 'courier', 'dispatch'],
  available: ['availability', 'vacant', 'free', 'left', 'stock', 'milega', 'khali'],
}

function stem(w: string): string {
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3)
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 4 && w.endsWith('es')) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2)
  return w
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/₹/g, ' rupees ')
    .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w))
    .map(stem)
}

export function createAssistant(kb: KbEntry[], opts: AssistantOptions) {
  // canonical word for every synonym
  const canon = new Map<string, string>()
  const addSyn = (map: Record<string, string[]>) => {
    for (const [head, list] of Object.entries(map)) {
      const h = stem(head.toLowerCase())
      canon.set(h, h)
      for (const s of list) canon.set(stem(s.toLowerCase()), h)
    }
  }
  addSyn(BASE_SYN)
  if (opts.synonyms) addSyn(opts.synonyms)
  const norm = (text: string) => tokenize(text).map((t) => canon.get(t) ?? t)

  const byId = new Map(kb.map((e) => [e.id, e]))
  const docs = kb.map((e) => {
    const weights = new Map<string, number>()
    for (const phrase of e.ask) for (const t of norm(phrase)) weights.set(t, Math.max(weights.get(t) ?? 0, 1))
    for (const k of e.keywords ?? []) for (const t of norm(k)) weights.set(t, 2.2)
    if (e.label) for (const t of norm(e.label)) weights.set(t, Math.max(weights.get(t) ?? 0, 1.4))
    const phrases = e.ask.map((p) => norm(p).join(' '))
    return { entry: e, weights, phrases }
  })
  const df = new Map<string, number>()
  for (const d of docs) for (const t of d.weights.keys()) df.set(t, (df.get(t) ?? 0) + 1)
  const idf = (t: string) => Math.log(1 + (docs.length + 1) / ((df.get(t) ?? 0) + 0.5))

  const label = (e: KbEntry) => e.label ?? e.ask[0]
  const suggest = (ids: string[]) =>
    ids
      .map((id) => byId.get(id))
      .filter((e): e is KbEntry => Boolean(e))
      .map((e) => ({ id: e.id, label: label(e) }))

  function reply(query: string): AssistantReply {
    const raw = query.trim().toLowerCase()
    const starters = suggest(opts.starters)
    if (!raw) return { kind: 'greeting', text: opts.greeting, suggestions: starters, score: 0 }
    if (/\b(are|r)\s+(you|u)\s+(a\s+)?(human|real|person|bot|robot|ai|machine)\b|\b(human|real person|insaan)\b.*\?|who am i (talking|chatting|speaking)|kaun (ho|hai)/.test(raw)) {
      return {
        kind: 'identity',
        text: `I'm an automated assistant on the ${opts.business} website, not a person. I can answer from what's written on this site and help you start an enquiry. For anything else, the team will get back to you.`,
        suggestions: starters,
        action: opts.fallbackAction,
        score: 1,
      }
    }
    const qTokens = norm(raw)
    if (qTokens.length === 0 || /^(hi+|hello+|hey+|namaste|namaskar|good (morning|afternoon|evening)|hii+)\b/.test(raw) && qTokens.length <= 2) {
      if (/^(thanks|thank you|thx|shukriya|dhanyavad|ok|okay|great|nice)\b/.test(raw)) {
        return { kind: 'thanks', text: 'Glad that helped. Anything else you would like to know?', suggestions: starters, score: 1 }
      }
      return { kind: 'greeting', text: opts.greeting, suggestions: starters, score: 1 }
    }
    if (/^(thanks|thank you|thx|shukriya|dhanyavad)\b/.test(raw) && qTokens.length <= 3) {
      return { kind: 'thanks', text: 'Glad that helped. Anything else you would like to know?', suggestions: starters, score: 1 }
    }

    const qJoined = qTokens.join(' ')
    let best: { d: (typeof docs)[number]; score: number; matched: number } | null = null
    let second = 0
    for (const d of docs) {
      let score = 0
      let matched = 0
      for (const t of new Set(qTokens)) {
        const w = d.weights.get(t)
        if (w) {
          score += w * idf(t)
          matched++
        }
      }
      if (matched > 0) {
        // reward covering most of the question, and near-exact phrasing
        score *= 0.6 + 0.4 * (matched / new Set(qTokens).size)
        if (d.phrases.some((p) => p === qJoined)) score *= 1.6
        else if (d.phrases.some((p) => p.includes(qJoined) || qJoined.includes(p))) score *= 1.25
      }
      if (!best || score > best.score) {
        second = best?.score ?? 0
        best = { d, score, matched }
      } else if (score > second) second = score
    }

    const threshold = 1.15
    if (!best || best.matched === 0 || best.score < threshold) {
      return { kind: 'unknown', text: opts.unknown, action: opts.fallbackAction, suggestions: starters, score: best?.score ?? 0 }
    }
    const e = best.d.entry
    const next = suggest(e.next ?? []).slice(0, 3)
    return {
      kind: 'answer',
      text: e.answer,
      entryId: e.id,
      action: e.action,
      suggestions: next.length ? next : starters.filter((s) => s.id !== e.id).slice(0, 3),
      score: best.score,
    }
  }

  /** Answer for a suggestion chip (exact entry). */
  function answerById(id: string): AssistantReply | null {
    const e = byId.get(id)
    if (!e) return null
    return { kind: 'answer', text: e.answer, entryId: e.id, action: e.action, suggestions: suggest(e.next ?? []).slice(0, 3), score: 99 }
  }

  return { reply, answerById, starters: () => suggest(opts.starters) }
}
