/* Offline copy of the site. The page itself and Google Sheets come from the network first, everything else from the copy first and is refreshed behind it. */
const CACHE = 'orilla-1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('orilla-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), own = u.origin === location.origin, sheet = u.hostname === 'docs.google.com', font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (r.method !== 'GET' || !(own || sheet || font)) return;
  const page = r.mode === 'navigate', key = page ? 'index.html' : r;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const net = () => fetch(r).then(a => { if (a.ok || a.type === 'opaque') c.put(key, a.clone()); return a; });
    if (page || sheet) return net().catch(async x => (await c.match(key)) || Promise.reject(x));
    const hit = await c.match(r, { ignoreSearch: own });
    if (hit) { e.waitUntil(net().catch(() => {})); return hit; }
    return net();
  })());
});
