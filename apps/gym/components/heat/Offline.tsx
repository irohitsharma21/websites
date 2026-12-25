'use client'
import { useEffect } from 'react'

/** Keeps the app on the phone: saves what this page loaded, so it opens again with no signal. */
export default function Offline() {
  useEffect(() => {
    const ask = (e: Event) => {
      e.preventDefault()
      window.__install = e as Window['__install']
      window.dispatchEvent(new Event('app-installable'))
    }
    window.addEventListener('beforeinstallprompt', ask)
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker
        .register('/app/sw.js', { scope: '/app/' })
        .then(() => navigator.serviceWorker.ready)
        .then((r) => {
          const files = performance.getEntriesByType('resource').map((x) => x.name).filter((u) => u.startsWith(location.origin + '/_next/static/'))
          r.active?.postMessage({ keep: files })
        })
        .catch(() => {})
    }
    return () => window.removeEventListener('beforeinstallprompt', ask)
  }, [])
  return null
}
