'use client'
import { useEffect, useRef } from 'react'

/**
 * Keeps a calculator's inputs in the address bar so the working can be shared by link.
 * `read` is called once on mount with the current query; after that every change is written back.
 */
export function useQuery(values: Record<string, string | number | null>, read: (get: (k: string) => string | null) => void) {
  const first = useRef<string | null>(null)
  const key = JSON.stringify(values)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    read((k) => q.get(k))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (first.current === null) {
      first.current = key
      return
    }
    if (first.current === key && !window.location.search) return
    first.current = ''
    const q = new URLSearchParams()
    for (const [k, v] of Object.entries(values)) if (v !== null && v !== '') q.set(k, String(v))
    window.history.replaceState(null, '', `${window.location.pathname}?${q.toString()}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}

export function num(v: string | null, min: number, max: number, whole = false): number | undefined {
  if (v === null || v.trim() === '') return undefined
  const n = Number(v)
  if (!Number.isFinite(n)) return undefined
  const kept = Math.min(max, Math.max(min, n))
  return whole ? Math.trunc(kept) : kept
}
