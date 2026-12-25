// Shapes of the catalogue data. Copy lives in ./copy.ts, the list itself in ./catalog.ts.

export type CategoryId = 'websites' | 'apps' | 'chatbots' | 'voice-agents'

export interface Category {
  id: CategoryId
  /** Plural, as a heading: "Websites". */
  title: string
  /** Singular, in sentences: "website". */
  singular: string
  /** One sentence shown under the heading. */
  blurb: string
}

export type SectorId =
  | 'food-stay'
  | 'health-beauty'
  | 'shops'
  | 'property-home'
  | 'professional'
  | 'education'
  | 'business'
  | 'personal-events'

export interface Sector {
  id: SectorId
  title: string
}

export interface AddOn {
  /** e.g. "WhatsApp booking alerts" */
  title: string
  /** One sentence, in the business owner's terms. */
  detail: string
}

/** Everything written about one sample. Keyed by slug in ./copy.ts. */
export interface SampleCopy {
  /** As a label: "Restaurant", "Law firm", "Chartered accountants". */
  businessType: string
  /** Inside a sentence and in the WhatsApp message: "restaurant", "law firm", "CA firm". */
  typeNoun: string
  sector: SectorId
  /** Similar businesses this sample would suit, lower case: ["dhaba", "cloud kitchen", "banquet hall"]. */
  alsoFor: string[]
  /** Where the fictional business is: "Sunder Nagar, New Delhi". */
  place: string
  /** One line, at most ~90 characters: what a visitor gets on this site. */
  pitch: string
  /** The one thing to try first, as an instruction: "Move through the dishes and watch the table change." */
  moment: string
  /** 3–4 results for the owner of such a business, in their words. */
  does: string[]
  /** 4–6 things that really work on the sample. */
  features: string[]
  /** 3–4 things the studio can add for this kind of business. */
  addOns: AddOn[]
  /** Two or three words for the list: "3D building + flat finder". */
  kind: string
}
