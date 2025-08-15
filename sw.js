const CACHE = 'fakereels-cache-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest'
];

// install
self.addEventListener('install', evt=>{
  evt.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));
  self.skipWaiting();
});

// activate (clean old caches)
self.addEventListener('activate', evt=>{
  evt.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});

// fetch
self.addEventListener('fetch', evt=>{
  evt.respondWith(
    caches.match(evt.request).then(cached=>{
      if(cached) return cached;
      return fetch(evt.request).then(res=>{
        // optionally cache new GET requests (skip opaque/res opaque)
        try{
          if(evt.request.method === 'GET' && res && res.status === 200 && res.type !== 'opaque'){
            const copy = res.clone();
            caches.open(CACHE).then(c=>c.put(evt.request, copy));
          }
        }catch(e){}
        return res;
      }).catch(()=>caches.match('./'));
    })
  );
});
