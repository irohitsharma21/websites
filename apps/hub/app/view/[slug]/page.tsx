// A sample, opened inside this site: the sample fills the screen under a slim bar that always offers the way back.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { categories, getSample, samples, waLink } from '@/content/catalog'
import { Viewer } from '@/components/view/Viewer'

export const dynamicParams = false

export function generateStaticParams() {
  return samples.map((x) => ({ slug: x.slug }))
}

const kindOf = (id: string) => categories.find((c) => c.id === id)?.singular ?? 'website'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const x = getSample(slug)
  if (!x) return {}
  return {
    title: `${x.name}: the sample ${kindOf(x.category)}, live`,
    description: `${x.pitch} Use the sample itself here, then come back.`,
    // the page about the sample is the one to index; this one only frames it
    alternates: { canonical: `/websites/${x.slug}/` },
    robots: { index: false, follow: true },
  }
}

export default async function ViewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const x = getSample(slug)
  if (!x) notFound()
  return <Viewer slug={x.slug} name={x.name} kind={kindOf(x.category)} url={x.url} wa={waLink(x)} />
}
