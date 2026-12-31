// Guarda el juego para abrirlo sin internet. Cada versión estrena caja y borra solo las suyas viejas.
const CAJA = 'mascota-__VERSION__', COSAS = ['./', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CAJA).then((c) => c.addAll(COSAS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('mascota-') && k !== CAJA).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/descargas/')) return;
  // La página, primero de la red (para estrenar versión); lo demás, primero de la caja.
  const red = () => fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(CAJA).then((c) => c.put(e.request, k)); } return r; });
  e.respondWith(e.request.mode === 'navigate' ? red().catch(() => caches.match(e.request).then((r) => r || caches.match('./'))) : caches.match(e.request).then((r) => r || red()));
});
