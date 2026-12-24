'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { conceptLink } from '@rohit/kit/concept'
import { useShop } from '@/lib/shop'
import { shop } from '@/content/info'
import { TYPES } from '@/content/lamps'
import { Basket } from './icons'
import s from './ui.module.css'

export function Header() {
  const { lit, count, allOff, ready } = useShop()
  const path = usePathname()
  const cur = (p: string) => (path?.startsWith(p) ? ('page' as const) : undefined)
  return (
    <header className={s.bar}>
      <Link href="/" className={s.mark} aria-label="Peeli Batti, home">
        <span className={s.bulb} data-on={lit.length > 0} aria-hidden="true" />
        Peeli Batti
      </Link>
      <nav className={s.nav} aria-label="Main">
        {lit.length > 0 && (
          <button type="button" className={`${s.litBtn} ${s.hideS}`} onClick={allOff}>
            <span className="num">{lit.length}</span> on · switch all off
          </button>
        )}
        <Link href="/shop/" aria-current={cur('/shop') ?? cur('/lamp')}>Shop</Link>
        <Link href="/help/" aria-current={cur('/help')}>Help</Link>
        <Link href="/cart/" aria-current={cur('/cart')} aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
          <Basket />
          <span className={s.hideS}>Cart</span>
          {ready && count > 0 && <span className={s.badge}>{count}</span>}
        </Link>
      </nav>
    </header>
  )
}

export function Footer() {
  const c = conceptLink('store')
  const { lit, allOff } = useShop()
  return (
    <footer className={`night ${s.foot}`}>
      <div>
        <h2>Peeli Batti</h2>
        <p>Lamps in brass, cane and glass, made at our workshop and sent across India.</p>
        <p style={{ marginTop: 10 }}>
          {shop.address}
          <br />
          <span className="num">{shop.phone}</span> · {shop.hours}
        </p>
        {lit.length > 0 && (
          <p>
            <button type="button" className={s.textLink} onClick={allOff}>
              <span>{lit.length === 1 ? 'Leaving? Switch the lamp off' : `Leaving? Switch all ${lit.length} off`}</span>
            </button>
          </p>
        )}
      </div>
      <nav aria-label="Lamps">
        <h2>Lamps</h2>
        <ul>
          {TYPES.map((t) => (
            <li key={t.id}><Link href={`/shop/?type=${t.id}`}>{t.plural}</Link></li>
          ))}
          <li><Link href="/shop/">All twelve</Link></li>
        </ul>
      </nav>
      <nav aria-label="Help">
        <h2>Good to know</h2>
        <ul>
          <li><Link href="/help/#delivery">Delivery</Link></li>
          <li><Link href="/help/#returns">Returns and warranty</Link></li>
          <li><Link href="/help/#bulbs">Bulbs and fitting</Link></li>
          <li><Link href="/help/#care">Care</Link></li>
          <li><button type="button" onClick={() => window.dispatchEvent(new Event('pb:ask'))}>Ask a question</button></li>
        </ul>
      </nav>
      <p className={s.concept}>
        <a href={c.href} title={c.title} target="_blank" rel="noopener">{c.label} ↗</a>
        <span>{c.disclosure}</span>
      </p>
      <div className={s.footWord} aria-hidden="true" data-clear data-t="PEELI BATTI" />
    </footer>
  )
}
