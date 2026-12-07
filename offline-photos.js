(()=>{'use strict';
if(window.MBDOfflinePhotos)return;
const NAME='mbd-compact-photos-v1',LIMIT=200*1024*1024,TARGET=200*1024;
const $=s=>document.querySelector(s),inflight=new Map(),urls=new Map(),seen=new WeakSet();let running=false,stop=false;
const recipes=()=>typeof state==='undefined'?[]:state.recipes||[];
const eligible=id=>/^MDB-\d{4,}$/.test(id)&&recipes().some(r=>!r.privateRecipe&&String(r.mdb||'').toUpperCase()===id);
const key=id=>new URL('/__offline_recipe_photo__/'+id,location.origin).href;
const say=text=>{const e=$('#mbdOfflinePhotoStatus');if(e)e.textContent=text};
const mb=n=>(n/1024/1024).toLocaleString('nl-NL',{maximumFractionDigits:1})+' MB';
async function stats(){const cache=await caches.open(NAME),keys=await cache.keys();let bytes=0;for(const k of keys){const r=await cache.match(k);bytes+=Number(r?.headers.get('x-mbd-bytes'))||0}return {count:keys.length,bytes}}
async function summary(){const s=await stats();say(s.count+' compacte foto’s offline · '+mb(s.bytes)+'. Limiet '+mb(LIMIT)+'.');return s}
async function compact(blob){
 const url=URL.createObjectURL(blob),image=new Image();
 try{image.src=url;await image.decode();if(image.width*image.height>50000000)throw Error('Foto heeft te veel pixels.');
 const canvas=document.createElement('canvas');let edge=960,result;
 for(let attempt=0;attempt<7;attempt++){
  const scale=Math.min(1,edge/Math.max(image.width,image.height));canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
  result=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.76));if(result&&result.size<=TARGET)return result;edge=Math.round(edge*.75);
 }
 throw Error('Compacte foto kon niet worden gemaakt.');
 }finally{URL.revokeObjectURL(url)}
}
async function save(id,force=false){
 if(!eligible(id)||!navigator.onLine)return {saved:false};if(inflight.has(id))return inflight.get(id);
 const job=(async()=>{const cache=await caches.open(NAME),old=await cache.match(key(id));if(old&&!force)return {saved:true,cached:true};
 const response=await fetch('/api/notion/photo?mdb='+encodeURIComponent(id)+'&offlineSource=1',{cache:'no-store',signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error('Foto niet bereikbaar ('+response.status+').');if(!response.headers.get('content-type')?.startsWith('image/'))throw Error('Geen leesbare foto.');
 const blob=await compact(await response.blob()),s=await stats(),previous=Number(old?.headers.get('x-mbd-bytes'))||0;
 if(s.bytes-previous+blob.size>LIMIT)throw Error('Offlinefotolimiet bereikt.');
 const room=await navigator.storage?.estimate?.();if(room?.quota&&room.quota-(room.usage||0)<blob.size+5*1024*1024)throw Error('Te weinig vrije browseropslag.');
 await cache.put(key(id),new Response(blob,{headers:{'Content-Type':'image/jpeg','x-mbd-bytes':String(blob.size),'x-mbd-created':new Date().toISOString()}}));return {saved:true,bytes:blob.size};})();
 inflight.set(id,job);try{return await job}finally{inflight.delete(id)}
}
async function cachedImage(img,id){
 if(!eligible(id)||!img.isConnected)return;const response=await (await caches.open(NAME)).match(key(id));if(!response||!img.isConnected||img.dataset.mdb!==id)return;
 if(img.src.startsWith('blob:'))return;const url=URL.createObjectURL(await response.blob());if(urls.has(img))URL.revokeObjectURL(urls.get(img));urls.set(img,url);img.dataset.offlineOriginal=img.src;img.src=url;img.style.display='block';delete img.dataset.loadError;img.dataset.offlineCompact='1';
}
const visible=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){visible.unobserve(e.target);if(!navigator.onLine)cachedImage(e.target,e.target.dataset.mdb).catch(()=>{})}},{rootMargin:'250px'});
function observe(){
 for(const [img,url]of urls)if(!img.isConnected){URL.revokeObjectURL(url);urls.delete(img)}
 for(const img of document.querySelectorAll('img.mbd-recipe-thumb,img#mbd-detail-photo')){
  if(seen.has(img))continue;seen.add(img);const id=String(img.dataset.mdb||'').toUpperCase();if(!eligible(id))continue;
  img.addEventListener('error',()=>cachedImage(img,id).catch(()=>{}));
  if(!navigator.onLine){if(img.loading==='lazy'&&visible)visible.observe(img);else cachedImage(img,id).catch(()=>{})}
  if(img.id==='mbd-detail-photo'&&navigator.onLine)save(id).then(()=>summary()).catch(e=>say('Foto nog niet offline: '+e.message));
 }
}
async function download(force=false){
 if(running)return;if(!navigator.onLine)return say('Maak eerst verbinding met internet.');running=true;stop=false;controls();let success=0,failed=0,checked=0;
 const list=[...new Set(recipes().filter(r=>!r.privateRecipe).map(r=>String(r.mdb||'').toUpperCase()).filter(eligible))];
 try{for(const id of list){if(stop||!navigator.onLine)break;try{const r=await save(id,force);if(r.saved)success++}catch(e){failed++;if(/opslag|limiet|quota/i.test(e.message)){say(e.message+' Bestaande foto’s en recepten zijn behouden.');return}}checked++;say(checked+'/'+list.length+' bekeken · '+success+' beschikbaar · '+failed+' niet beschikbaar.');await new Promise(r=>setTimeout(r,80))}
 const s=await stats();say(s.count+' foto’s offline · '+mb(s.bytes)+'. '+failed+' niet beschikbaar in deze beurt.'+(checked<list.length?' Gestopt; je kunt verdergaan.':''));
 }catch(e){say('Download gestopt: '+e.message)}finally{running=false;controls()}
}
function controls(){for(const b of document.querySelectorAll('[data-offline-photo-action]'))b.disabled=running&&b.dataset.offlinePhotoAction!=='stop'}
function install(){const parent=$('[data-screen=settings]');if(!parent||$('#mbdOfflinePhotos'))return;const card=document.createElement('div');card.className='card';card.id='mbdOfflinePhotos';card.innerHTML='<h2>Foto’s offline</h2><p>Compacte kopieën van je bestaande openbare MDB-receptfoto’s. Originele beelden blijven behouden. Een geopend recept wordt automatisch voorbereid. Download alle beschikbare foto’s met internet; houd de app open. Het origineel wordt opgehaald en op je telefoon verkleind. Gebruik bij voorkeur wifi.</p><p>Maximaal 200 KB per foto en 200 MB totaal. Privéfoto’s worden niet meegenomen. iOS kan offlineopslag bij ruimtegebrek opruimen.</p><div style="display:flex;flex-wrap:wrap;gap:10px"><button class="secondary" data-offline-photo-action="download">Download compacte foto’s</button><button class="secondary" data-offline-photo-action="stop">Stop downloaden</button><button class="secondary" data-offline-photo-action="refresh">Vernieuw offlinefoto’s</button><button class="secondary" data-offline-photo-action="clear">Wis alleen offlinefoto’s</button></div><p id="mbdOfflinePhotoStatus" aria-live="polite"></p>';parent.append(card);
 card.querySelector('[data-offline-photo-action=download]').onclick=()=>download();card.querySelector('[data-offline-photo-action=refresh]').onclick=()=>download(true);card.querySelector('[data-offline-photo-action=stop]').onclick=()=>{stop=true};card.querySelector('[data-offline-photo-action=clear]').onclick=async()=>{if(confirm('Alleen compacte offlinefoto’s op dit apparaat wissen? Originele foto’s en recepten blijven behouden.')){await Promise.allSettled(inflight.values());await caches.delete(NAME);for(const [img,url]of urls){if(img.isConnected&&navigator.onLine&&img.dataset.offlineOriginal)img.src=img.dataset.offlineOriginal;delete img.dataset.offlineCompact;URL.revokeObjectURL(url);urls.delete(img)}summary().catch(()=>{})}};
 summary().catch(()=>say('Offlinefoto-opslag is niet beschikbaar in deze browser.'));
}
window.MBDOfflinePhotos={save,compact,stats};install();observe();new MutationObserver(observe).observe(document.body,{childList:true,subtree:true});window.addEventListener('offline',()=>{for(const img of document.querySelectorAll('img.mbd-recipe-thumb,img#mbd-detail-photo'))if(img.id==='mbd-detail-photo'||img.getBoundingClientRect().top<innerHeight+250)cachedImage(img,img.dataset.mdb).catch(()=>{})});
})();
