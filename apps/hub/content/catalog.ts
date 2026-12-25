// The catalogue: every sample the site can show, and the categories they sit in.
// To add a sample (a chatbot, a voice agent, another website) add ONE object to `extras` below.
// See README.md → "How to add a sample".
import brandsJson from '../../../docs/brands.json'
import { samples as kitSamples, type Tier } from '@rohit/kit/sites'
import { owner } from '@rohit/kit/owner'
import { whatsappLink } from '@rohit/kit/whatsapp'
import type { ImgEntry } from '@rohit/kit/picture'
import { copy } from './copy'
import imagesJson from './images.json'
import clipsJson from './clips.json'
import type { Category, CategoryId, SampleCopy, Sector } from './types'

export type { Category, CategoryId, SampleCopy, Sector, SectorId, AddOn } from './types'

/** Build with NEXT_PUBLIC_SHOW_ALL=1 to see every sample while designing. Production uses the real flags. */
export const SHOW_ALL = process.env.NEXT_PUBLIC_SHOW_ALL === '1'

export const categories: Category[] = [
  { id: 'websites', title: 'Websites', singular: 'website', blurb: 'One finished sample for each kind of business. Open any of them on your phone.' },
  { id: 'apps', title: 'Apps', singular: 'app', blurb: 'Apps that install from the browser, with no app store. Do something on the phone and watch it reach the business.' },
  { id: 'chatbots', title: 'Chatbots', singular: 'chatbot', blurb: 'Assistants that answer customers from your own content, on your website or on WhatsApp.' },
  { id: 'voice-agents', title: 'Voice agents', singular: 'voice agent', blurb: 'Agents that pick up the phone, answer in Hindi or English, and take the booking.' },
]

export const sectors: Sector[] = [
  { id: 'food-stay', title: 'Food, stay & travel' },
  { id: 'shops', title: 'Shops & workshops' },
  { id: 'health-beauty', title: 'Health & beauty' },
  { id: 'property-home', title: 'Property & home' },
  { id: 'professional', title: 'Professional firms' },
  { id: 'education', title: 'Education' },
  { id: 'business', title: 'Companies & industry' },
  { id: 'personal-events', title: 'Personal & events' },
]

export interface Sample extends SampleCopy {
  slug: string
  /** Which shopfront on the street belongs to this sample (image key under street/on and street/off). */
  shop: string
  name: string
  category: CategoryId
  url: string
  live: boolean
  /** "concept" = a fictional business made to show the work. "real" = real, live work. */
  status: 'concept' | 'real'
  tier?: Tier
  /** One plain line about the (fictional) business. */
  descriptor: string
}

type Brand = { name: string; descriptor: string; developer?: string }
const brands = brandsJson as unknown as Record<string, Brand>

/** The 20 concept websites: URL and live flag from the kit, name from docs/brands.json, words from ./copy.ts. */
const concepts: Sample[] = kitSamples
  .filter((s) => copy[s.slug] && brands[s.slug])
  .map((s) => ({
    ...copy[s.slug],
    slug: s.slug,
    shop: s.slug,
    name: brands[s.slug].name,
    category: s.category as CategoryId,
    url: s.url,
    live: s.live,
    status: 'concept' as const,
    tier: s.tier,
    descriptor: brands[s.slug].descriptor,
  }))

/**
 * Everything that is not one of the 20 concept sites. ADD NEW SAMPLES HERE: one object each.
 * `category` decides where it appears; a category with no visible sample is not shown at all.
 */
export const extras: Sample[] = [
  {
    ...copy['gym-app'],
    slug: 'gym-app',
    shop: 'gym',
    name: `${brands.gym.name} app`,
    category: 'apps',
    url: `${kitSamples.find((s) => s.slug === 'gym')?.url.replace(/\/$/, '')}/app/`,
    live: true,
    status: 'concept',
    descriptor: 'The members’ app of a strength gym in Mohali.',
  },
]

export const allSamples: Sample[] = [...concepts, ...extras]

/** What visitors can see: live samples only (or all of them with NEXT_PUBLIC_SHOW_ALL=1). */
export const samples: Sample[] = allSamples.filter((s) => s.live || SHOW_ALL)

export function getSample(slug: string): Sample | undefined {
  return samples.find((s) => s.slug === slug)
}

export const visibleCategories: Category[] = categories.filter((c) => samples.some((s) => s.category === c.id))
export const visibleSectors: Sector[] = sectors.filter((x) => samples.some((s) => s.sector === x.id))
export const websites: Sample[] = samples.filter((s) => s.category === 'websites')
export const appSamples: Sample[] = samples.filter((s) => s.category === 'apps')
export const conceptCount = samples.filter((s) => s.status === 'concept').length

/** List order: by sector, then business type; a concept before the real one of the same type. */
export const listed: Sample[] = [...samples].sort((a, b) => {
  const sa = sectors.findIndex((x) => x.id === a.sector)
  const sb = sectors.findIndex((x) => x.id === b.sector)
  if (sa !== sb) return sa - sb
  if (a.businessType !== b.businessType) return a.businessType.localeCompare(b.businessType)
  return a.status === b.status ? 0 : a.status === 'concept' ? -1 : 1
})

// ── media ──────────────────────────────────────────────────────────────
export interface Clip {
  mp4: string
  webm?: string
  poster: string
  w: number
  h: number
  seconds: number
}
const images = imagesJson as unknown as Record<string, ImgEntry>
const clips = clipsJson as unknown as Record<string, Clip>

export function img(key: string): ImgEntry | undefined {
  return images[key]
}
export interface SampleMedia {
  desktop?: ImgEntry
  phone?: ImgEntry
  clip?: Clip
  /** The sample's lit shopfront from the street: always there, used when no capture exists yet. */
  shopOn?: ImgEntry
  shopOff?: ImgEntry
}
export function mediaFor(s: Sample): SampleMedia {
  return {
    desktop: images[`samples/${s.slug}/desktop`],
    phone: images[`samples/${s.slug}/phone`],
    clip: clips[s.slug],
    shopOn: images[`street/on/${s.shop}`],
    shopOff: images[`street/off/${s.shop}`],
  }
}

/** Each sample's own signature colour: the ground behind its pictures (an average of the picture is only grey). */
const GROUND: Record<string, string> = {
  realestate: '#0b2a4a', garage: '#c81e18', hotel: '#6f5f86', jewellery: '#4a1520', travel: '#e8541f', interiors: '#5f7a63',
  portfolio: '#6d6660', restaurant: '#0f4c45', store: '#b4641c', gym: '#1f3bff', cafe: '#c98a1b', salon: '#a03a22', weddings: '#e09a10',
  'gym-app': '#4a0b86',
  company: '#00594c', clinic: '#ee5f3e', lawfirm: '#6b0f1a', accountants: '#1c5236', school: '#2f7fd0', saas: '#7fb800', industrial: '#0f6f98',
}
export function groundFor(s: Sample): string {
  return GROUND[s.slug] ?? images[`samples/${s.slug}/desktop`]?.color ?? '#16263f'
}

/** Samples whose website has a working assistant today. The services panel links to them. */
const WITH_ASSISTANT = ['clinic', 'hotel', 'store', 'realestate']
export const chatSamples: Sample[] = WITH_ASSISTANT.flatMap((slug) => samples.filter((s) => s.slug === slug))

// ── contact ────────────────────────────────────────────────────────────
export function waMessage(s?: Sample): string {
  // the visitor is speaking, so "I" stays; the greeting is to the studio
  const hi = `Hi ${owner.brand},`
  if (!s) return `${hi} I saw your website samples. I’d like to talk about a website for my business.`
  if (s.status === 'real') return `${hi} I saw the ${s.typeNoun} on your site that is marked as real work. I’d like something of that kind for myself.`
  const cat = categories.find((c) => c.id === s.category)?.singular ?? 'website'
  return `${hi} I saw the ${s.typeNoun} ${cat} sample. I’d like something similar for my business.`
}
export function waLink(s?: Sample): string {
  return whatsappLink(owner.whatsapp, waMessage(s))
}
