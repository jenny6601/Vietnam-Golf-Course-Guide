const CACHE='hanoi-golf-guide-v3';
const CORE=[
  './','./index.html','./manifest.json','./css/main.css','./js/app.js',
  './data/legend-hill.json','./data/van-tri.json','./data/kings-island.json',
  './images/van-tri/hole-01.jpg',
  './images/van-tri/hole-02.jpg',
  './images/van-tri/hole-03.jpg',
  './images/van-tri/hole-04.jpg',
  './images/van-tri/hole-05.jpg',
  './images/van-tri/hole-06.jpg',
  './images/van-tri/hole-07.jpg',
  './images/van-tri/hole-08.jpg',
  './images/van-tri/hole-09.jpg',
  './images/van-tri/hole-10.jpg',
  './images/van-tri/hole-11.jpg',
  './images/van-tri/hole-12.jpg',
  './images/van-tri/hole-13.jpg',
  './images/van-tri/hole-14.jpg',
  './images/van-tri/hole-15.jpg',
  './images/van-tri/hole-16.jpg',
  './images/van-tri/hole-17.jpg',
  './images/van-tri/hole-18.jpg'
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
  event.respondWith(caches.match(event.request).then(cached=>{
    if(cached)return cached;
    return fetch(event.request).then(response=>{
      if(response.ok&&new URL(event.request.url).origin===location.origin){
        const copy=response.clone();
        caches.open(CACHE).then(cache=>cache.put(event.request,copy));
      }
      return response;
    });
  }));
});