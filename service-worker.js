const CACHE='vietnam-golf-guide-v44';
const CORE=[
  './','./index.html','./manifest.json','./hanoi-icon.svg','./hanoi-192.jpg','./hanoi-512.svg','./css/main-v3.css','./js/app-v3.js',
  './data/legend-hill.json','./data/van-tri.json','./data/kings-island.json',
  './icons/golf-guide-192.svg','./icons/golf-guide-512.svg',
  './images/course-covers/legend-hill.webp','./images/course-covers/van-tri.webp','./images/course-covers/kings-island.webp',
  ...Array.from({length:18},(_,i)=>'./images/legend-hill/hole-'+String(i+1).padStart(2,'0')+'.webp'),
  ...Array.from({length:18},(_,i)=>'./images/van-tri/hole-'+String(i+1).padStart(2,'0')+'.webp'),
  ...Array.from({length:18},(_,i)=>'./images/kings-island/hole-'+String(i+1).padStart(2,'0')+'.webp')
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
  const refreshFirst=event.request.mode==='navigate'
    || /\/(data\/(legend-hill|van-tri|kings-island)\.json|css\/main-v3\.css|js\/app-v3\.js|images\/(legend-hill|van-tri|kings-island)\/hole-\d+\.webp)$/.test(url.pathname);
  if(refreshFirst){
    event.respondWith(fetch(event.request,{cache:'no-store'}).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
      return response;
    }).catch(()=>caches.match(event.request).then(cached=>cached||(event.request.mode==='navigate'?caches.match('./index.html'):null)||Response.error())));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
    return response;
  })));
});
