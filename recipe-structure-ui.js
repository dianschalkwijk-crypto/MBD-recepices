(()=>{'use strict';
const C=window.MBDRecipeStructure;if(!C)return;
const style=document.createElement('style');style.textContent='input,textarea,[contenteditable=true]{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}.recipe-more{width:100%;margin-top:8px}.recipe-more summary{cursor:pointer;padding:8px}.recipe-extra-actions{display:flex;flex-wrap:wrap;gap:8px}.recipe-card{overflow:hidden}.mbd-compare-dialog{width:min(1100px,96vw);max-height:90dvh;overflow:auto;background:#faf7f0;color:#193e34;border:1px solid #d6c6a4;border-radius:20px;padding:20px}.mbd-compare-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:18px}.mbd-compare-grid article{min-width:0;background:white;padding:16px;border:1px solid #e6ddd3;border-radius:14px}.mbd-compare-grid img{width:100%;max-height:200px;object-fit:contain}.mbd-compare-grid pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}.mbd-compare-dialog::backdrop{background:#0007}.mbd-compare-select{font-size:13px;margin:6px 0}.mbd-compare-dialog button{margin:8px 0}';document.head.append(style);
const selected=new Set();let visible=[];
const recipes=()=>typeof state!=='undefined'?state.recipes:[];
const make=(tag,value)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;return e};
function compare(){const ids=C.numbers(document.querySelector('#recipeSearch')?.value);const chosen=recipes().filter(r=>selected.has(r.mdb||r.id)||ids?.includes(C.number(r.mdb)));if(chosen.length<2)return;
 const d=make('dialog');d.className='mbd-compare-dialog';const close=make('button','Sluiten');close.onclick=()=>d.close();d.append(close,make('h2','Recepten vergelijken'),make('p','Alleen bestaande informatie. Gelijke regels zijn tekstueel gelijk; afwijkende hoeveelheden blijven verschillen. Er wordt niets samengevoegd of verwijderd.'));
 const difference=C.compare(chosen),same=make('section');same.append(make('h3','Overeenkomsten'),make('pre',difference.same.join('\n')||'Geen exact gelijke ingrediëntregels.'));d.append(same);const grid=make('div');grid.className='mbd-compare-grid';
 for(const r of chosen){const a=make('article');a.append(make('h3',`${r.mdb||''} · ${r.title||''}`));const url=r.ownPhotoURL||r.photoURL||(r.mdb?'/api/notion/photo?mdb='+encodeURIComponent(r.mdb):'');if(url){const img=make('img');img.src=url;img.alt=r.title||'Receptfoto';a.append(img)}for(const [title,value] of [['Ingrediënten en hoeveelheden',C.lines(r.ingredients).join('\n')],['Bereiding',C.lines(r.steps||r.instructions).join('\n')],['Bereidingstijd',C.timeText(r)],['Voedingswaarden',window.MBDTimeCore?MBDTimeCore.nutritionText(r):typeof r.nutrition==='object'?Object.entries(r.nutrition||{}).map(([k,v])=>k+': '+C.text(v)).join('\n'):C.text(r.nutrition)],['Afwijkende ingrediëntregels',difference.different.find(x=>x.mdb===r.mdb)?.lines.join('\n')]]){a.append(make('h4',title),make('pre',value||'Niet beschikbaar in dit recept.'))}if(r.sourceURL&&/^https?:\/\//i.test(r.sourceURL)){const l=make('a','Originele bron');l.href=r.sourceURL;l.target='_blank';l.rel='noopener noreferrer';a.append(l)}grid.append(a)}d.append(grid);document.body.append(d);d.addEventListener('close',()=>d.remove());d.showModal();}
let compareButton;
function decorate(){const list=document.querySelector('#recipeList');if(!list)return;if(!compareButton){compareButton=make('button','Vergelijken');compareButton.id='compareRecipes';compareButton.onclick=compare;document.querySelector('#recipeSearch')?.after(compareButton)}visible=[];
 for(const card of list.querySelectorAll('.recipe-card')){const id=card.querySelector('[data-view]')?.dataset.view;const r=recipes().find(x=>String(x.id)===id);if(!r)continue;if(!card.hidden&&card.style.display!=='none')visible.push(r);
 let more=card.querySelector('.recipe-more');if(!more){more=make('details');more.className='recipe-more';more.append(make('summary','Meer opties'));card.querySelector('.recipe-actions')?.append(more)}
 // Extensions may add action buttons after the initial render; keep them accessible here.
 for(const b of card.querySelectorAll('button,a'))if(!b.matches('[data-view],[data-open],[data-primary-social],.mbd-compare-input')&&!more.contains(b))more.append(b);
 for(const e of card.querySelectorAll('.recipe-meta'))if(e.textContent.length>220)more.append(e);
 if(!card.querySelector('.mbd-compare-select')){const label=make('label',' Selecteer voor vergelijking');label.className='mbd-compare-select';const c=make('input');c.type='checkbox';c.checked=selected.has(r.mdb||r.id);c.onchange=()=>{c.checked?selected.add(r.mdb||r.id):selected.delete(r.mdb||r.id);update()};label.prepend(c);more.append(label)}
 }
 update();
}
function update(){const ids=C.numbers(document.querySelector('#recipeSearch')?.value);compareButton.hidden=!(selected.size>1||ids?.length>1);}
const counts=make('details');counts.id='recipeCountDetails';counts.append(make('summary','Receptaantallen en opslag'));const countText=make('p');counts.append(countText);document.querySelector('#recipeList')?.after(counts);const refreshCounts=()=>{const summary=window.MBDCatalogSummary;countText.textContent='Op dit apparaat: '+recipes().length+' recepten. Online catalogus: '+(window.MBDCatalogTotal??'nog niet gelezen')+(summary?' records, waarvan '+summary.active+' actief, '+summary.duplicates+' apart gehouden dubbels en '+summary.tests+' testrecords.':'.')+' Verschillen kunnen ontstaan door privé/importrecepten, filters en een oudere accountkopie. Er wordt niets verwijderd om aantallen gelijk te maken.';};refreshCounts();setInterval(refreshCounts,5000);
let pending;const list=document.querySelector('#recipeList');if(list){const observer=new MutationObserver(()=>{clearTimeout(pending);pending=setTimeout(()=>{observer.disconnect();decorate();observer.observe(list,{childList:true,subtree:true})},30)});observer.observe(list,{childList:true,subtree:true});}
document.querySelector('#recipeSearch')?.addEventListener('input',()=>setTimeout(decorate,20));setTimeout(decorate,300);
const reread=document.querySelector('#rereadImport');if(reread)reread.onclick=()=>{const source=document.querySelector('#sourceText').value||[document.querySelector('#reviewTitle').value,'Ingrediënten:',document.querySelector('#reviewIngredients').value,'Bereiding:',document.querySelector('#reviewSteps').value].join('\n');const parsed=MBDRecipeImport.parse(source);if(typeof currentDraft!=='undefined'&&currentDraft){currentDraft={...currentDraft,title:parsed.title,ingredients:parsed.ingredients,steps:parsed.steps,notes:parsed.notes||currentDraft.notes||'',mode:'local'};fillReview();rememberImportDraft();}else analyze();};
})();

/* Mobile-first MBD library: presentation only; the existing search and planner remain authoritative. */
(()=>{
'use strict';
const screen=document.querySelector('[data-screen="recipes"]'),list=document.querySelector('#recipeList');
if(!screen||!list)return;
const q=(s,root=document)=>root.querySelector(s);
const el=(tag,content)=>{const node=document.createElement(tag);if(content!==undefined)node.textContent=content;return node};
const button=(label,fn)=>{const b=el('button',label);b.type='button';b.addEventListener('click',fn);return b};
const style=el('style');
style.textContent=`
body:has([data-screen="recipes"].active) .topbar{padding:9px 16px;min-height:0}
body:has([data-screen="recipes"].active) .topbar img{width:29px;height:39px}
body:has([data-screen="recipes"].active) #pageTitle{font-size:22px;line-height:1.15;margin:0}
body:has([data-screen="recipes"].active) .topbar .eyebrow{font-size:10px}
[data-screen="recipes"] .search-wrap{position:relative;top:auto;z-index:auto;padding:0;margin:0 0 9px}
[data-screen="recipes"] .recipe-search-label{font-size:13px;margin:0 0 5px}
[data-screen="recipes"] #recipeSearch{min-height:44px;padding:10px 12px;border-radius:12px}
[data-screen="recipes"] .library-note{padding:0;margin:0 0 6px;min-height:0;line-height:1.3}
[data-screen="recipes"] .library-note>b{font-size:15px;line-height:1.4;font-weight:650}
[data-screen="recipes"] .library-note>span{display:none}
[data-screen="recipes"] #mbd-search-tools{margin:0 0 7px!important;padding:0;border:0;background:none}
[data-screen="recipes"] #mbd-result-count{font-size:12px;margin:0 0 5px!important}
[data-screen="recipes"] .recipe-disclosure{margin:0 0 5px;border-radius:10px}
[data-screen="recipes"] .recipe-disclosure>summary{font-size:13px;padding:9px 12px;min-height:0}
#mbd-library-tools{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start;margin:0 0 10px}
#mbd-library-tools>button,#mbd-library-tools>details>summary{box-sizing:border-box;width:100%;min-height:40px;padding:9px 8px;font-size:13px;font-weight:700;border:1px solid #c9b68f;border-radius:10px;cursor:pointer;text-align:center}
#mbd-library-tools>button{background:#183e34;color:#fffaf0}
#mbd-library-tools>details>summary{background:#faf7f0;color:#183e34;list-style:none}
#mbd-library-tools>details>summary::-webkit-details-marker{display:none}
#mbd-library-tools>details[open]{grid-column:1/-1;grid-row:2}
#mbd-library-tools>details[open]>summary{margin-bottom:7px;text-align:left}
#mbd-library-tools .book-action{min-height:38px;font-size:13px;padding:8px 12px;margin:0 0 6px}
#recipeList.stack{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start}
#recipeList>.empty{grid-column:1/-1}
#recipeList .recipe-card{padding:8px;min-width:0;border-radius:13px;background:#fff;box-shadow:0 2px 7px #183e3409}
#recipeList .recipe-card[hidden]{display:none!important}
#recipeList .recipe-card img.mbd-recipe-thumb,#recipeList .recipe-card img.recipe-thumb{float:none!important;width:100%!important;height:auto!important;aspect-ratio:4/3;object-fit:cover!important;margin:0 0 7px!important;border-radius:9px!important;cursor:pointer}
#recipeList .recipe-card .mdb-badge{font-size:10px;padding:2px 6px;margin:0 0 4px}
#recipeList .recipe-card .recipe-title{font-size:14px;line-height:1.3;overflow-wrap:anywhere}
#recipeList .recipe-card .recipe-meta{font-size:11px;line-height:1.3;overflow-wrap:anywhere}
#recipeList .recipe-actions{gap:4px;margin-top:7px}
#recipeList .recipe-actions>button,#recipeList .recipe-actions>a{flex:1 1 0;font-size:11px;min-height:34px;padding:5px 4px;border-radius:8px}
#recipeList .recipe-more{margin-top:1px;font-size:11px}
#recipeList .recipe-more summary{padding:5px 2px}
#recipeList .recipe-extra-actions{gap:4px}
#recipeList .recipe-extra-actions button,#recipeList .recipe-extra-actions a{flex:1 1 100%}
#mbd-library-swipe{box-sizing:border-box;width:min(92vw,420px);max-height:88dvh;overflow:auto;border:1px solid #c9b68f;border-radius:20px;background:#fffdf8;color:#183e34;padding:16px}
#mbd-library-swipe::backdrop{background:#162e2866}
#mbd-library-swipe .mbd-swipe-head{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:12px;font-size:13px}
#mbd-library-swipe .mbd-swipe-card{touch-action:pan-y;user-select:none;border:1px solid #e3d8c3;border-radius:14px;overflow:hidden;background:white;padding:12px}
#mbd-library-swipe .mbd-swipe-card img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:9px;display:block;pointer-events:none}
#mbd-library-swipe .mbd-swipe-card h2{font-size:21px;margin:7px 0;overflow-wrap:anywhere}
#mbd-library-swipe .mbd-swipe-card p{font-size:13px;margin:6px 0}
#mbd-library-swipe .mbd-swipe-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
#mbd-library-swipe button{width:auto;padding:10px;font-size:13px;border-radius:10px;border:1px solid #c9b68f;background:#faf7f0;color:#183e34;min-height:40px}
#mbd-library-swipe .mbd-swipe-add{background:#183e34;color:white}
#mbd-library-swipe .mbd-swipe-help{font-size:12px;margin:12px 0 0;line-height:1.4}
@media(max-width:320px){#recipeList.stack{grid-template-columns:1fr}}
`;
document.head.append(style);
const tools=el('div');tools.id='mbd-library-tools';
const more=el('details');more.append(el('summary','Meer opties ▾'));
const swipe=button('Swipe recepten',openSwipe);tools.append(swipe,more);
function arrange(){
 if(!tools.isConnected)list.before(tools);
 for(const node of Array.from(screen.children)){
  if(node===tools||node===list||node.id==='mbd-search-tools')continue;
  const label=node.querySelector?.(':scope > summary')?.textContent?.trim()||'';
  if(node.id==='open-cookbooks'||node.id==='mbd-extras'||label==='Ideeën voor vandaag')more.append(node);
 }
 const counts=q('#recipeCountDetails'),status=q('#mbd-sync-v2'),settings=q('[data-screen="settings"]');
 if(counts&&settings&&counts.parentNode!==settings){counts.classList.add('card');settings.append(counts)}
 if(counts&&status&&status.parentNode!==counts)counts.append(status);
}
arrange();
let scheduled=false;
new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;arrange()})}}).observe(screen,{childList:true,subtree:true});
list.addEventListener('click',e=>{
 const img=e.target.closest?.('img.mbd-recipe-thumb,img.recipe-thumb');
 if(img&&list.contains(img))img.closest('.recipe-card')?.querySelector('[data-view]')?.click();
});
function cardId(c){return c.querySelector('[data-view]')?.dataset.view}
function visibleCards(){return Array.from(list.querySelectorAll('.recipe-card')).filter(c=>!c.hidden&&c.style.display!=='none'&&cardId(c))}
function openSwipe(){
 const ids=visibleCards().map(cardId);
 if(q('#mbd-library-swipe'))return;
 const d=el('dialog');d.id='mbd-library-swipe';d.setAttribute('aria-label','Swipe recepten');
 let index=0,start=null;
 const head=el('div');head.className='mbd-swipe-head';const position=el('span');position.setAttribute('aria-live','polite');
 head.append(position,button('Sluiten',()=>d.close()));
 const panel=el('div');panel.className='mbd-swipe-card';
 const actions=el('div');actions.className='mbd-swipe-actions';
 const previous=button('← Vorige',()=>move(-1));
 const next=button('Volgende →',()=>move(1));
 const view=button('Bekijk recept',()=>activate('view'));
 const add=button('Naar weekmenu',()=>activate('plan'));add.className='mbd-swipe-add';
 actions.append(previous,next,view,add);
 const help=el('p','Swipe naar links voor het volgende gerecht. Swipe naar rechts om een dag, eetmoment en porties te kiezen. Zonder bevestiging wordt niets ingepland.');help.className='mbd-swipe-help';
 d.append(head,panel,actions,help);document.body.append(d);
 function current(){return visibleCards().find(c=>cardId(c)===ids[index])}
 function move(step){index=Math.max(0,Math.min(ids.length-1,index+step));render()}
 function activate(kind){
  const action=current()?.querySelector(kind==='plan'?'[data-plan]':'[data-view]');
  if(!action){render();return}
  d.close();action.click();
 }
 function render(){
  const c=current();panel.replaceChildren();
  position.textContent=ids.length?(index+1)+' / '+ids.length:'Geen recepten';
  previous.disabled=index<=0;next.disabled=index>=ids.length-1;view.disabled=add.disabled=!c;
  if(!c){panel.append(el('p','Geen passende recepten meer. Sluit dit venster en pas je zoekopdracht of filters aan.'));return}
  const image=c.querySelector('img.mbd-recipe-thumb,img.recipe-thumb');
  if(image&&!image.dataset.loadError&&image.style.display!=='none'&&image.src){const im=el('img');im.src=image.currentSrc||image.src;im.alt=image.alt||'Receptfoto';im.draggable=false;im.onerror=()=>im.replaceWith(el('p','Geen foto beschikbaar'));panel.append(im)}
  panel.append(el('p',c.querySelector('.mdb-badge')?.textContent||''),el('h2',c.querySelector('.recipe-title')?.textContent||'Recept'),el('p',c.querySelector('.recipe-meta')?.textContent||''));
 }
 panel.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){start={x:e.clientX,y:e.clientY,id:e.pointerId};panel.setPointerCapture?.(e.pointerId)}});
 panel.addEventListener('pointercancel',()=>{start=null});
 panel.addEventListener('pointerup',e=>{
  if(!start||e.pointerId!==start.id)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
  if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.5)return;
  if(dx<0)move(1);else activate('plan');
 });
 d.addEventListener('close',()=>{d.remove()},{once:true});render();d.showModal();
}
})();
