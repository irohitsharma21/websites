import Hero from '@/components/Hero'
import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <main className={s.og}>
      <Hero poster />
    </main>
  )
}
