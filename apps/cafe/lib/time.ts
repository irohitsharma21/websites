// India Standard Time, whatever the visitor's own timezone is. IST is UTC+5:30 with no daylight saving.
const IST_OFFSET_MS = 330 * 60 * 1000

export interface IstNow {
  /** Minutes since midnight in India. */
  min: number
  sec: number
  /** Milliseconds since epoch shifted so that getUTC* reads India's wall clock. */
  shifted: number
}

export function istNow(): IstNow {
  const shifted = Date.now() + IST_OFFSET_MS
  const d = new Date(shifted)
  return { min: d.getUTCHours() * 60 + d.getUTCMinutes(), sec: d.getUTCSeconds(), shifted }
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** India's date, `offset` days from today: { day: 'Friday', short: 'Fri', date: '25 Dec' } */
export function istDate(offset = 0) {
  const d = new Date(Date.now() + IST_OFFSET_MS + offset * 86400000)
  const day = DAYS[d.getUTCDay()]
  return { day, short: day.slice(0, 3), date: `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`, year: d.getUTCFullYear() }
}

/** 965 -> "4:05 pm", with a no-break space so "pm" never drops to its own line. */
export function fmtClock(min: number): string {
  const m = ((Math.round(min) % 1440) + 1440) % 1440
  const h = Math.floor(m / 60)
  const mm = m % 60
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(mm).padStart(2, '0')}\u00a0${h < 12 ? 'am' : 'pm'}`
}

/** 7 -> "7 min", 65 -> "1 h 5 min", 120 -> "2 h". One unbreakable piece. */
export function fmtSpan(mins: number): string {
  const m = Math.max(0, Math.round(mins))
  if (m < 60) return `${m}\u00a0min`
  const h = Math.floor(m / 60)
  const r = m % 60
  return r === 0 ? `${h}\u00a0h` : `${h}\u00a0h\u00a0${r}\u00a0min`
}

export const clampDay = (m: number) => Math.min(1439, Math.max(0, m))
