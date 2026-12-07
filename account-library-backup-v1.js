(()=>{
if(window.__mbdAccountBackupV1)return;window.__mbdAccountBackupV1=true;
const LIB='madebydian-recipes-filled-copy-v0.5',PREFS=['mbd_allergy_prefs_v1','mbd_dislikes_v1','mbd_recipe_ratings_history_v1','mbd_person_ratings_v1'];
const AUTO='mbd_account_backup_daily_v1';
const $=s=>document.querySelector(s);let client=null,busy=false,retryAfter=0;
const config=()=>{try{return JSON.parse(localStorage.getItem(AUTO)||'null')}catch{return null}};
function saveConfig(value){localStorage.setItem(AUTO,JSON.stringify(value));autoStatus()}
function autoStatus(note=''){const c=config(),box=$('#mbdDailyBackup'),e=$('#mbdDailyBackupStatus');if(box)box.checked=!!c?.enabled;if(e)e.textContent=note||(c?.enabled?'Automatisch aan op dit apparaat. '+(c.lastSuccess?'Laatst opgeslagen: '+new Date(c.lastSuccess).toLocaleString('nl-NL')+'.':'Eerste dagelijkse kopie volgt.'):'Automatisch bijwerken staat uit op dit apparaat.')}
function due(c){const night=new Date();night.setHours(3,0,0,0);if(night>Date.now())night.setDate(night.getDate()-1);return !c.lastSuccess||Date.parse(c.lastSuccess)<night.getTime()}
async function remoteCopy(user){const {data,error}=await client.from('recipe_library_backups').select('backup,recipe_count,updated_at').eq('owner_id',user.id).maybeSingle();if(error)throw error;return data}
async function enableDaily(){
 const user=await auth();if(!user)return autoStatus();
 const remote=await remoteCopy(user),backup=makeBackup();
 if(!remote?.updated_at||remote.backup?.storage?.[LIB]!==backup.storage[LIB])return autoStatus('Bewaar eerst je huidige accountkopie met de knop hierboven en zet daarna automatisch bijwerken aan.');
 const recipes=JSON.parse(backup.storage[LIB]||'{}').recipes;if(!Array.isArray(recipes)||!recipes.length)throw Error('Geen geldige lokale recepten om automatisch te bewaren.');
 saveConfig({enabled:true,owner:user.id,revision:remote.updated_at,lastSuccess:new Date().toISOString()});
}
async function daily(){
 const c=config();if(busy||!c?.enabled||!due(c)||Date.now()<retryAfter||document.hidden||!navigator.onLine)return;
 busy=true;retryAfter=Date.now()+300000;
 try{
  const user=await auth();if(!user)return autoStatus('Automatische kopie wacht op aanmelding.');
  if(user.id!==c.owner)return autoStatus('Automatische kopie hoort bij een ander account; er is niets overschreven.');
  const remote=await remoteCopy(user);
  if(!config()?.enabled||config()?.owner!==user.id)return;
  if(!remote||remote.updated_at!==c.revision){saveConfig({...c,enabled:false});return autoStatus('Automatisch gepauzeerd: de accountkopie is elders gewijzigd. Controleer die eerst.');}
  const backup=makeBackup(),recipes=JSON.parse(backup.storage[LIB]||'{}').recipes;
  const original=JSON.parse(remote.backup?.storage?.[LIB]||'{}').recipes;
  if(!Array.isArray(recipes)||!recipes.length||!Array.isArray(original))throw Error('Bibliotheek niet geldig; bestaande accountkopie behouden.');
  const present=new Map(recipes.map(r=>[String(r.id),String(r.mdb||'').toUpperCase()]));
  if(original.some(r=>!present.has(String(r.id))||present.get(String(r.id))!==String(r.mdb||'').toUpperCase())){saveConfig({...c,enabled:false});return autoStatus('Automatisch gepauzeerd: lokale recepten ontbreken of nummers wijken af. Accountkopie behouden.');}
  const updated=new Date(Math.max(Date.now(),Date.parse(c.revision)+1)).toISOString();
  const {data,error}=await client.from('recipe_library_backups').update({backup,recipe_count:recipes.length,updated_at:updated}).eq('owner_id',user.id).eq('updated_at',c.revision).select('updated_at').maybeSingle();
  if(error)throw error;
  if(!data){saveConfig({...c,enabled:false});return autoStatus('Automatisch gepauzeerd: accountkopie intussen gewijzigd. Niets overschreven.');}
  if(config()?.enabled&&config()?.owner===user.id)saveConfig({...c,revision:data.updated_at,lastSuccess:new Date().toISOString()});
 }catch(e){autoStatus('Automatische kopie niet gelukt; bestaande kopie behouden. Nieuwe poging bij verbinding of later openen. '+e.message)}finally{busy=false}
}

function msg(t){const e=$('#mbdCloudStatus');if(e)e.textContent=t}
async function auth(){
 if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
 if(!client)client=window.supabase.createClient('https://ywsdubincfabjhvjqkot.supabase.co','sb_publishable_sIPgFRcpRiszmq8vuWLkAg_K-C0gzfF');
 const {data:{user},error}=await client.auth.getUser();if(error||!user){msg('Log eerst in via Account in dezelfde browser.');return null}return user
}
function makeBackup(){
 const storage={};for(const k of [LIB,...PREFS,...Object.keys(localStorage).filter(k=>k.startsWith('mbd_kitchen_'))]){const v=localStorage.getItem(k);if(v!==null)storage[k]=v}
 return {schema:'mbd-account-backup-v1',createdAt:new Date().toISOString(),storage}
}
function uniqueAdditions(existing,incoming){
 const ids=new Set(existing.map(r=>String(r.id))),codes=new Set(existing.map(r=>String(r.mdb||'').toUpperCase()).filter(Boolean));
 return incoming.filter(r=>{if(!r||!r.id)return false;const id=String(r.id),code=String(r.mdb||'').toUpperCase();if(ids.has(id)||(code&&codes.has(code)))return false;ids.add(id);if(code)codes.add(code);return true});
}
async function upload(){
 const user=await auth();if(!user)return;
 const backup=makeBackup(),count=(JSON.parse(backup.storage[LIB]||'{}').recipes||[]).length;
 if(!count){msg('Geen lokale recepten gevonden. Er is niets naar je account verstuurd.');return}
 if(!confirm('Sla een privékopie van '+count+' recepten en je lokale voorkeuren/beoordelingen op in je account? Een bestaande accountkopie wordt hiermee vervangen.'))return;
 msg('Privéaccountkopie opslaan…');
 const {error}=await client.from('recipe_library_backups').upsert({owner_id:user.id,backup,recipe_count:count,updated_at:new Date().toISOString()},{onConflict:'owner_id'});
 msg(error?'Opslaan mislukt: '+error.message:count+' recepten veilig als accountkopie opgeslagen. Je lokale bibliotheek blijft ongewijzigd.');
 if(!error&&config()?.enabled&&config()?.owner===user.id){const saved=await remoteCopy(user);if(saved?.backup?.storage?.[LIB]===backup.storage[LIB])saveConfig({...config(),revision:saved.updated_at,lastSuccess:new Date().toISOString()});}
}
async function inspect(){
 const user=await auth();if(!user)return;
 const {data,error}=await client.from('recipe_library_backups').select('backup,recipe_count,updated_at').eq('owner_id',user.id).maybeSingle();
 if(error){msg('Accountkopie niet bereikbaar: '+error.message);return}
 if(!data){msg('Er is nog geen privéaccountkopie.');return}
 const remote=data.backup?.storage;const from=JSON.parse(remote?.[LIB]||'{}'),rr=Array.isArray(from.recipes)?from.recipes:[];
 const local=JSON.parse(localStorage.getItem(LIB)||'{}'),lr=Array.isArray(local.recipes)?local.recipes:[];
 const IDs=new Set(lr.map(r=>String(r.id))),MDBs=new Set(lr.map(r=>String(r.mdb||'').toUpperCase()).filter(Boolean));
 const additions=uniqueAdditions(lr,rr);
 const conflicts=rr.filter(r=>!IDs.has(String(r.id))&&r.mdb&&MDBs.has(String(r.mdb).toUpperCase()));
 msg('Accountkopie van '+new Date(data.updated_at).toLocaleDateString('nl-NL')+': '+rr.length+' recepten. Op dit apparaat '+lr.length+'. '+additions.length+' toe te voegen zonder nummerconflict; '+conflicts.length+' nummerconflicten blijven ter beoordeling.');
 const b=$('#mbdCloudMerge');if(!b)return;b.hidden=!additions.length;
 b.onclick=()=>{
 if(!confirm('Voeg '+additions.length+' ontbrekende accountrecepten toe aan dit apparaat? Bestaande recepten en voorkeuren blijven behouden.'))return;
 const now=JSON.parse(localStorage.getItem(LIB)||'{}');if(!Array.isArray(now.recipes)){msg('De lokale bibliotheek is niet geldig. Er is niets gewijzigd.');return}
 const safe=uniqueAdditions(now.recipes,additions);
 now.recipes.push(...safe);localStorage.setItem(LIB,JSON.stringify(now));
 if(typeof state!=='undefined'){state=now;renderAll()}
 msg(safe.length+' accountrecepten toegevoegd. Bestaande recepten, beoordelingen en voorkeuren zijn behouden. Herlaad de app indien nodig.');b.hidden=true;
 };
}
function install(){
 const parent=$('[data-screen="settings"]');if(!parent||$('#mbdCloudBackup'))return;
 const div=document.createElement('div');div.className='card';div.id='mbdCloudBackup';
 div.innerHTML='<div class="eyebrow">Fase 1 · Privéaccount</div><h2>Recepten veilig bewaren</h2><p class="muted">Bewaar een privéaccountkopie, werk die dagelijks automatisch bij of haal ontbrekende recepten terug op een ander apparaat.</p><button class="secondary upload">Bewaar accountkopie</button><button class="secondary inspect">Controleer accountkopie</button><button class="secondary" id="mbdCloudMerge" hidden>Voeg ontbrekende recepten toe</button><p id="mbdCloudStatus" class="muted"></p><label><input type="checkbox" id="mbdDailyBackup"> Dagelijks automatisch bijwerken</label><p class="muted">Rond 03.00 uur als de app open is; anders zodra je de app weer opent en bent aangemeld. Een gesloten iPhone-app kan geen nieuwe telefoongegevens uploaden. Zet dit aan op je hoofdapparaat.</p><p id="mbdDailyBackupStatus" class="muted" aria-live="polite"></p><p class="muted">Je moet zijn ingelogd. Bestaande beoordelingsgegevens worden in de accountkopie bewaard; terughalen van beoordelingen gebeurt niet automatisch.</p>';parent.prepend(div);div.querySelector('.upload').onclick=()=>upload().catch(e=>msg('Opslaan mislukt: '+e.message));div.querySelector('.inspect').onclick=()=>inspect().catch(e=>msg('Controle mislukt: '+e.message));
}
install();autoStatus();
$('#mbdDailyBackup')?.addEventListener('change',async e=>{const box=e.target;if(!box.checked){saveConfig({...config(),enabled:false});return}box.disabled=true;try{await enableDaily()}catch(err){autoStatus('Automatisch aanzetten mislukt: '+err.message)}finally{box.disabled=false}});
setInterval(daily,60000);window.addEventListener('online',()=>{retryAfter=0;daily()});document.addEventListener('visibilitychange',()=>{if(!document.hidden){retryAfter=0;daily()}});daily();
})();