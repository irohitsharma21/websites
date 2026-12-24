'use client'
// RFQ list and compare tray, kept on this device (localStorage). Nothing is sent anywhere.
import { useSyncExternalStore } from 'react'

export interface RfqItem {
  id: string
  model: string
  dn: number | null
  ends: string
  qty: number
  notes: string
}
interface State {
  rfq: RfqItem[]
  compare: string[]
}
const KEY = 'varpal:lists:v1'
const EMPTY: State = { rfq: [], compare: [] }
export const MAX_COMPARE = 4

let state: State = EMPTY
let loaded = false
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())

function read(raw: string | null): State {
  if (!raw) return EMPTY
  try {
    const v = JSON.parse(raw) as Partial<State>
    return { rfq: Array.isArray(v.rfq) ? v.rfq : [], compare: Array.isArray(v.compare) ? v.compare.slice(0, MAX_COMPARE) : [] }
  } catch {
    return EMPTY
  }
}
function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    state = read(window.localStorage.getItem(KEY))
  } catch {
    /* blocked storage: lists live for this visit only */
  }
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = read(e.newValue)
      emit()
    }
  })
}
function set(next: State) {
  state = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
  emit()
}
const subscribe = (f: () => void) => {
  subs.add(f)
  return () => {
    subs.delete(f)
  }
}
const snapshot = () => {
  load()
  return state
}
const serverSnapshot = () => EMPTY

export function useLists(): State {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot)
}
const noop = () => () => {}
/** False on the server and during hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false)
}

export function addItem(item: Omit<RfqItem, 'id'>) {
  load()
  const same = state.rfq.find((i) => i.model === item.model && i.dn === item.dn && i.ends === item.ends && !i.notes && !item.notes)
  if (same) {
    set({ ...state, rfq: state.rfq.map((i) => (i === same ? { ...i, qty: Math.min(9999, i.qty + item.qty) } : i)) })
    return
  }
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  set({ ...state, rfq: [...state.rfq, { ...item, id }] })
}
export function updateItem(id: string, patch: Partial<RfqItem>) {
  set({ ...state, rfq: state.rfq.map((i) => (i.id === id ? { ...i, ...patch } : i)) })
}
export function removeItem(id: string) {
  set({ ...state, rfq: state.rfq.filter((i) => i.id !== id) })
}
export function clearRfq() {
  set({ ...state, rfq: [] })
}
/** Returns false when the tray is already full. */
export function toggleCompare(model: string): boolean {
  load()
  if (state.compare.includes(model)) {
    set({ ...state, compare: state.compare.filter((m) => m !== model) })
    return true
  }
  if (state.compare.length >= MAX_COMPARE) return false
  set({ ...state, compare: [...state.compare, model] })
  return true
}
export function clearCompare() {
  set({ ...state, compare: [] })
}
