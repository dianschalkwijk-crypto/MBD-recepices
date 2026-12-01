/** Adapter for Life & Planner's existing workspace.registry, not a second registry.
 * Imported JSON is a partial reference, not authenticated proof of complete processing.
 */
const destination='MBD Recepten';
const allowedFields=['ingredients','steps','time','portions','storage'];
const validId=value=>typeof value==='string'&&value.trim().length>0&&value.length<=500;
export function applyRecipeReceipt(workspace,receipt,apps){
 if(!Array.isArray(workspace?.registry)||receipt?.format!=='mbd-routing-receipt-v1'||receipt.destination!==destination||receipt.status!=='partial'||!Array.isArray(receipt.entries)||!receipt.entries.length||receipt.entries.length>200)throw Error('Geen ondersteund gedeeltelijk receptenbewijs.');
 const app=apps.find(value=>value.name===destination);
 if(!app)throw Error('De bestaande receptenbestemming ontbreekt.');
 const origin=new URL(app.url).origin;
 const entries=receipt.entries.map(entry=>{
  if(!validId(entry?.registryId)||!validId(entry.sourceId)||!validId(entry.actionId)||!validId(entry.registryPageId)||!/^[a-f0-9]{64}$/i.test(entry.sourceHash||'')||!/^MDB-\d{4,}$/.test(entry.mdb||'')||entry.status!=='recipe-fields-saved'||!Array.isArray(entry.fields)||!entry.fields.length||entry.fields.length>5||entry.fields.some(field=>!allowedFields.includes(field))||new Set(entry.fields).size!==entry.fields.length)throw Error('Onvolledig of ongeldig receptenbewijs.');
  let url;try{url=new URL(entry.reference)}catch{throw Error('Ongeldige receptverwijzing.')}
  if(url.origin!==origin||url.protocol!=='https:'||url.username||url.password||url.pathname!=='/chat-export.html'||url.search||url.hash)throw Error('De verwijzing hoort niet bij de bestaande receptenontvanger.');
  return {registryId:entry.registryId,sourceId:entry.sourceId,sourceHash:entry.sourceHash.toLowerCase(),mdb:entry.mdb,fields:[...entry.fields].sort(),actionId:entry.actionId,registryPageId:entry.registryPageId,reference:origin+'/chat-export.html'};
 });
 // Preflight on copies: one bad entry or conflicting action leaves the workspace intact.
 const pending=new Map(),counts={linked:0,duplicates:0,unmatched:0};
 for(const entry of entries){
  const record=workspace.registry.find(value=>value.app===destination&&value.id===entry.registryId&&value.sourceId===entry.sourceId&&String(value.hash).toLowerCase()===entry.sourceHash);
  if(!record){counts.unmatched++;continue}
  if(!pending.has(record))pending.set(record,[...(record.recipeReceipts||[])]);
  const receipts=pending.get(record),existing=receipts.find(value=>value.actionId===entry.actionId);
  if(existing){
   if(existing.mdb!==entry.mdb||existing.registryPageId!==entry.registryPageId||existing.sourceHash!==entry.sourceHash||JSON.stringify([...existing.fields].sort())!==JSON.stringify(entry.fields))throw Error('Deze actie heeft al een ander ontvangstbewijs.');
   counts.duplicates++;continue;
  }
  receipts.push(entry);counts.linked++;
 }
 for(const [record,receipts] of pending){
  record.recipeReceipts=receipts;
  record.receiptStatus='Gedeeltelijk receptenbewijs gekoppeld; overige broninformatie blijft open';
 }
 return counts;
}
