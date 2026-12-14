// Only the five public application files are cached, never user-selected files.
const prefix='pickle-nebula-'+self.registration.scope+'-',cacheName=prefix+'2ea3f3fdac42af';
const absolute=path=>new URL(path,self.registration.scope).href;
const home=absolute('index.html');
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','touch.png'].map(absolute);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const {request}=event;
 if(request.method!=='GET')return;
 const url=request.url===self.registration.scope?home:request.url;
 if(!files.includes(url))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  if(url===home){
   try{const res=await fetch(request);if(res.ok)return res;return await cache.match(home)||res}
   catch{const snapshot=await cache.match(home);if(snapshot)return snapshot;throw Error('No saved copy')}
  }
  return await cache.match(url)||fetch(request)
 })())
});
