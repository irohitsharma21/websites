'use client'
import { Slip } from '@/components/make/Slip'
import { useDesign } from '@/lib/store'

export function HomeSlip() {
  const design = useDesign()
  return <Slip design={design} />
}
