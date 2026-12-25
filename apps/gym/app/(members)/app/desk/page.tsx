import type { Metadata } from 'next'
import { DeskPage } from '@/components/heat/Stage'

export const metadata: Metadata = { title: 'Front desk', description: 'The gym’s side of the Bhaar members’ app: who booked, who has arrived, who cannot come. A demo with made-up names.' }

export default function Page() {
  return <DeskPage />
}
