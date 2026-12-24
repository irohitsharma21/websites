// How a typed question is answered: which rule applies, and in which language.
// No React here, so the rules can be tested on their own.
import { createAssistant, type KbEntry } from '@rohit/kit/assistant'
import { entries, isEmergency, isOtherService, MEDICAL_RE, STARTERS, TEXT, type Entry } from '@/content/kb'
import type { L } from '@/content/data'

/** en, hi = Devanagari, hg = Hindi in Roman letters. Undefined: follow the language of the page. */
export type Voice = 'en' | 'hi' | 'hg'
export interface Reply {
  text: L
  voice?: Voice
  action?: Entry['action']
  chips?: string[]
}

const HI_STOP = new Set('है हैं क्या का की के को में से पर और या तो भी हूँ मुझे मेरा मेरी मेरे आप यह वह कि कब कैसे कौन सा सी होता होती करें करना करनी लिए जी'.split(' '))
const SYN = {
  doctor: ['dr', 'daktar', 'doctors', 'specialist'],
  report: ['reports', 'result', 'results'],
  test: ['tests', 'jaanch', 'janch', 'checkup'],
}
export const byId = new Map(entries.map((e) => [e.id, e]))

const HG_WORDS = new Set(
  'hai hain hoon hun hu ho hua hui hue kya kyu kyun kab kahan kaha kidhar kaise kaisa kaun kaunsa konsa kitna kitne kitni ka ki ke ko se mein mai main mera meri mere mujhe mujhko hum hame hamare humko aap aapka aapke aapki uska uski unka unki iska inka nahi nahin nhi nai haan chahiye chaiye karna karni karne karwana karana karein karo kare lagta lagti lagte lagega lagegi milega milegi milta milti hota hoti hote raha rahi rahe gaya gayi gaye tha thi bhi aur ya abhi aaj kal subah shaam sham raat dopahar kholta khulta khulega khula khuli band baje paise paisa rupaye dikhana dikhane lagana lena dena batao bataiye bataye bata sakte sakta sakti wala wali yahan yaha wahan ghar gaadi gadi dard bukhar bukhaar khansi khaansi zukam jukam sardi ghutna ghutne kamar pet daant dant khujli dawa dawai ilaj ilaaj jaanch janch samay din baad pehle dobara liye saath bachcha bachche baccha bacche bachha bachchon bacho khoon khun saans sans seene seena sine chhati chati dil chakkar behosh takleef taklif bimar beemar tabiyat shukriya dhanyavad kripya paas kitni kaisi baithte baithti baithta'.split(' '),
)
const EN_WORDS = new Set(
  'what when where which who whom why how is are was were am do does did can could should would will may i my me we our you your the a an of for in on at to from with and or have has had this that it there any want need please tell give much many long open not does take get see find know yes'.split(' '),
)

export function voiceOf(q: string, page: 'en' | 'hi' = 'en'): Voice | undefined {
  if (/[\u0900-\u097f]/.test(q)) return 'hi'
  let hg = 0
  let en = 0
  for (const w of q.toLowerCase().split(/[^a-z]+/)) {
    if (HG_WORDS.has(w)) hg++
    else if (EN_WORDS.has(w)) en++
  }
  // a bare word ("parking", "chest pain") is either language: keep the page's, in the letters that were typed
  if (!hg && !en) return /[a-z]/i.test(q) ? (page === 'hi' ? 'hg' : 'en') : undefined
  return hg >= en ? 'hg' : 'en'
}

const engine = (lang: 'en' | 'hi') =>
  createAssistant(
    entries.map((e): KbEntry => ({ id: e.id, ask: lang === 'hi' ? e.askHi : e.ask, keywords: lang === 'hi' ? e.keywordsHi : e.keywords, answer: e.id, label: e.label[lang] })),
    { business: 'Tasalli Clinic', unknown: '', greeting: '', starters: STARTERS, synonyms: SYN },
  )
const engines = { en: engine('en'), hi: engine('hi') }

export function answer(q: string, page: 'en' | 'hi' = 'en'): Reply {
  const voice = voiceOf(q, page)
  // First, before every other rule: the 112 answer alone. No booking button, no suggestions.
  if (isEmergency(q)) return { text: TEXT.emergency, voice }
  const book = byId.get('book')!.action
  if (isOtherService(q) && !MEDICAL_RE.test(q.replace(/\b(treat|treatment|ilaj|ilaaj)\b|इलाज/gi, ' '))) {
    return { text: TEXT.otherService, voice, action: book, chips: ['departments', 'contact', 'tests'] }
  }
  if (MEDICAL_RE.test(q.replace(/(general|family) medicine|medicine (doctor|department)|medical store|dawa(i|a)?y?i? ki du[kc]+aa?n|जनरल मेडिसिन|दवा(ई|इयों)? (की )?दुकान/gi, ' '))) {
    return { text: TEXT.medical, voice, action: book, chips: ['departments', 'emergency'] }
  }
  if (/इंसान|रोबोट|मशीन हो|(कौन|क्या) हो (आप|तुम)|आप कौन|तुम कौन|(aap|tum) kaun|insaan (ho|hai)/i.test(q)) return { text: TEXT.identity, voice, chips: STARTERS }
  if (/^\s*(धन्यवाद|शुक्रिया|थैंक)/.test(q)) return { text: TEXT.thanks, voice, chips: STARTERS }
  if (/^\s*(नमस्ते|नमस्कार|हैलो|हेलो|राम राम)[\s।!.]*$/.test(q)) return { text: TEXT.greeting, voice, chips: STARTERS }
  const cleaned =
    voice === 'hi'
      ? q
          .replace(/[।?!.,]/g, ' ')
          .split(/\s+/)
          .filter((w) => !HI_STOP.has(w))
          .join(' ')
      : q
  let r = engines[voice === 'hi' ? 'hi' : 'en'].reply(cleaned)
  if (r.kind === 'unknown' && voice === 'hi') r = engines.en.reply(q)
  if (r.kind === 'greeting') return { text: TEXT.greeting, voice, chips: STARTERS }
  if (r.kind === 'identity') return { text: TEXT.identity, voice, chips: STARTERS }
  if (r.kind === 'thanks') return { text: TEXT.thanks, voice, chips: STARTERS }
  const e = r.entryId ? byId.get(r.entryId) : undefined
  if (r.kind === 'unknown' || !e) return { text: TEXT.unknown, voice, action: book, chips: STARTERS }
  return { text: e.answer, voice, action: e.action, chips: e.next ?? STARTERS }
}
