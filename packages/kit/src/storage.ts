'use client'
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * useState that survives reloads (localStorage), safe for static export:
 * the first render always uses `initial`, the stored value arrives after mount.
 * `ready` is false until then — use it to avoid flashing an empty cart, etc.
 */
export function useLocalState<T>(key: string, initial: T): [T, (next: T | ((prev: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(initial)
  const [ready, setReady] = useState(false)
  const keyRef = useRef(key)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(keyRef.current)
      if (raw != null) setValue(JSON.parse(raw) as T)
    } catch {
      /* private mode or bad JSON: keep initial */
    }
    setReady(true)
    const onStorage = (e: StorageEvent) => {
      if (e.key === keyRef.current && e.newValue != null) {
        try {
          setValue(JSON.parse(e.newValue) as T)
        } catch {
          /* ignore */
        }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
  const set = useCallback((next: T | ((prev: T) => T)) => {
    setValue((prev) => {
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
      try {
        window.localStorage.setItem(keyRef.current, JSON.stringify(resolved))
      } catch {
        /* storage full or blocked */
      }
      return resolved
    })
  }, [])
  return [value, set, ready]
}
