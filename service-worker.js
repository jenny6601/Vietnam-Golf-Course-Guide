const CACHE='vietnam-golf-guide-v77';
const CORE=[
  './','./index.html','./manifest.json','./hanoi-icon.svg?v=5','./hanoi-192.jpg','./hanoi-512.svg','./css/main-v3.css?v=65','./js/app-v3.js?v=74',
  './data/legend-hill.json','./data/van-tri.json','./data/kings-island.json',
  './icons/golf-guide-192.svg?v=4','./icons/golf-guide-512.svg?v=4',
  './images/course-covers/legend-hill.webp','./images/course-covers/van-tri.webp','./images/course-covers/kings-island.webp','./images/kings-island/hole-03.webp?v=20261208-2'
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
      try{
        const response=await fetch(event.request,{cache:'no-store'});
        if(response.ok){await cache.put(event.request,response.clone());return response;}
        throw new Error('image network response not ok');
      }catch(error){
        const cached=await cache.match(event.request);
        return cached||Response.error();
      }
    }));
    return;
  }
  const isNavigation=event.request.mode==='navigate';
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
  const refreshFirst=/\\/(data\\/(legend-hill|van-tri|kings-island)\\.json|css\\/main-v3\\.css|js\\/app-v3\\.js)$/.test(url.pathname);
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
