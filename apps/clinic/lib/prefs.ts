'use client'
// Language and text-size preferences. The values live on <html data-lang data-size> (set before first
// paint by the inline script in app/layout.tsx) so CSS can switch language without a flash.
import { useSyncExternalStore } from 'react'

export type Lang = 'en' | 'hi'
export type Size = 'md' | 'lg' | 'xl'

const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
const emit = () => listeners.forEach((fn) => fn())
const save = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* private mode: the choice lasts for this page only */
  }
}

export function getLang(): Lang {
  return document.documentElement.dataset.lang === 'hi' ? 'hi' : 'en'
}
export function setLang(lang: Lang) {
  const d = document.documentElement
  d.dataset.lang = lang
  d.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
  save('tasalli-lang', lang)
  emit()
}
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => 'en')
}

export function getSize(): Size {
  const s = document.documentElement.dataset.size
  return s === 'lg' || s === 'xl' ? s : 'md'
}
export function setSize(size: Size) {
  const d = document.documentElement
  if (size === 'md') delete d.dataset.size
  else d.dataset.size = size
  save('tasalli-size', size)
  emit()
}
export function useSize(): Size {
  return useSyncExternalStore(subscribe, getSize, () => 'md')
}
