const CACHE = 'cancha-manager-v6.72-shell';
const SHELL = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(SHELL.map(path => new Request(path, {cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  // v6.64: borra las copias de versiones anteriores para que una app instalada
  // no siga abriendo el index.html viejo.
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req,{cache:'no-cache'}).then(r=>{if(r.status>=500)throw Error('offline');return r}).catch(async () => (await caches.open(CACHE)).match('./index.html')));
    return;
  }
  if (SHELL.some(path => new URL(path,self.registration.scope).href === req.url)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(req)).then(hit => hit || fetch(req)));
  }
});
