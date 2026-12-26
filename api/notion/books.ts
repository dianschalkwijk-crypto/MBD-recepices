const NOTION_VERSION='2026-03-11';
const COOKBOOK_DS='7780dc25-2324-4c43-9457-944696411e18';
function token(){const t=process.env.NOTION_TOKEN?.trim();if(!t)throw new Error('NOTION_TOKEN ontbreekt');return t}
async function notion(path:string,init:any={}){
 const r=await fetch('https://api.notion.com/v1'+path,{...init,headers:{Authorization:'Bearer '+token(),'Notion-Version':NOTION_VERSION,'Content-Type':'application/json',...(init.headers||{})}});
 const d=await r.json().catch(()=>({}));if(!r.ok){const e:any=new Error(d?.message||('Notion HTTP '+r.status));e.status=r.status;e.code=d?.code;throw e}return d;
}
async function queryDS(id:string,body:any){return notion('/data_sources/'+id+'/query',{method:'POST',body:JSON.stringify(body||{})})}
function plain(p:any){const a=p?.title||p?.rich_text||[];return a.map((x:any)=>x?.plain_text||x?.text?.content||'').join('')}
function socialSource(value:string){
 try{
  const url=new URL(value);
  return url.protocol==='https:'&&!url.username&&!url.password&&
   /(^|\.)(instagram\.com|facebook\.com|tiktok\.com|pinterest\.com|pin\.it|youtube\.com|youtu\.be|fb\.watch)$/.test(url.hostname)?url.href:'';
 }catch{return '';}
}
function num(p:any){return typeof p?.number==='number'?p.number:null}
function sel(p:any){return p?.select?.name||''}
export async function includeCatalogRecipes(recipes:any[],bookId:string,print:boolean){
 const compact=bookId.replaceAll('-',''),id=compact.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5');
 const found=new Set(recipes.map(r=>r.mdb));
 for(let offset=0;;offset+=100){
  const q=new URLSearchParams({select:'mdb,recipe',or:`(recipe->>notionBookId.eq.${id},recipe->>notionBookId.eq.${compact})`,order:'mdb.asc',offset:String(offset),limit:'100'});
  const r=await fetch('https://ywsdubincfabjhvjqkot.supabase.co/rest/v1/mbd_catalog?'+q,{headers:{apikey:'sb_publishable_sIPgFRcpRiszmq8vuWLkAg_K-C0gzfF'}});
  if(!r.ok)throw Error('Catalogusdeel van het kookboek kon niet worden geladen (HTTP '+r.status+').');
  const rows=await r.json();if(!Array.isArray(rows))throw Error('Ongeldige catalogusinhoud');
  for(const row of rows){const x=row.recipe||{};if(found.has(row.mdb)||x.syncStatus==='duplicate-quarantined'||x.recordStatus==='archived-test'||x.isTest)continue;found.add(row.mdb);recipes.push({id:x.id||row.mdb,mdb:row.mdb,title:x.title||'',sourceURL:x.sourceURL||'',page:null,status:x.status||'',catalogOnly:true,...(print?{creator:x.sourceAuthor||x.author||'',nutrition:x.nutrition||'',ingredients:x.ingredients||'',steps:x.steps||'',portions:x.portions||'',time:x.time||'',intro:x.intro||'',photoURL:x.ownPhotoURL||x.photoURL||''}:{})});}
  if(rows.length<100)break;
 }
 return recipes;
}
export default async function handler(req:any,res:any){
 res.setHeader('Cache-Control','no-store, no-cache, must-revalidate');
 if(req.method!=='GET')return res.status(405).json({ok:false,error:'Method not allowed'});
 try{
  if(req.query?.bookId){
   const id=String(req.query.bookId);if(!/^[a-f0-9-]{32,36}$/i.test(id))return res.status(400).json({ok:false,error:'Ongeldig kookboek'});
   let recipes:any[]=[],cursor:any;
   do{const q=await queryDS('9573eb17-06e1-49a7-80a9-aa03755ee3d3',{page_size:100,filter:{property:'Kookboek',relation:{contains:id}},...(cursor?{start_cursor:cursor}:{})});recipes.push(...(q.results||[]).filter((p:any)=>!p.in_trash).map((p:any)=>({id:p.id,title:plain(p.properties?.Recept),mdb:plain(p.properties?.['MDB-ID']),sourceURL:p.properties?.['Oorspronkelijke bron']?.url||'',page:num(p.properties?.Pagina),...(req.query?.print==='1'?{creator:plain(p.properties?.Bronmaker)||plain(p.properties?.['Originele auteur'])||plain(p.properties?.Auteur),nutrition:plain(p.properties?.Voedingswaarden),ingredients:plain(p.properties?.Ingrediënten),steps:plain(p.properties?.Bereidingswijze),portions:plain(p.properties?.Porties),time:plain(p.properties?.Tijd),intro:plain(p.properties?.Intro),prep:plain(p.properties?.['Prep Slim']),storage:plain(p.properties?.Bewaren),updatedAt:p.last_edited_time,photoURL:p.properties?.Foto?.files?.length&&/^MDB-\d{4}$/.test(plain(p.properties?.['MDB-ID']))?'/api/notion/photo?mdb='+encodeURIComponent(plain(p.properties?.['MDB-ID'])):''}: {})})));cursor=q.has_more?q.next_cursor:undefined;if(q.has_more&&!cursor)throw Error('Boekinhoud onvolledig');}while(cursor);
   recipes=await includeCatalogRecipes(recipes,id,req.query?.print==='1');
   if(req.query?.print==='1'){
    // @ts-ignore Existing local QR dependency, no third-party image service.
    const QR=(await import('qrcode')).default;
    for(const r of recipes){r.appURL=/^MDB-\d{4}$/.test(r.mdb)?'https://madebydian-recipes-dian.vercel.app/r/'+r.mdb:'https://app.notion.com/p/'+r.id.replaceAll('-','');r.qrTarget=socialSource(r.sourceURL)||r.appURL;r.qrSVG=await QR.toString(r.qrTarget,{type:'svg',margin:4,errorCorrectionLevel:'M'});}
   }
   return res.status(200).json({ok:true,recipes});
  }
  let all:any[]=[],cursor:any;
  do{const body:any={page_size:100,sorts:[{property:'Boeknr.',direction:'ascending'}]};if(cursor)body.start_cursor=cursor;const q=await queryDS(COOKBOOK_DS,body);all=all.concat(q.results||[]);cursor=q.has_more?q.next_cursor:undefined;}while(cursor);
  const books=all.map((p:any)=>{const rel=p.properties?.Recepten;return{id:p.id,name:plain(p.properties?.Kookboek),number:num(p.properties?.['Boeknr.']),status:sel(p.properties?.Status),core:plain(p.properties?.Kern),notes:plain(p.properties?.Opmerking),storedCount:num(p.properties?.['Aantal recepten'])||0,relationVisible:Array.isArray(rel?.relation)?rel.relation.length:0,relationHasMore:!!rel?.has_more}});
  return res.status(200).json({ok:true,books});
 }catch(e:any){return res.status(e?.status&&e.status<500?e.status:500).json({ok:false,error:e?.message||String(e),code:e?.code||null})}
}
