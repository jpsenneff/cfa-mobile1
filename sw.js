// Stable app shell. Future feature updates ordinarily change only index.html.
const PREFIX='cfa-phone-',CACHE=PREFIX+'single-file-v1:'+self.registration.scope;
const ASSETS=['./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
const indexURL=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k.endsWith(self.registration.scope)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 const u=new URL(e.request.url);
 // Version checks must hit the network, never pretend a cached copy is current.
 if(u.searchParams.has('__update_check')){e.respondWith(fetch(e.request,{cache:'no-store'}));return}
 const navigation=e.request.mode==='navigate';
 if(navigation){
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok){await cache.put(indexURL,r.clone());return r}const old=await cache.match(indexURL);return old||r}catch{const old=await cache.match(indexURL);return old||Response.error()}
  })());return
 }
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{const r=await fetch(e.request);if(r.ok)await cache.put(e.request,r.clone());return r}catch{return (await cache.match(e.request))||Response.error()}
 })());
});
