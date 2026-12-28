// Offline support: fresh page when online, saved copy when offline or slow.
const CACHE = 'meu-bichinho-09250b2d66';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './icone-maskable.png', './apple-touch-icon.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
// Only this game's old caches are removed; player progress lives in localStorage and is never touched here.
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('meu-bichinho-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const guardado = () => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined));
  if (e.request.mode !== 'navigate') { e.respondWith(guardado().then((r) => r || fetch(e.request))); return; }
  const rede = fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((k) => k.put('./index.html', c))); } return r; });
  const espera = new Promise((ok) => setTimeout(ok, 4000)).then(guardado);
  e.respondWith(Promise.race([rede.catch(guardado), espera.then((r) => r || rede)]).then((r) => r || Response.error()));
});
