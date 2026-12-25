// Bhaar members' app: open without a signal.
// Pages come from the network first, so a new version always wins; hashed files never change, so they come from the phone.
const STORE = 'bhaar-app-1'
const SHELL = ['/app/', '/app/desk/', '/app/manifest.webmanifest', '/app/icon-192.png']

self.addEventListener('install', (e) => e.waitUntil(caches.open(STORE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('bhaar-app-') && k !== STORE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('message', (e) => {
  const keep = e.data && e.data.keep
  if (Array.isArray(keep)) e.waitUntil(caches.open(STORE).then((c) => Promise.all(keep.map(async (u) => ((await c.match(u)) ? 0 : c.add(u).catch(() => 0))))))
})
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  if (u.pathname.startsWith('/_next/static/')) {
    e.respondWith(
      caches.match(e.request).then(
        (hit) =>
          hit ||
          fetch(e.request).then((r) => {
            if (r.ok) {
              const copy = r.clone()
              e.waitUntil(caches.open(STORE).then((c) => c.put(e.request, copy)))
            }
            return r
          }),
      ),
    )
  } else if (e.request.mode === 'navigate' || SHELL.includes(u.pathname)) {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          if (r.ok) {
            const copy = r.clone()
            e.waitUntil(caches.open(STORE).then((c) => c.put(u.pathname, copy)))
          }
          return r
        })
        .catch(async () => (await caches.match(u.pathname)) || (await caches.match('/app/')) || Response.error()),
    )
  }
})
