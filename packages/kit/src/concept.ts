// Every sample carries a small "Concept by Rohit Sharma" link back to the main site.
// This file supplies the text and target only — each sample styles the link itself.
import { hub } from './sites'

export interface ConceptLink {
  label: string
  href: string
  title: string
  /** One plain sentence a sample can show in its footer or a disclosure. */
  disclosure: string
}
export function conceptLink(slug: string): ConceptLink {
  return {
    label: 'Concept by Rohit Sharma',
    href: `${hub.url}/websites/${slug}/`,
    title: 'A concept website for a fictional business, designed and built by Rohit Sharma',
    disclosure:
      'This is a concept website. The business is fictional, and forms on this site are demos that send nothing.',
  }
}
