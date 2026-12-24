// The single source of truth for every site's URL. The main site reads this file.
// scripts/deploy.mjs rewrites data/sites.json after each successful deployment.
import data from '../data/sites.json'

export type Tier = 'cinematic' | 'crafted' | 'professional'
export interface SampleSite {
  slug: string
  businessType: string
  tier: Tier
  category: string
  project: string
  url: string
  live: boolean
  devPort: number
  servePort: number
}
export const hub = data.hub
export const samples = data.samples as SampleSite[]
export function sampleBySlug(slug: string): SampleSite | undefined {
  return samples.find((s) => s.slug === slug)
}
/** Canonical URL of a site (sample slug or "hub"). */
export function siteUrl(slug: string): string {
  if (slug === 'hub') return hub.url
  const s = sampleBySlug(slug)
  if (!s) throw new Error(`Unknown site: ${slug}`)
  return s.url
}
