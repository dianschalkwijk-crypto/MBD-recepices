/* Read-only menu document: original recipe identifiers and source ingredients only. */
(()=>{'use strict';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function build({start,end,items,recipes}){
 const K=globalThis.MBDKitchen,W=globalThis.MBDWeekCore;if(!K||!W)throw Error('Weekmenuhulpmiddelen zijn nog niet geladen.');K.date(start);K.date(end);if(end<start||end>K.shift(start,30))throw Error('Kies een periode van maximaal 31 dagen.');
 const selected=items.filter(x=>x.date>=start&&x.date<=end).slice().sort((a,b)=>a.date.localeCompare(b.date)||K.slots.findIndex(x=>x[0]===a.slot)-K.slots.findIndex(x=>x[0]===b.slot));
 if(!selected.length)throw Error('Geen opgeslagen maaltijden in deze periode.');
 const lines=[],links=[],warnings=[];const meals=selected.map(item=>{
  const r=recipes.find(r=>r.mdb===item.mdb||r.id===item.mdb),slot=K.slots.find(x=>x[0]===item.slot)?.[1]||item.slot;
  if(!r){warnings.push('Recept '+(item.mdb||item.name)+' niet beschikbaar; ingrediënten niet aangevuld.');return `<section><h2>${esc(item.date+' · '+slot)}</h2><p>${esc(item.name)}</p><p>Receptgegevens niet beschikbaar.</p></section>`}
  const source=W.basePeople(r.portions),factor=r.portionPolicy==='keep_original_batch'||!source?1:item.servings/source;
  const ingredients=K.text(r.ingredients).split('\n').map(x=>x.trim()).filter(Boolean).map(x=>W.scale(x,factor));
  if(!source)warnings.push((r.mdb||r.title)+': bronporties onbekend; ingrediënten niet omgerekend.');
  if(!ingredients.length||!K.text(r.steps).trim())warnings.push((r.mdb||r.title)+': receptinformatie onvolledig.');
  if(item.batchId){const extras=K.text(item.extraIngredients).split('\n').filter(Boolean);lines.push(...extras)}else lines.push(...ingredients);
  const url=W.recipeURL(r);if(url)links.push({mdb:r.mdb,url});
  const origins=W.sourceLinks(r);
  const time=r.timings?.totalMinutes!=null?r.timings.totalMinutes+' minuten totaal':r.time||'Totale bereidingstijd onbekend';
  return `<section><h2>${esc(item.date+' · '+slot)}</h2><h3>${esc(r.title||item.name)} · ${url?`<a href="${esc(url)}">${esc(r.mdb)}</a>`:esc(r.mdb||'Privérecept')}</h3><p>${esc(time)} · ${esc(item.servings)} gewenste receptporties</p>${item.batchId?'<p>Uit diepvriesvoorraad; alleen aanvullende ingrediënten tellen mee in de boodschappen.</p>':''}<h4>Ingrediënten</h4><ul>${ingredients.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul><h4>Bereiding</h4><p class="steps" style="white-space:pre-wrap">${esc(K.text(r.steps))}</p>${origins.length?'<p>Bron: '+origins.map(x=>`<a href="${esc(x.url)}">${esc(x.url)}</a>`).join(' · ')+'</p>':''}</section>`;
 });
 const shopping=K.combine(lines),body=`<h1>MadeByDian · Weekmenu</h1><p>${esc(start)} t/m ${esc(end)}</p><p>Afdruk van opgeslagen maaltijden. Ingrediënten en bereiding komen uit je bestaande recepten.</p>${meals.join('')}<section><h2>Boodschappen uit recepten</h2><p>Voorraad en handmatige bestelhoeveelheden zijn niet afgetrokken. AH-prijzen en Bonus zijn bij deze afdruk niet geverifieerd.</p><ul>${shopping.map(l=>'<li>'+esc((l.quantity===null?'Hoeveelheid controleren':Math.round(l.quantity*100)/100)+' '+l.unit+' '+l.name)+'</li>').join('')}</ul></section>${warnings.length?'<section><h2>Nalopen</h2><ul>'+[...new Set(warnings)].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>':''}`;
 return {body,links,shopping,warnings:[...new Set(warnings)],count:selected.length};
}
function documentHTML(input){const d=build(input);return '<!doctype html><html lang="nl"><meta charset="utf-8"><title>MadeByDian · Weekmenu</title><style>body{font:12pt/1.5 Georgia,serif;color:#302b27;margin:24px}h1,h2,h3{color:#32644d}section{border-top:1px solid #e6ddd5;padding-top:12px;margin-top:18px}a{color:#793f4b}.steps{white-space:pre-wrap}@page{size:A4;margin:16mm}h2,h3,h4{break-after:avoid}</style>'+d.body+'</html>'}
globalThis.MBDWeekDocument={build,documentHTML};
})();
