import { lookup } from "node:dns/promises";
import net from "node:net";

function dec(s:string){
 return String(s||'').replace(/&#(x[0-9a-f]+|[0-9]+);/gi,(_:string,n:string)=>String.fromCodePoint(n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n))).replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,"'");
}
function privateIp(ip:string){
 if(net.isIPv4(ip)){
  const p=ip.split('.').map(Number);
  return p[0]===10||p[0]===127||p[0]===0||(p[0]===169&&p[1]===254)||(p[0]===172&&p[1]>=16&&p[1]<=31)||(p[0]===192&&p[1]===168)||(p[0]===100&&p[1]>=64&&p[1]<=127)||p[0]>=224;
 }
 if(net.isIPv6(ip)){
  const s=ip.toLowerCase();
  return s==='::1'||s==='::'||s.startsWith('fe80:')||s.startsWith('fc')||s.startsWith('fd')||s.startsWith('::ffff:127.')||s.startsWith('::ffff:10.')||s.startsWith('::ffff:192.168.');
 }
 return true;
}
async function safeUrl(raw:string){
 const u=new URL(raw);
 if(u.protocol!=='https:'||u.username||u.password||u.port)throw new Error('Niet ondersteunde link');
 const h=u.hostname.toLowerCase();
 if(h==='localhost'||h.endsWith('.localhost')||h.endsWith('.local')||h.endsWith('.internal'))throw new Error('Niet ondersteunde link');
 if(net.isIP(h)){if(privateIp(h))throw new Error('Niet ondersteunde link')}
 else{
  const rows=await lookup(h,{all:true,verbatim:true});
  if(!rows.length||rows.some(x=>privateIp(x.address)))throw new Error('Niet ondersteunde link');
 }
 return u;
}
async function fetchSafe(start:URL){
 let u=start;const deadline=Date.now()+14000;
 for(let i=0;i<4;i++){
  await safeUrl(u.toString());
  const remaining=deadline-Date.now();if(remaining<=0)throw Object.assign(Error('Bron ophalen duurde te lang'),{name:'AbortError'});
  const c=new AbortController(),t=setTimeout(()=>c.abort(),Math.min(12000,remaining));let r:Response;let html='';
  try{
   r=await fetch(u.toString(),{headers:{'User-Agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1','Accept':'text/html,application/xhtml+xml'},redirect:'manual',signal:c.signal});
   if(r.ok)html=(await r.text()).slice(0,2200000);
  }finally{clearTimeout(t)}
  if(r.status>=300&&r.status<400){
   const loc=r.headers.get('location');if(!loc)throw new Error('Bron verwijst door zonder geldig adres');
   u=await safeUrl(new URL(loc,u).toString());continue;
  }
  return {response:r,url:u,html};
 }
 throw new Error('Te veel doorverwijzingen');
}
function attr(tag:string,name:string){
 const m=tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*(["\'])([\\s\\S]*?)\\1','i'));
 return dec(m?.[2]||'');
}
function meta(html:string,key:string){
 for(const m of html.matchAll(/<meta\b[^>]*>/gi)){
  const tag=m[0],k=(attr(tag,'property')||attr(tag,'name')).toLowerCase();
  if(k===key.toLowerCase())return attr(tag,'content');
 }
 return '';
}
function walkRecipe(x:any):any{
 if(!x)return null;
 if(Array.isArray(x)){for(const v of x){const r=walkRecipe(v);if(r)return r}return null}
 if(typeof x!=='object')return null;
 const type=x['@type'],types=Array.isArray(type)?type:[type];
 if(types.map(String).some(t=>t.toLowerCase()==='recipe'))return x;
 if(x['@graph']){const r=walkRecipe(x['@graph']);if(r)return r}
 return null;
}
function parseLdRecipe(html:string){
 for(const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  try{
   const r=walkRecipe(JSON.parse(m[1].trim()));if(!r)continue;
   const ingredients=Array.isArray(r.recipeIngredient)?r.recipeIngredient.map(String).filter(Boolean):[];
   const stepText=(v:any):string=>{
    if(typeof v==='string')return v;if(!v||typeof v!=='object')return'';
    if(Array.isArray(v.itemListElement))return v.itemListElement.map(stepText).filter(Boolean).join('\n');
    if(typeof v.text==='string')return v.text;if(typeof v.name==='string')return v.name;
    return'';
   };
   const instructions=Array.isArray(r.recipeInstructions)?r.recipeInstructions.map(stepText).filter(Boolean):stepText(r.recipeInstructions).split('\n').filter(Boolean);
   const author=typeof r.author==='string'?r.author:Array.isArray(r.author)?r.author.map((a:any)=>a?.name||a).filter(Boolean).join(', '):r.author?.name||'';
   const duration=(value:any)=>{const m=typeof value==='string'?value.match(/^PT(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?$/i):null;return m&&(m[1]||m[2])?Number(m[1]||0)*60+Number(m[2]||0):null};
   const total=duration(r.totalTime),prep=duration(r.prepTime),cook=duration(r.cookTime);
   const timeText=[total!==null?'Totale tijd: '+total+' minuten':'',prep!==null?'Voorbereiding: '+prep+' minuten':'',cook!==null?'Kooktijd: '+cook+' minuten':''].filter(Boolean).join('\n');
   return {title:String(r.name||''),ingredients,instructions,author:String(author||''),timeText};
  }catch{}
 }
 return null;
}
// Some recipe sites publish the complete recipe in the page, without Recipe JSON-LD.
// Read actual visible recipe sections rather than sending only a short SEO summary.
function visibleRecipe(html:string){
 const clean=html.replace(/<(script|style|noscript|nav|header|footer|svg)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
 const blocks=[...clean.matchAll(/<(?:article|main)\b[^>]*>([\s\S]*?)<\/(?:article|main)>/gi)].map(m=>m[1]);
 for(const block of [...blocks,clean]){
  const text=dec(block.replace(/<(?:br|\/p|\/div|\/li|\/h[1-6]|\/section|\/ul|\/ol)\b[^>]*>/gi,'\n').replace(/<[^>]*>/g,' ')).replace(/\u00a0/g,' ').split('\n').map(s=>s.replace(/[ \t]+/g,' ').trim()).filter(Boolean).join('\n');
  const start=text.search(/(?:^|\n)(?:Ingredi[eë]nten|Ingredients?)\b/i),steps=text.search(/(?:^|\n)(?:Bereiding(?:swijze)?|Instructions?|Directions?|Method|Hoe maak je)\b/i);
  if(start>=0&&steps>start&&/\d|[¼½¾⅓⅔]/.test(text.slice(start,steps)))return text.slice(Math.max(0,start-350),start+55000);
 }
 return '';
}
// Read only captions tied to the requested public video, never comments or recommendations.
export function publicVideoCaption(html:string,url:URL){
 const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
 const videoId=url.pathname.match(/\/video\/(\d+)/)?.[1];
 for(const match of scripts){
  const tag=match[0].slice(0,match[0].indexOf('>')+1);let data:any;
  try{data=JSON.parse(match[1].trim())}catch{continue}
  if(videoId&&/(?:^|\.)tiktok\.com$/.test(url.hostname)){
   const item=attr(tag,'id')==='__UNIVERSAL_DATA_FOR_REHYDRATION__'?data?.__DEFAULT_SCOPE__?.['webapp.video-detail']?.itemInfo?.itemStruct:attr(tag,'id')==='SIGI_STATE'?data?.ItemModule?.[videoId]:null;
   if(String(item?.id)===videoId&&typeof item.desc==='string'&&item.desc.trim())return {text:item.desc,author:typeof item.author?.uniqueId==='string'?item.author.uniqueId:null};
  }
  if(attr(tag,'type').toLowerCase()!=='application/ld+json')continue;
  const videos:any[]=[];const walk=(v:any)=>{if(Array.isArray(v)){v.forEach(walk);return}if(!v||typeof v!=='object')return;const types=Array.isArray(v['@type'])?v['@type']:[v['@type']];if(types.includes('VideoObject'))videos.push(v);if(v['@graph'])walk(v['@graph']);if(v.mainEntity)walk(v.mainEntity)};walk(data);
  const same=(raw:any)=>{try{const u=new URL(String(raw),url);return u.hostname===url.hostname&&u.pathname.replace(/\/$/,'')===url.pathname.replace(/\/$/,'')}catch{return false}};
  const video=videos.find(v=>same(v.url)||same(v.mainEntityOfPage?.['@id']||v.mainEntityOfPage))||(videos.length===1?videos[0]:null);
  if(video&&typeof video.description==='string'&&video.description.trim())return {text:video.description,author:typeof video.author==='string'?video.author:typeof video.author?.name==='string'?video.author.name:null};
 }
 return null;
}
function socialAuthor(text:string){
 return (text.match(/- ([a-z0-9_.]+) on (?:January|February|March|April|May|June|July|August|September|October|November|December)/i)||[])[1]||null;
}
async function aanTafelRecipe(start:URL){
 if(start.hostname!=='aantafel.fubz.fyi')return null;
 const match=start.pathname.match(/^\/recept\/([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})(?:\/[^/]+)?\/?$/i);if(!match)return null;
 // This is the same anonymous, read-only endpoint used by the public recipe page.
 // No account cookies, API keys, JavaScript execution or collection enumeration.
 const {response,html}=await fetchSafe(new URL('https://atfl-api.fubz.fyi/api/recipes/'+match[1]));
 if(!response.ok)throw Object.assign(Error('Aan Tafel geeft dit recept niet openbaar vrij. Voeg de recepttekst of een screenshot toe.'),{status:422,code:response.status===401||response.status===403?'SOURCE_ACCESS_DENIED':'SOURCE_UNAVAILABLE'});
 let recipe:any;try{recipe=JSON.parse(html).recipe}catch{throw Object.assign(Error('De openbare receptgegevens van Aan Tafel zijn niet leesbaar.'),{status:422,code:'SOURCE_UNAVAILABLE'})}
 if(!recipe||String(recipe.id).toLowerCase()!==match[1].toLowerCase())throw Object.assign(Error('De ontvangen receptgegevens horen niet bij deze link.'),{status:422,code:'SOURCE_UNAVAILABLE'});
 const ingredients=Array.isArray(recipe.ingredients)?recipe.ingredients.map((x:any)=>x?.source_text).filter((x:any)=>typeof x==='string'&&x.trim()):[];
 const instructions=Array.isArray(recipe.instructions)?recipe.instructions.map((x:any)=>x?.description).filter((x:any)=>typeof x==='string'&&x.trim()):[];
 if(typeof recipe.title!=='string'||!recipe.title.trim()||!ingredients.length||!instructions.length)throw Object.assign(Error('Het openbare recept mist ingrediënten of bereidingsstappen.'),{status:422,code:'SOURCE_TEXT_REQUIRED'});
 const author=typeof recipe.source?.author==='string'?recipe.source.author:null;
 const servings=recipe.yield?.source_text??recipe.yield?.servings;
 const text=[recipe.title,typeof recipe.description==='string'?recipe.description:'',servings?'Porties: '+String(servings):'','Ingrediënten:\n'+ingredients.join('\n'),'Bereiding:\n'+instructions.join('\n')].filter(Boolean).join('\n\n').slice(0,60000);
 return {sourceURL:start.toString(),sharedText:text,sourceAuthor:author,text,author,extraction:'aan-tafel-public-recipe'};
}
export async function readRecipeSource(raw:string){
 const start=await safeUrl(raw);const aanTafel=await aanTafelRecipe(start);if(aanTafel)return aanTafel;
 const {response,url,html}=await fetchSafe(start);
 if(!response.ok){console.error('Recipe source fetch refused',{host:url.hostname,status:response.status,server:response.headers.get('server'),contentType:response.headers.get('content-type')});throw Object.assign(Error(response.status===403?'Deze website weigert de aanvraag vanuit de appserver (403). Voeg de recepttekst of een receptfoto toe; je bronlink blijft behouden.':'De bronwebsite geeft HTTP '+response.status+' en levert geen leesbare recepttekst. Probeer opnieuw of voeg screenshots toe; de bronlink blijft behouden.'),{status:422,code:response.status===403?'SOURCE_ACCESS_DENIED':'SOURCE_HTTP_'+response.status});}
 return extractRecipePage(html,url);
}
export function extractRecipePage(html:string,url:URL){
 const ld=parseLdRecipe(html),visible=visibleRecipe(html);
 if(ld&&ld.ingredients.length&&ld.instructions.length){const text=[ld.title,ld.timeText,'Ingrediënten:\n'+ld.ingredients.join('\n'),'Bereiding:\n'+ld.instructions.join('\n')].join('\n\n');return {sourceURL:url.toString(),sharedText:text.slice(0,60000),sourceAuthor:ld.author||null,text:text.slice(0,60000),author:ld.author||null,extraction:'recipe-jsonld'}}
 const description=meta(html,'og:description')||meta(html,'description')||meta(html,'twitter:description'),title=meta(html,'og:title')||meta(html,'twitter:title')||dec((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'');
 const caption=publicVideoCaption(html,url);
 const partial=ld?[ld.title,ld.ingredients.length?'Ingrediënten:\n'+ld.ingredients.join('\n'):'',ld.instructions.length?'Bereiding:\n'+ld.instructions.join('\n'):''].filter(Boolean).join('\n\n'):'';
 const content=visible||[partial,caption?.text,description].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join('\n\n');
 const text=[title,content].filter(Boolean).join('\n').trim().slice(0,60000),author=ld?.author||caption?.author||socialAuthor(description);
 if(text.length<10)throw Object.assign(Error('Geen bruikbare recepttekst gevonden. Voeg de caption, transcriptie of een receptfoto toe.'),{status:422,code:'SOURCE_TEXT_REQUIRED'});
 return {sourceURL:url.toString(),sharedText:text,sourceAuthor:author,text,author,extraction:visible?'recipe-page-text':caption?'public-video-caption':partial?'recipe-jsonld-partial':'page-metadata'};
}
export default async function handler(req:any,res:any){res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.status(405).json({message:'POST required'});try{return res.status(200).json(await readRecipeSource(String(req.body?.url||'')))}catch(e:any){if(e?.name==='AbortError')return res.status(504).json({message:'Bron ophalen duurde te lang',code:'SOURCE_TIMEOUT'});if(String(e?.message||'').includes('Niet ondersteunde'))return res.status(400).json({message:'Niet ondersteunde of onveilige link',code:'SOURCE_INVALID'});return res.status(e?.status||422).json({message:e?.status?e.message:'Link kon niet automatisch worden uitgelezen',code:e?.code||'SOURCE_UNAVAILABLE'})}}
