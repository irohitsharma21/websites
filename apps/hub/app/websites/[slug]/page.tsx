import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { owner } from '@rohit/kit/owner'
import { getSample, samples } from '@/content/catalog'
import { SiteHeader } from '@/components/SiteHeader'
import { CasePage, caseWords } from '@/components/wall/CasePage'

export const dynamicParams = false

export function generateStaticParams() {
  return samples.map((x) => ({ slug: x.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const x = getSample(slug)
  if (!x) return {}
  const w = caseWords(x)
  const title = x.status === 'real' ? `${x.businessType} — real work — ${x.name}` : `${x.businessType} ${w.cat} sample — ${x.name}`
  const description =
    x.status === 'real'
      ? `${x.pitch} See what a site like this does and what we can add.`
      : `${x.pitch} A concept ${w.cat} for a fictional ${x.typeNoun}, by ${owner.brand}: see what it does and what we can add.`
  const url = `/websites/${x.slug}/`
  return {
    title,
    description,
    alternates: { canonical: url },
    // a page-level openGraph replaces the root one, so the share image is repeated here
    openGraph: { type: 'website', siteName: owner.brand, locale: 'en_IN', title, description, url, images: [{ url: '/og.jpg', width: 1200, height: 630, alt: title }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
  }
}

export default async function SamplePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const x = getSample(slug)
  if (!x) notFound()
  return (
    <>
      <SiteHeader />
      <CasePage sample={x} />
    </>
  )
}
