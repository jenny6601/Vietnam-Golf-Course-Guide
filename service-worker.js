const CACHE='vietnam-golf-guide-v69.9';
const CORE=[
  './','./index.html','./manifest.json','./css/main-v3.css','./js/app-v3.js',
  './data/legend-hill.json','./data/van-tri.json','./data/kings-island.json',
  './icons/golf-guide-1024.svg',
  './images/course-covers/legend-hill.webp','./images/course-covers/van-tri.webp','./images/course-covers/kings-island.webp'
];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)));
  self.skipWaiting();
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==location.origin)return;
  const isHoleMap=/\/images\/(legend-hill|van-tri|kings-island)\/hole-\d+\.webp$/.test(url.pathname);
  if(isHoleMap){
    event.respondWith(caches.open(CACHE).then(async cache=>{
      const cached=await cache.match(event.request);
      if(cached)return cached;
      const response=await fetch(event.request);
      if(response.ok)await cache.put(event.request,response.clone());
      return response;
    }).catch(()=>caches.match(event.request).then(cached=>cached||Response.error())));
    return;
  }
  const isNavigation=event.request.mode==='navigate';
  if(isNavigation && /\/preview-v3\.html$/.test(url.pathname)){
    event.respondWith(fetch(event.request,{cache:'no-store'}).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
      return response;
    }).catch(()=>caches.match(event.request).then(cached=>cached||Response.error())));
    return;
  }
  if(isNavigation){
    event.respondWith(caches.match(event.request).then(cached=>cached||caches.match('./index.html')).then(cached=>{
      const network=fetch(event.request).then(response=>{
        if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
        return response;
      }).catch(()=>cached||Response.error());
      return cached||network;
    }));
    return;
  }
  const refreshFirst=/\/(data\/(legend-hill|van-tri|kings-island)\.json|css\/main-v3\.css|js\/app-v3\.js)$/.test(url.pathname);
  if(refreshFirst){
    event.respondWith((async()=>{
      const cached=await caches.match(event.request);
      const network=fetch(event.request,{cache:'no-store'}).then(response=>{
        if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
        return response;
      });
      try{return await Promise.race([network,new Promise((_,reject)=>setTimeout(()=>reject(new Error('network timeout')),3000))]);}
      catch(error){return cached||Response.error();}
    })());
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
    return response;
  })));
});
