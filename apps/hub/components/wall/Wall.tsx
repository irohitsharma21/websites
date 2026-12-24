// The wall of samples: every live sample as a large moving preview in a bento grid.
// This file picks the few fields a card needs (so the whole catalogue is not shipped to the browser);
// WallClient.tsx adds the filters, the search and the motion.
import { owner } from '@rohit/kit/owner'
import type { ImgEntry } from '@rohit/kit/picture'
import { img, listed, mediaFor, sectors, visibleCategories, visibleSectors, waLink } from '@/content/catalog'
import { WallClient, type Card, type Shape } from './WallClient'

const slim = (e: ImgEntry): ImgEntry => ({ ...e, blur: '' })
const fileAt = (e: ImgEntry, target: number) => `${e.src}-${e.widths.find((x) => x >= target) ?? e.widths[e.widths.length - 1]}.webp`

/** The rhythm of the wall: a large card, two small, a tall one with the phone view, four small, a large one on the right. */
const RHYTHM: Shape[] = ['big', 'screen', 'screen', 'duo', 'screen', 'screen', 'screen', 'screen', 'bigR']

/** Words a business owner might type that the copy does not already contain. */
const EXTRA: Record<string, string> = {
  realestate: 'property flats apartments builder real estate housing society plots',
  garage: 'car bike mechanic workshop service centre automobile',
  hotel: 'hotel resort stay rooms lodge',
  jewellery: 'jewelry jeweller jewellers gold diamond ornaments',
  travel: 'tour tours trek trekking trip holiday travels',
  interiors: 'interior interiors designer decor home',
  portfolio: 'photographer photography portfolio personal artist',
  restaurant: 'restaurant food dining hotel eatery dhaba cafe',
  store: 'shop store ecommerce e-commerce online selling products boutique',
  gym: 'gym fitness yoga trainer workout',
  cafe: 'bakery cafe café coffee cakes sweets',
  salon: 'salon parlour parlor beauty spa hair makeup',
  weddings: 'wedding weddings event events planner decor shaadi',
  company: 'company corporate logistics transport firm business',
  clinic: 'clinic doctor doctors hospital dentist dental medical health',
  lawfirm: 'lawyer lawyers advocate vakil legal law',
  accountants: 'ca chartered accountant accountants tax gst audit',
  school: 'school coaching tuition institute academy classes college education',
  saas: 'software startup start-up app saas tech it product',
  industrial: 'factory manufacturer manufacturing exporter industry machines',
  'rohit-sharma': 'portfolio personal engineer developer resume cv',
}

export function Wall({ compact = false, id, wide = false }: { compact?: boolean; id?: string; wide?: boolean }) {
  const cards: Card[] = listed.map((s, i) => {
    const m = mediaFor(s)
    const sectorTitle = sectors.find((x) => x.id === s.sector)?.title ?? ''
    const shot = m.clip ? (img(m.clip.poster) ?? m.desktop) : m.desktop
    let shape: Shape = RHYTHM[i % RHYTHM.length]
    if (!shot) shape = 'poster'
    else if (shape === 'duo' && !m.phone) shape = 'screen'
    return {
      slug: s.slug,
      shop: s.shop,
      name: s.name,
      businessType: s.businessType,
      typeNoun: s.typeNoun,
      pitch: s.pitch,
      status: s.status,
      url: s.url,
      sector: s.sector,
      category: s.category,
      hay: [s.name, s.businessType, s.typeNoun, ...s.alsoFor, sectorTitle, EXTRA[s.slug] ?? ''].join(' | ').toLowerCase(),
      shape,
      color: shot?.color ?? '#16263f',
      clip: m.clip && shot ? { mp4: m.clip.mp4, webm: m.clip.webm, poster: fileAt(shot, shape === 'big' || shape === 'bigR' ? 1080 : 768) } : undefined,
      shot: shot ? slim(shot) : undefined,
      phone: shape === 'duo' && m.phone ? slim(m.phone) : undefined,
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
    />
  )
}
