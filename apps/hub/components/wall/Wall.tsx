// The wall of samples: every live sample as a large moving preview in a bento grid.
// This file picks the few fields a card needs (so the whole catalogue is not shipped to the browser);
// WallClient.tsx adds the filters, the search and the motion.
import { owner } from '@rohit/kit/owner'
import type { ImgEntry } from '@rohit/kit/picture'
import { groundFor, img, listed, mediaFor, sectors, visibleCategories, visibleSectors, waLink } from '@/content/catalog'
import { WallClient, type Card } from './WallClient'

const slim = (e: ImgEntry): ImgEntry => ({ ...e, blur: '' })
const fileAt = (e: ImgEntry, target: number) => `${e.src}-${e.widths.find((x) => x >= target) ?? e.widths[e.widths.length - 1]}.webp`

/** Words a business owner might type that the copy does not already contain. */
const EXTRA: Record<string, string> = {
  realestate: 'property flats apartments builder real estate housing society plots',
  garage: 'car bike mechanic workshop service centre automobile',
  hotel: 'hotel resort stay rooms lodge',
  jewellery: 'jewelery jewelry jeweller jewellers gold diamond ornaments',
  travel: 'tour tours trek trekking trip holiday travels',
  interiors: 'interior interiors designer decor home',
  portfolio: 'photographer photography portfolio personal artist',
  restaurant: 'restaurant food dining hotel eatery dhaba cafe',
  store: 'shop store ecommerce e-commerce online selling products boutique kirana grocery general pharmacy chemist medical supermarket dukaan',
  gym: 'gym fitness yoga trainer workout',
  'gym-app': 'app apps mobile android iphone booking bookings appointment appointments members',
  cafe: 'bakery cafe café coffee cakes sweets mithai halwai',
  salon: 'salon parlour parlor beauty spa hair makeup',
  weddings: 'wedding weddings event events planner decor shaadi',
  company: 'company corporate logistics transport firm business',
  clinic: 'clinic doctor doctors hospital dentist dental medical health',
  lawfirm: 'lawyer lawyers advocate vakil legal law',
  accountants: 'ca chartered accountant accountants tax gst audit',
  school: 'school coaching tuition institute academy classes college education',
  saas: 'software startup start-up app saas tech it product',
  industrial: 'factory manufacturer manufacturing exporter industry machines',
}

export function Wall({ compact = false, id, wide = false }: { compact?: boolean; id?: string; wide?: boolean }) {
  const cards: Card[] = listed.map((s) => {
    const m = mediaFor(s)
    const sectorTitle = sectors.find((x) => x.id === s.sector)?.title ?? ''
    const shot = m.clip ? (img(m.clip.poster) ?? m.desktop) : m.desktop
    return {
      slug: s.slug,
      shop: s.shop,
      name: s.name,
      businessType: s.businessType,
      typeNoun: s.typeNoun,
      pitch: s.pitch,
      moment: s.moment,
      status: s.status,
      url: s.url,
      sector: s.sector,
      category: s.category,
      hay: [s.name, s.businessType, s.typeNoun, ...s.alsoFor, sectorTitle, EXTRA[s.slug] ?? ''].join(' | ').toLowerCase(),
      color: groundFor(s),
      clip: m.clip && shot ? { mp4: m.clip.mp4, webm: m.clip.webm, poster: fileAt(shot, 1080) } : undefined,
      shot: shot ? slim(shot) : undefined,
      phone: m.phone ? slim(m.phone) : undefined,
      shopOn: !shot && m.shopOn ? slim(m.shopOn) : undefined,
    }
  })
  return (
    <WallClient
      id={id}
      compact={compact}
      wide={wide}
      cards={cards}
      categories={visibleCategories.map((c) => ({ id: c.id, title: c.title, blurb: c.blurb }))}
      sectors={visibleSectors.map((x) => ({ id: x.id, title: x.title }))}
      wa={waLink()}
      waNumber={owner.whatsapp}
      brand={owner.brand}
    />
  )
}
