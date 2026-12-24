import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { lamps, bySlug } from '@/content/lamps'
import { Product } from '@/components/Product'

export const dynamicParams = false
export function generateStaticParams() {
  return lamps.map((l) => ({ slug: l.slug }))
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const lamp = bySlug((await params).slug)
  return lamp ? { title: `${lamp.name}, ${lamp.kind.toLowerCase()}`, description: lamp.line } : {}
}
export default async function LampPage({ params }: { params: Promise<{ slug: string }> }) {
  const lamp = bySlug((await params).slug)
  if (!lamp) notFound()
  return <Product slug={lamp.slug} />
}
