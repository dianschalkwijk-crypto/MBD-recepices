const CACHE="madebydian-recipes-v0.14.40";
const INJECT="<script src='/ah-app-verify.js?v=52'></script><script src='/photo-fix-v10.js?v=61'></script><script src='/save-sync-v10.js?v=42'></script><script src='/catalog-sync-v2.js?v=66'></script><script src='/week-planning-core.js?v=53'></script><script src='/allergy-integration-v2.js?v=59'></script><script src='/push-notifications-v1.js?v=37'></script><script src='/ux-finishing-v1.js?v=40'></script><script src='/scan-enhance-v1.js?v=39'></script><script src='/social-checks.js?v=50'></script><script src='/account-router.js?v=50'></script>";
async function inject(r){if(!r)return r;const ct=r.headers.get("content-type")||"";if(!ct.includes("text/html"))return r;let html=await r.text();if(!html.includes('<title>MadeByDian · Recept scannen</title>')){html=html.replace(/<script[^>]+src=['"]\/(?:library-storage|catalog-reconcile-core|gourmet-core|shopping-export-core|kitchen-core|kitchen-app|family-food-core|family-food-app|recipe-review-core|person-ratings-core|recipe-time-core|ah-app-verify|social-checks|account-router|week-planning-core|photo-fix|save-sync|catalog-sync|allergy-integration|push-notifications|ux-finishing|scan-enhance|detail-rescue|notion-force-sync)[^'"]*['"][^>]*><\/script>/g,"");html=html.replace("setTimeout(syncCatalogRecipes,1800);","/* Disabled duplicate inline catalog sync: catalog-sync-v2.js is authoritative. */");html=html.replace("</head>","<script src='/library-storage.js?v=64'></script><script src='/shopping-export-core.js?v=1'></script><script src='/kitchen-core.js?v=83'></script><script src='/recipe-time-core.js?v=61'></script><script src='/recipe-review-core.js?v=58'></script><script src='/person-ratings-core.js?v=59'></script><script src='/catalog-reconcile-core.js?v=66'></script><script src='/gourmet-core.js?v=68'></script></head>");html=html.replace("</body>",INJECT+"<script src='/kitchen-app.js?v=85'></script><script src='/family-food-core.js?v=2'></script><script src='/family-food-app.js?v=6'></script>"+"</body>");}const h=new Headers(r.headers);h.delete("content-length");h.delete("content-encoding");h.delete("etag");h.set("cache-control","no-store");return new Response(html,{status:r.status,statusText:r.statusText,headers:h})}
// Cache only public app files. API responses and account data stay outside Cache Storage.
function appAsset(raw,base=self.location.origin+'/'){
 try{const u=new URL(raw,base);return u.origin===self.location.origin&&!u.pathname.startsWith('/api/')&&/\.(?:js|css|woff2?|png|webp|svg|ico)$/.test(u.pathname)&&!u.pathname.endsWith('/service-worker.js')?u.href:null}catch{return null}
}
async function prepareOffline(){
 const cache=await caches.open(CACHE),response=await fetch('/index.html',{cache:'reload'});
 if(!response.ok)throw Error('Offline-startpagina niet beschikbaar');
 const html=await response.clone().text();await cache.put('/index.html',response);
 const queue=new Set(['/manifest.webmanifest','/assets/icon-192.png','/assets/icon-512.png','/assets/apple-touch-icon.png','/assets/dian-recepten-thumbnail.webp']);
 for(const match of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)=["']([^"']+)["']/g)){const asset=appAsset(match[1]);if(asset)queue.add(asset)}
 // The save loader and ES modules have dependencies not present as HTML tags.
 for(const raw of queue){
  const url=new URL(raw,self.location.origin),r=await fetch(url.href,{cache:'reload'});
  if(!r.ok)throw Error('Offline-appbestand ontbreekt: '+url.pathname);
  await cache.put(url.href,r.clone());
  if(/\.js$/.test(url.pathname)){
   const js=await r.text();
   for(const match of js.matchAll(/["']((?:\/|\.\/)[^"'\s]+\.js(?:\?[^"'\s]*)?)["']/g)){const asset=appAsset(match[1],url.href);if(asset)queue.add(asset)}
  }
 }
 await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(prepareOffline()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('madebydian-recipes-v')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 if(u.pathname.startsWith('/api/')||u.searchParams.has('ahExport')||['/cookbook-print.html','/bronnen-qr.html','/ah-import.html','/account.html','/socials-controleren.html'].includes(u.pathname)||u.pathname.startsWith('/r/')||u.pathname.startsWith('/delen/'))return;
 if(u.pathname==='/'||u.pathname==='/index.html'){
  e.respondWith((async()=>{try{const response=await fetch(r,{cache:'no-store'});if(!response.ok)throw Error('Startpagina niet bereikbaar');return await inject(response)}catch{const c=await caches.match('/index.html',{cacheName:CACHE});return c?inject(c):Response.error()}})());return;
 }
 if(appAsset(u.href))e.respondWith((async()=>{
  const cache=await caches.open(CACHE),cached=await cache.match(r);if(cached)return cached;
  const response=await fetch(r);if(response.ok)await cache.put(r,response.clone());return response;
 })());
});

self.addEventListener("push",event=>{
 let data={};try{data=event.data?event.data.json():{}}catch{data={body:event.data?.text?.()||""}}
 const title=data.title||"MadeByDian Recepten";
 const options={
  body:data.body||"Bekijk je recepten en planning.",
  icon:"/assets/icon-192.png",
  badge:"/assets/icon-192.png",
  tag:data.tag||"mbd-recipes",
  data:{url:data.url||"/"}
 };
 event.waitUntil(self.registration.showNotification(title,options));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 const target=new URL(event.notification.data?.url||"/",self.location.origin).href;
 event.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
  for(const client of list){if(client.url.startsWith(self.location.origin)&&"focus" in client){client.navigate?.(target);return client.focus()}}
  return self.clients.openWindow?self.clients.openWindow(target):undefined;
 }));
});
