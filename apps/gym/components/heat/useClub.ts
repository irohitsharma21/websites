'use client'
import { useCallback, useEffect, useState } from 'react'
import { useLocalState } from '@rohit/kit/storage'
import { EMPTY, STORE, dayAt, phaseOf, reduce, slotsOn, type Action, type State } from '@/lib/heat/club'

/** The phone and the front desk read the same record, in this tab and in any other tab of this browser. */
export function useClub() {
  const [raw, set, ready] = useLocalState<State>(STORE, EMPTY)
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 20000)
    return () => window.clearInterval(id)
  }, [])
  const act = useCallback((a: Action) => set((st) => reduce({ ...EMPTY, ...st }, a)), [set])
  return { st: { ...EMPTY, ...raw }, act, now: ready ? now : null }
}
export type Club = ReturnType<typeof useClub>

/** Today, unless today's classes are finished. */
export function firstDay(now: Date) {
  for (let i = 0; i < 7; i++) if (slotsOn(dayAt(now, i)).some((x) => phaseOf(x, now) !== 'over')) return i
  return 0
}
