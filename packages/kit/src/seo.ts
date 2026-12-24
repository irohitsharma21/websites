// Metadata plumbing shared by every site. No visual output.
import type { Metadata, Viewport } from 'next'

export interface SeoInput {
  /** Site (business) name, used in the title template and Open Graph. */
  siteName: string
  /** Title of the home page (shown alone, without the template). */
  title: string
  description: string
  /** Canonical origin, e.g. siteUrl('hotel') from @rohit/kit/sites. */
  url: string
  /** Path of the share image inside /public. 1200x630, under 300 KB. */
  ogImage?: string
  ogImageAlt?: string
  /** Samples are fictional businesses, so they stay out of search engines by default. */
  index?: boolean
  locale?: string
}

/** Root-layout metadata. Inner pages just export `{ title, description }`. */
export function buildMetadata(i: SeoInput): Metadata {
  const image = i.ogImage ?? '/og.jpg'
  return {
    metadataBase: new URL(i.url),
    title: { default: i.title, template: `%s · ${i.siteName}` },
    description: i.description,
    applicationName: i.siteName,
    alternates: { canonical: '/' },
    robots: i.index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: 'website',
      siteName: i.siteName,
      title: i.title,
      description: i.description,
      url: i.url,
      locale: i.locale ?? 'en_IN',
      images: [{ url: image, width: 1200, height: 630, alt: i.ogImageAlt ?? i.title }],
    },
    twitter: { card: 'summary_large_image', title: i.title, description: i.description, images: [image] },
    formatDetection: { telephone: false, address: false, email: false },
  }
}

export function buildViewport(themeColor: string): Viewport {
  return { width: 'device-width', initialScale: 1, themeColor, colorScheme: 'light dark' }
}

/** Serialise a schema.org object for <script type="application/ld+json" dangerouslySetInnerHTML>. */
export function jsonLd(data: Record<string, unknown>): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') }
}
