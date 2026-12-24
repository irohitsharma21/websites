import { practices } from '@/content/practices'
import { situations } from '@/content/situations'

/** What the finder needs in the browser: the sentences, where each belongs, and the matching weights. */
export function finderEntries() {
  return situations.map((s) => ({
    id: s.id,
    said: s.said,
    practice: practices.find((p) => p.slug === s.practice)!.name,
    forum: s.forum,
    need: s.need,
    w: s.w,
  }))
}
export const areaNames = () => Object.fromEntries(practices.map((p) => [p.slug, p.name]))
