import type { ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'
import Lost from '@/components/Lost'

export const metadata = { title: 'Page not found' }

const img = images as unknown as Record<string, ImgEntry>

export default function NotFound() {
  return <Lost day={img['room/lost-day']} night={img['room/lost-night']} />
}
