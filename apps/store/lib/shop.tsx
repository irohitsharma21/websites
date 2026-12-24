'use client'
// Cart, the lamps that are switched on, and the last demo order. All kept on this device only.
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { useLocalState } from '@rohit/kit/storage'
import { availability, bySlug, defaultChoice, lamps, priceOf, type Choice } from '@/content/lamps'
import { shop } from '@/content/info'

export interface Line { id: string; slug: string; choice: Choice; qty: number }
export interface Order {
  no: string; when: string; lines: Line[]; name: string; phone: string; address: string; pin: string
  pay: string; subtotal: number; shipping: number; cod: number; total: number; days: string
}
export const levelFor = (n: number) => (n >= 5 ? 4 : n >= 3 ? 3 : n)
/** The most of one lamp an order can hold: nine, or what is left. */
export const maxOf = (slug: string, choice: Choice) => {
  const lamp = bySlug(slug)
  const left = lamp ? availability(lamp, choice).left : 0
  return left == null ? 9 : Math.min(9, left)
}
export const lineId = (slug: string, choice: Choice) => slug + '|' + Object.keys(choice).sort().map((k) => `${k}:${choice[k]}`).join(',')

interface ShopState {
  ready: boolean
  lit: string[]
  isLit: (slug: string) => boolean
  toggle: (slug: string) => void
  allOff: () => void
  allOn: () => void
  turnOn: (slugs: string[]) => void
  cart: Line[]
  count: number
  subtotal: number
  shipping: number
  add: (slug: string, choice?: Choice, qty?: number) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  order: Order | null
  setOrder: (o: Order | null) => void
}
const Ctx = createContext<ShopState | null>(null)

export function ShopProvider({ children }: { children: ReactNode }) {
  const [lit, setLit, litReady] = useLocalState<string[]>('pb-lit', [])
  const [cart, setCart, cartReady] = useLocalState<Line[]>('pb-cart', [])
  const [order, setOrder] = useLocalState<Order | null>('pb-order', null)

  useEffect(() => {
    if (litReady) document.documentElement.dataset.lit = String(levelFor(lit.length))
  }, [lit, litReady])

  const toggle = useCallback((slug: string) => setLit((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug])), [setLit])
  const allOff = useCallback(() => setLit([]), [setLit])
  const allOn = useCallback(() => setLit(lamps.map((l) => l.slug)), [setLit])
  const turnOn = useCallback((slugs: string[]) => setLit((p) => [...p, ...slugs.filter((s) => !p.includes(s))]), [setLit])
  const add = useCallback(
    (slug: string, choice?: Choice, qty = 1) => {
      const lamp = bySlug(slug)
      if (!lamp) return
      const c = choice ?? defaultChoice(lamp)
      const id = lineId(slug, c)
      const max = maxOf(slug, c)
      if (max < 1) return
      setCart((p) => (p.some((l) => l.id === id) ? p.map((l) => (l.id === id ? { ...l, qty: Math.min(max, l.qty + qty) } : l)) : [...p, { id, slug, choice: c, qty: Math.min(max, qty) }]))
    },
    [setCart],
  )
  const setQty = useCallback((id: string, qty: number) => setCart((p) => p.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(maxOf(l.slug, l.choice), qty)) } : l))), [setCart])
  const remove = useCallback((id: string) => setCart((p) => p.filter((l) => l.id !== id)), [setCart])
  const clear = useCallback(() => setCart([]), [setCart])

  useEffect(() => {
    const onAdd = (e: Event) => {
      const slug = (e as CustomEvent<{ slug?: string }>).detail?.slug
      if (slug) add(slug)
    }
    window.addEventListener('pb:add', onAdd)
    return () => window.removeEventListener('pb:add', onAdd)
  }, [add])

  const value = useMemo<ShopState>(() => {
    const lines = cart.filter((l) => bySlug(l.slug))
    const subtotal = lines.reduce((s, l) => s + priceOf(bySlug(l.slug)!, l.choice) * l.qty, 0)
    return {
      ready: litReady && cartReady,
      lit, isLit: (slug) => lit.includes(slug), toggle, allOff, allOn, turnOn,
      cart: lines, count: lines.reduce((s, l) => s + l.qty, 0), subtotal,
      shipping: subtotal === 0 || subtotal >= shop.freeShippingFrom ? 0 : shop.shipping,
      add, setQty, remove, clear, order, setOrder,
    }
  }, [lit, cart, order, litReady, cartReady, toggle, allOff, allOn, turnOn, add, setQty, remove, clear, setOrder])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export function useShop() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useShop outside ShopProvider')
  return v
}
