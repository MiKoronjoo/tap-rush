const prefix='taprush-'+self.registration.scope+'-'
const cacheName=prefix+'CACHE_ID'
self.addEventListener('install',event=>event.waitUntil(
 caches.open(cacheName).then(cache=>cache.addAll(PRECACHE))
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const file=event.request.mode==='navigate'?'index.html':event.request
  return await cache.match(file,{ignoreSearch:true})||fetch(event.request)
 })())
})
