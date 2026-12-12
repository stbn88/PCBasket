const version = 'cancha-manager-v4-1';
const assets = ['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(version).then(c => c.addAll(assets)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
  if(r.mode==='navigate'){
    const nav=new URL(r.url), scope=new URL(self.registration.scope);
    if(nav.pathname!==scope.pathname&&nav.pathname!==new URL('./index.html',scope).pathname)return;
    e.respondWith(fetch(r).then(x=>{if(!x.ok)throw Error('Navegación no disponible');return x}).catch(async()=> (await caches.open(version)).match('./index.html')));
    return;
  }
  const known=assets.slice(2).some(p=>new URL(p,self.registration.scope).href===r.url);
  if(known)e.respondWith(caches.open(version).then(c=>c.match(r)).then(x=>x||fetch(r)));
});
