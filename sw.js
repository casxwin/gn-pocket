const root=self.registration.scope;
const cacheName='gn-pocket-v2-'+root;
const page=new URL('./',root).href;
const file=new URL('plates.bin',root).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll([page,file].map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const u=new URL(event.request.url);
  u.hash='';
  if(event.request.method!=='GET'||(u.href!==page&&u.href!==file))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const cached=await cache.match(u.href);
    if(cached)return cached;
    const r=await fetch(event.request);
    if(r.ok)await cache.put(u.href,r.clone());
    return r;
  })());
});
