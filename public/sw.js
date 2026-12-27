const C = 'lko-v1'
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(['./', './manifest.webmanifest']))) })
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
// network first, so new deploys show up; cache is for offline play
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || e.request.headers.has('range')) return
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(C).then((c) => c.put(e.request, copy)) } return r }).catch(() => caches.match(e.request)))
})
