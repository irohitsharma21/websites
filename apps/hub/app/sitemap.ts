import type { MetadataRoute } from 'next'
import { samples } from '@/content/catalog'
import { SITE_URL } from '../site'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/websites/`, priority: 0.9 },
    ...['chat', 'voice', 'documents', 'builder'].map((d) => ({ url: `${SITE_URL}/demos/${d}/`, priority: 0.8 })),
    ...samples.map((x) => ({ url: `${SITE_URL}/websites/${x.slug}/`, priority: 0.7 })),
  ]
}
