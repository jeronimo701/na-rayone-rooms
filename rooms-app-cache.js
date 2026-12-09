// Cache static, public files only. Auth, Firestore, tiles and requests with
// credentials are not stored in this service worker.
const PREFIX='nr-android-shell-', CACHE=PREFIX+'v39', ROOT=new URL('./',self.location.href);
const ENTRY=new URL('rooms.html',ROOT).href;
const local=['rooms.html','leaflet.css','leaflet.js','style.css?v=24','classic-osm-style.js?v=24','app-rooms-markers-v15.js?v=31',
 'theme-courier.css?v=26','theme-courier.js?v=26','theme-metro.css?v=23','theme-metro.js?v=23','theme-terminal.css?v=24','theme-terminal.js?v=23','room-menu.css?v=3','room-map-actions.css?v=10','room-selection.css?v=12','room-marker-contrast-v15.css?v=17','invite-link.js?v=8','firebase-config.js?v=2',
 'rooms-android-cache-v16.js?v=37','room-member-contact.js?v=1','rooms-board-cache-v15.js?v=16','room-retention.js?v=20','room-rating.js?v=28','room-rating-ui.js?v=32','room-rating.css?v=32','room-rating-reset.js?v=1','room-unread.js?v=1'].map(x=>new URL(x,ROOT).href);
const firebase=['app','auth','firestore'].map(x=>'https://www.gstatic.com/firebasejs/11.10.0/firebase-'+x+'.js');
const core=[...local,...firebase];
const optional=new Map([
 ['https://unpkg.com/maplibre-gl@5.18.0/dist/maplibre-gl.css','sha384-q7EDwLXBfakVimqzBJqFCTxpgy7B18buhebV158qkVMCEVAaUnU3fQTEfWgYz+7g'],
 ['https://unpkg.com/maplibre-gl@5.18.0/dist/maplibre-gl.js','sha384-MYTfGytf3SxNyO7ZAu/U0wHCcs3NpqE92Q3wBz5PQhat8kEA/wbwb9qY6H/JLyuR'],
 ['https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.1.2/leaflet-maplibre-gl.js','sha384-ZKxYl00xGmiHEkJHDvj3R0VrT/0hEGlK7NgYMhDPLUuVREQxpqWuKMCysEH1vgNM']
]);
const allowed=new Set([...core,...optional.keys()]);
const localAllowed=new Set(local);
const req=(url,integrity='',signal)=>new Request(url,{credentials:'omit',cache:'reload',mode:'cors',integrity,redirect:'error',signal});
async function download(cache,url,integrity,limit){
 const controller=new AbortController(),timer=limit?setTimeout(()=>controller.abort(),limit):0;
 try{
  const response=await fetch(req(url,integrity,controller.signal));
  if(response.ok)try{await cache.put(url,response.clone())}catch{}
  return response;
 }finally{clearTimeout(timer);}
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);await cache.addAll(core.map(x=>req(x)));
 // Don't install an older GitHub Pages entry still held by a CDN edge.
 const entry=await cache.match(ENTRY);
 const html=await entry?.text();
 if(!html?.includes('classic-osm-style.js?v=24')||!html.includes('rooms-android-cache-v16.js?v=37')||!html.includes('app-rooms-markers-v15.js?v=31')||!html.includes('style.css?v=24')||!html.includes('theme-courier.css?v=26')||!html.includes('theme-metro.css?v=23')||!html.includes('theme-terminal.css?v=24')||!html.includes('room-rating.css?v=32')||!html.includes('room-selection.css?v=12')||!html.includes('room-marker-contrast-v15.css?v=17')){
  await caches.delete(CACHE);throw Error('Android shell version mismatch');
 }
 // Optional MapLibre files mustn't delay the board indefinitely.
 await Promise.allSettled([...optional].map(([url,integrity])=>download(cache,url,integrity,2500)));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const request=e.request,url=new URL(request.url);
 if(request.method!=='GET'||request.headers.has('authorization'))return;
 if(request.mode==='navigate'&&url.origin===ROOT.origin&&url.pathname===new URL(ENTRY).pathname){
  e.respondWith(caches.open(CACHE).then(c=>c.match(ENTRY)).then(r=>r??fetch(request)));
  return;
 }
 // Same-origin script/style tags can use no-cors; they still need the vetted cache.
 if(!allowed.has(url.href)||(request.mode==='no-cors'&&!localAllowed.has(url.href)))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE),hit=await cache.match(url.href);
  if(hit)return hit;
  return download(cache,url.href,optional.get(url.href)??request.integrity,optional.has(url.href)?2500:0);
 })());
});
