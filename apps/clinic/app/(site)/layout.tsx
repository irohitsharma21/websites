import type { ReactNode } from 'react'
import { Shell } from '@/components/Chrome'

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>
}
