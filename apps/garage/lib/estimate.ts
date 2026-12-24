'use client'
// The visitor's estimate: car size, chosen jobs, pick-up. Kept in localStorage, shared by every page.
import { useSyncExternalStore } from 'react'
import type { SizeId } from '@/content/services'

export interface EstimateState {
  size: SizeId
  jobs: string[]
  pickup: boolean
}
const KEY = 'girari-estimate-v1'
const initial: EstimateState = { size: 'sedan', jobs: [], pickup: false }
let state: EstimateState = initial
let loaded = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}
function read() {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return
    const v = JSON.parse(raw) as Partial<EstimateState>
    state = {
      size: (['hatch', 'sedan', 'suv', 'premium'] as const).includes(v.size as SizeId) ? (v.size as SizeId) : 'sedan',
      jobs: Array.isArray(v.jobs) ? v.jobs.filter((x) => typeof x === 'string') : [],
      pickup: Boolean(v.pickup),
    }
  } catch {
    /* private mode or bad JSON: keep the default */
  }
}
function write(next: EstimateState) {
  state = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage blocked */
  }
  emit()
}
function subscribe(cb: () => void) {
  if (!loaded) {
    loaded = true
    read()
  }
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      read()
      emit()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', onStorage)
  }
}

export function useEstimate(): EstimateState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => initial,
  )
}
export const estimate = {
  setSize: (size: SizeId) => write({ ...state, size }),
  toggle: (id: string) => write({ ...state, jobs: state.jobs.includes(id) ? state.jobs.filter((j) => j !== id) : [...state.jobs, id] }),
  setPickup: (pickup: boolean) => write({ ...state, pickup }),
  clear: () => write({ ...state, jobs: [] }),
}
