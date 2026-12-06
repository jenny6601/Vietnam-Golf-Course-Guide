const CACHE='hanoi-golf-guide-v31';
const CORE=[
  './','./index.html','./manifest.json','./css/main.css','./js/app.js',
  './data/legend-hill.json','./data/van-tri.json','./data/kings-island.json',
  './images/legend-hill/hole-01.webp',
  './images/legend-hill/hole-02.webp',
  './images/legend-hill/hole-03.webp',
  './images/legend-hill/hole-04.webp',
  './images/legend-hill/hole-05.webp',
  './images/legend-hill/hole-06.webp',
  './images/legend-hill/hole-07.webp',
  './images/legend-hill/hole-08.webp',
  './images/legend-hill/hole-09.webp',
  './images/legend-hill/hole-10.webp',
  './images/legend-hill/hole-11.webp',
  './images/legend-hill/hole-12.webp',
  './images/legend-hill/hole-13.webp',
  './images/legend-hill/hole-14.webp',
  './images/legend-hill/hole-15.webp',
  './images/legend-hill/hole-16.webp',
  './images/legend-hill/hole-17.webp',
  './images/legend-hill/hole-18.webp',
  './images/van-tri/hole-01.webp',
  './images/van-tri/hole-02.webp',
  './images/van-tri/hole-03.webp',
  './images/van-tri/hole-04.webp',
  './images/van-tri/hole-05.webp',
  './images/van-tri/hole-06.webp',
  './images/van-tri/hole-07.webp',
  './images/van-tri/hole-08.webp',
  './images/van-tri/hole-09.webp',
  './images/van-tri/hole-10.webp',
  './images/van-tri/hole-11.webp',
  './images/van-tri/hole-12.webp',
  './images/van-tri/hole-13.webp',
  './images/van-tri/hole-14.webp',
  './images/van-tri/hole-15.webp',
  './images/van-tri/hole-16.webp',
  './images/van-tri/hole-17.webp',
  './images/van-tri/hole-18.webp',
  './images/kings-island/hole-01.webp',
  './images/kings-island/hole-02.webp',
  './images/kings-island/hole-03.webp',
  './images/kings-island/hole-04.webp',
  './images/kings-island/hole-05.webp',
  './images/kings-island/hole-06.webp',
  './images/kings-island/hole-07.webp',
  './images/kings-island/hole-08.webp',
  './images/kings-island/hole-09.webp',
  './images/kings-island/hole-10.webp',
  './images/kings-island/hole-11.webp',
  './images/kings-island/hole-12.webp',
  './images/kings-island/hole-13.webp',
  './images/kings-island/hole-14.webp',
  './images/kings-island/hole-15.webp',
  './images/kings-island/hole-16.webp',
  './images/kings-island/hole-17.webp',
  './images/kings-island/hole-18.webp'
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
  const isCourseData=url.origin===location.origin&&/\/data\/(legend-hill|van-tri|kings-island)\.json$/.test(url.pathname);
  if(isCourseData){
    event.respondWith(fetch(event.request,{cache:'no-store'}).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
      return response;
    }).catch(()=>caches.match(event.request)));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>{
    if(cached)return cached;
    return fetch(event.request).then(response=>{
      if(response.ok&&url.origin===location.origin){
        const copy=response.clone();
        caches.open(CACHE).then(cache=>cache.put(event.request,copy));
      }
      return response;
    });
  }));
});
