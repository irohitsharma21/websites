import Link from 'next/link'
import { bySlug } from '@/content/lamps'
import { LoneLamp } from '@/components/Small'
import { Arrow } from '@/components/icons'
import ui from '@/components/ui.module.css'
import s from '@/components/buy.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className={s.lost}>
      <div>
        <h1>Nobody left a light on here.</h1>
        <p>This page does not exist, or the lamp has been taken off the shelf. There is one lamp in the room, though. Switch it on, then find your way back.</p>
        <Link href="/shop/" className={ui.btn}>See all lamps <Arrow /></Link>
      </div>
      <LoneLamp lamp={bySlug('moti')!} />
    </div>
  )
}
