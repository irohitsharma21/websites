// The plain list of samples: a first-class view, and the default when the street cannot run.
// This file picks the few fields a row needs (so the whole catalogue is not shipped to the browser);
// SampleListClient.tsx adds the filters.
import type { ImgEntry } from '@rohit/kit/picture'
import { listed, mediaFor, sectors, visibleCategories, visibleSectors, waLink } from '@/content/catalog'
import { SampleListClient, type Row } from './SampleListClient'

const slim = (e: ImgEntry): ImgEntry => ({ ...e, blur: '' })

export function SampleList({ compact = false, id }: { compact?: boolean; id?: string }) {
  const rows: Row[] = listed.map((s) => {
    const m = mediaFor(s)
    const sectorTitle = sectors.find((x) => x.id === s.sector)?.title ?? ''
    return {
      slug: s.slug,
      shop: s.shop,
      name: s.name,
      businessType: s.businessType,
      place: s.place,
      pitch: s.pitch,
      kind: s.kind,
      status: s.status,
      url: s.url,
      sector: s.sector,
      category: s.category,
      hay: [s.name, s.businessType, s.typeNoun, ...s.alsoFor, sectorTitle].join(' | ').toLowerCase(),
      thumb: m.desktop ? { kind: 'desktop', img: slim(m.desktop) } : m.shopOn ? { kind: 'shop', img: slim(m.shopOn) } : null,
    }
  })
  return (
    <SampleListClient
      id={id}
      compact={compact}
      rows={rows}
      categories={visibleCategories.map((c) => ({ id: c.id, title: c.title, blurb: c.blurb }))}
      sectors={visibleSectors.map((x) => ({ id: x.id, title: x.title }))}
      wa={waLink()}
    />
  )
}
