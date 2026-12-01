import {recipeRoutingReceipt} from './recipe-routing-receipt.js';
import {recipeCorrectionDialog} from './recipe-intake-ui.js';
import {readPlannerPackage,plannerProposals,plannerSourceKey} from './planner-source-intake.js?v=2';
import {validateRegister,deliveryPlan} from './import-register-core.js';
import {inventoryExport,fingerprint} from './chat-export-core.js';
const $=s=>document.querySelector(s);let input=null,offset=0,reports=[],fileFingerprint=null,centralEntries=[];const maxBytes=80*1024*1024;
$('#load-register').onclick=async()=>{const button=$('#load-register');button.disabled=true;try{if(!window.supabase)throw Error('Aanmeldmodule niet geladen.');const client=window.supabase.createClient('https://ywsdubincfabjhvjqkot.supabase.co','sb_publishable_sIPgFRcpRiszmq8vuWLkAg_K-C0gzfF');const {data}=await client.auth.getSession();if(!data.session?.access_token)throw Error('Log eerst in via Mijn account.');const response=await fetch('/api/app?intake=registry',{headers:{Authorization:'Bearer '+data.session.access_token}}),value=await response.json();if(!response.ok)throw Error(value.error||'Register niet bereikbaar.');validateRegister(value);centralEntries=value.entries;renderPlannerProposals();$('#register-status').textContent=`${centralEntries.length} bronversies uit het centrale register gelezen.`+(value.partial?' Onvolledige selectie; geen volledige duplicaatcontrole.':'')+' Er is niets gewijzigd.';}catch(e){$('#register-status').textContent=e.message;}finally{button.disabled=false}};
$('#export-file').onchange=()=>{input=null;offset=0;reports=[];fileFingerprint=null;$('#download').disabled=true;$('#results').replaceChildren();$('#status').textContent='Nieuw bestand gekozen; nog niets verwerkt.';$('#read').disabled=false};
async function recipeAPI(method,body,mdb=''){if(!window.supabase)throw Error('Aanmeldmodule niet geladen.');const client=window.supabase.createClient('https://ywsdubincfabjhvjqkot.supabase.co','sb_publishable_sIPgFRcpRiszmq8vuWLkAg_K-C0gzfF');const {data}=await client.auth.getSession();if(!data.session?.access_token)throw Error('Log in via Mijn account.');const r=await fetch('/api/app?intake=recipe'+(mdb?'&mdb='+encodeURIComponent(mdb):''),{method,headers:{Authorization:'Bearer '+data.session.access_token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),result=await r.json();if(!r.ok)throw Error(result.error||'Recept niet bereikbaar.');return result}
function element(tag,text,parent){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
$('#read').onclick=async()=>{const button=$('#read');button.disabled=true;try{const file=$('#export-file').files[0];if(!file)throw Error('Kies eerst conversations.json.');if(file.size>maxBytes)throw Error('Dit bestand is groter dan 80 MB. Verwerk het op een computer in kleinere exportdelen.');if(!input){const raw=await file.text();const parsed=JSON.parse(raw),hash=await fingerprint(raw);const progress=$('#progress-file').files[0];let restored=[];let cursor=0;if(progress){if(progress.size>maxBytes)throw Error('Voortgangsbestand te groot.');const saved=JSON.parse(await progress.text());if(saved.schema!=='mbd-source-intake-v1'||saved.fileFingerprint!==hash||!Array.isArray(saved.batches)||saved.batches.some(r=>!Array.isArray(r.entries)||!Array.isArray(r.exceptions)||r.schema!=='mbd-source-intake-v1'))throw Error('Dit voortgangsrapport hoort niet bij dezelfde export.');const next=saved.batches.at(-1)?.nextCursor;const total=(Array.isArray(parsed)?parsed:parsed.conversations)?.length;if(next===null)throw Error('Dit rapport heeft deze export al volledig uitgelezen; de voorstellen staan in je opgeslagen rapport.');if(!Number.isInteger(next)||next<0||next>total)throw Error('Ongeldige hervatpositie.');cursor=next;restored=saved.batches;}input=parsed;fileFingerprint=hash;offset=cursor;reports=restored;}let processed=[];const register=$('#register-file').files[0];if(register){if(register.size>maxBytes)throw Error('Registerbestand te groot.');const r=JSON.parse(await register.text());if(r.schema==='mbd-central-import-register-v1'){validateRegister(r);centralEntries=r.entries;renderPlannerProposals();r.processedMessageFingerprints=r.entries.filter(e=>e.status==='applied'&&e.messageFingerprint).map(e=>e.messageFingerprint)}if(!Array.isArray(r.processedMessageFingerprints))throw Error('Register mist processedMessageFingerprints. Een voorstelrapport is geen verwerkt-register.');processed=r.processedMessageFingerprints;if(processed.some(x=>typeof x!=='string'||!/^[a-f0-9]{64}$/.test(x)))throw Error('Register bevat ongeldige vingerafdrukken.');}
let recipes=[];const local=JSON.parse(localStorage.getItem('madebydian-recipes-filled-copy-v0.5')||'null');recipes=Array.isArray(local)?local:local?.recipes||[];
// In-session copies are skipped; proposals are never represented as processed in the shared register.
const report=await inventoryExport(input,{recipes,registerEntries:centralEntries,processedMessageFingerprints:[...processed,...reports.flatMap(r=>r.entries.map(e=>e.messageFingerprint))],offset});reports.push(report);offset=report.nextCursor;$('#download').disabled=false;$('#status').textContent=`${report.conversationsProcessed} gesprekken gelezen; ${report.entries.length} nieuwe fragmenten, ${report.duplicatesSkipped} dubbele fragmenten overgeslagen. ${report.exceptions.length} uitzonderingen. `+(offset===null?'Bestand uitgelezen.':'Volgende batch klaar.');for(const item of report.entries){const a=document.createElement('article');element('h2',item.conversationTitle,a);element('p','Routevoorstel: '+item.target+' · '+(item.role==='user'?'Jouw bericht':'Assistentvoorstel, niet automatisch goedgekeurd'),a);element('p',item.matchedRecipeIds.length?'Bestaand recept: '+item.matchedRecipeIds.join(', '):'Nog koppelen; geen nieuw receptnummer toegekend.',a);if(item.routeNeedsReview)element('p','Meerdere onderwerpen: één hoofdrecord kiezen; andere apps krijgen een verwijzing.',a);if(item.registerMatches.length)element('p','Bekende bron in centraal register: '+item.registerMatches.map(x=>x.targetRecord||x.sourceKey).join(', ')+'. Alleen unieke aanvullingen verwerken.',a);element('pre',item.originalText,a);if(item.relatedApps.includes('MBD Recepten')){const edit=element('button','Bestaand recept aanvullen',a);edit.onclick=()=>recipeCorrectionDialog(item,{api:recipeAPI,onSaved:receipt=>{item.applicationReceipts||=[];item.applicationReceipts.push(receipt);edit.textContent='Nog een receptonderdeel aanvullen';element('p','Onderdeel opgeslagen: '+receipt.fields.join(', ')+'. Overige broninformatie blijft een voorstel.',a)}});}if(item.nutritionInformationStatus)element('p','Voorkeur/allergie: expliciete bevestiging nodig; geen instelling gewijzigd.',a);if(item.sourceVerification==='social_content_unverified')element('p','Socialmedia-broninhoud onbevestigd.',a);if(item.attachmentsUnavailable)element('p','Bijlage genoemd; oorspronkelijke foto/video nog nodig.',a);$('#results').append(a)}for(const e of report.exceptions)element('p','Gesprek '+e.conversationIndex+': '+e.error,$('#results'));button.disabled=offset===null;}catch(e){$('#status').textContent=e.message;button.disabled=false}};
$('#download').onclick=()=>{const blob=new Blob([JSON.stringify({schema:'mbd-source-intake-v1',fileFingerprint,sharedRegisterUpdated:reports.some(r=>r.entries.some(e=>e.applicationReceipts?.some(x=>x.registryPageId))),batches:reports,deliveryPlan:deliveryPlan(reports.flatMap(r=>r.entries))},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='MadeByDian-bronaanvullingen.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};

let plannerItems=[],plannerReceipts=[];
$('#planner-receipt').onclick=()=>{
 const value={format:'mbd-routing-receipt-v1',destination:'MBD Recepten',status:'partial',entries:plannerReceipts};
 const blob=new Blob([JSON.stringify(value,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='MBD-Recepten-ontvangstbewijs.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
function rememberPlannerReceipt(item,receipt){
 try{
  const proof=recipeRoutingReceipt(item,receipt);
  for(const entry of proof.entries)if(!plannerReceipts.some(old=>old.actionId===entry.actionId&&old.registryId===entry.registryId))plannerReceipts.push(entry);
  $('#planner-receipt').disabled=!plannerReceipts.length;
  $('#planner-receipt-status').textContent=plannerReceipts.length+' gedeeltelijke bevestigingen klaar. Bewaar dit bestand en open het in Life & Planner bij Import & register. Het bevat geen gesprekstekst. Bewaar het vóór je deze pagina sluit.';
 }catch(error){$('#planner-receipt-status').textContent='Receptonderdeel opgeslagen. Ontvangstbestand niet beschikbaar: '+error.message;}
}


function renderPlannerProposals(){
 const results=$('#planner-results');
 const proposals=plannerProposals(plannerItems,centralEntries);
 results.replaceChildren();
 for(const item of proposals){
  const card=document.createElement('article');
  element('h3',item.title,card);
  if(item.applied){
   element('p','Al verwerkt volgens het centrale register · '+item.applied.targetRecord,card);
  }else{
   element('p',item.matches.length?'Bekende bron · vergelijk deze versie met de bestaande registratie.':'Voorstel voor bronbeoordeling',card);
  }
  if(item.partialApplied?.length)element('p','Receptonderdeel opgeslagen; overige broninformatie blijft een voorstel.',card);
  for(const origin of item.origins){
   if(origin.sourceUrl){
    const link=element('a','Oorspronkelijke bron openen',card);
    link.href=origin.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';
   }
   if(origin.sourceId)element('p',origin.sourceId,card);
  }
  for(const [label,value] of [['Samenvatting',item.content.summary],['Besluiten',item.content.decisions],['Vervolg',item.content.next],['Oorspronkelijke tekst',item.content.body]]){
   if(value){
    const details=document.createElement('details');
    element('summary',label,details);
    element('pre',value,details);
    card.append(details);
   }
  }
  if(item.attachment)element('p','Bijlage in het originele overdrachtsbestand · '+item.attachment.name,card);
  if(!item.applied){
   const edit=element('button','Bestaand recept aanvullen',card);
   edit.onclick=()=>recipeCorrectionDialog({sourceKey:plannerSourceKey(item),sourceVersionHash:item.digest,messageId:item.origins[0]?.sourceId||item.origins[0]?.id,matchedRecipeIds:item.matches.map(m=>m.targetRecord).filter(x=>/^MDB-\d{4,}$/.test(x)),recipeNumbers:(Object.values(item.content).join(' ').match(/\bMDB-\d{4,}\b/g)||[]),originalLinks:item.origins.map(o=>o.sourceUrl).filter(Boolean)},{api:recipeAPI,onSaved:receipt=>{rememberPlannerReceipt(item,receipt);centralEntries.push({sourceKey:receipt.sourceKey,contentHash:item.digest,primaryApp:'MBD Recepten',status:'applied',targetRecord:receipt.mdb,evidence:'Opslag en register teruggelezen: '+receipt.actionId});renderPlannerProposals()}});
  }
  results.append(card);
 }
 if(plannerItems.length)$('#planner-status').textContent=proposals.length+' unieke bronvoorstellen geopend; '+(plannerItems.length-proposals.length)+' dubbelen gebundeld. Openen alleen bewaart niets; bevestigde aanvullingen staan bij de bron.';
}

$('#planner-file').onchange=async event=>{
 const input=event.currentTarget,file=input.files[0];
 if(!file)return;
 input.disabled=true;
 try{
  if(file.size>maxBytes)throw Error('Dit bestand is groter dan 80 MB.');
  plannerItems=readPlannerPackage(JSON.parse(await file.text()));
  renderPlannerProposals();
  if(!plannerItems.length)$('#planner-status').textContent='Het bestand bevat geen bronvoorstellen.';
 }catch(error){
  plannerItems=[];renderPlannerProposals();$('#planner-status').textContent=error.message;
 }finally{input.value='';input.disabled=false;}
};
