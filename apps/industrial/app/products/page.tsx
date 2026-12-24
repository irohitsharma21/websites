import type { Metadata } from 'next'
import { Catalogue } from '@/components/Catalogue'
import { products } from '@/content/products'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Product catalogue',
  description: 'All Varpal valve series. Filter by type, body material, size, pressure class, end connection and service; sort, compare and add to a quote request list.',
  alternates: { canonical: '/products/' },
}

export default function ProductsPage() {
  return (
    <div className={`wrap ${s.page}`}>
      <header className={s.top}>
        <h1>Product catalogue</h1>
        <p>
          {products.length} series, DN 15 to DN 600. Pick a size and the add buttons carry it into your RFQ list. Tick up
          to four series to compare them.
        </p>
      </header>
      <Catalogue />
    </div>
  )
}
