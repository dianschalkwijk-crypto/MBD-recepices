import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const LIB='madebydian-recipes-filled-copy-v0.5',AUTO='mbd_account_backup_daily_v1';
const source=readFileSync(new URL('../account-library-backup-v1.js',import.meta.url),'utf8').split('install();autoStatus();')[0]+'globalThis.exposed={daily,enableDaily};})();';
function setup({enabled=true,remoteChange=false,race=false,missing=false,owner='one',fail=false,offline=false,now=null}={}){
 const raw=JSON.stringify({recipes:[{id:'one',mdb:'MDB-9991',favourite:true}]});
 const memory=new Map([[LIB,missing?JSON.stringify({recipes:[]}):raw],[AUTO,JSON.stringify({enabled,owner:'one',revision:'2026-01-01T00:00:00Z',lastSuccess:'2026-01-01T00:00:00Z'})],['mbd_person_ratings_v1','{"MDB-9991":{"Mama":{"stars":5}}}']]);
 let writes=[],reads=0;const dom=new Map();const get=s=>{if(!dom.has(s))dom.set(s,{});return dom.get(s)};
 const api={auth:{getUser:async()=>({data:{user:{id:owner}}})},from:()=>{
  let write=null,filters=[];
  const q={select:()=>q,eq:(k,v)=>{filters.push([k,v]);return q},update:value=>{write=value;return q},maybeSingle:async()=>{if(write){writes.push({write,filters});return fail?{error:Error('offline')}:{data:race?null:{updated_at:write.updated_at}}}reads++;return {data:{backup:{storage:{[LIB]:raw}},updated_at:remoteChange?'2026-01-02T00:00:00Z':'2026-01-01T00:00:00Z'}}}};return q;
 }};
 class ClockDate extends Date{constructor(...args){super(...(args.length?args:[now]))}static now(){return new Date(now).getTime()}}
 const sandbox={Date:now?ClockDate:Date,window:{supabase:{createClient:()=>api}},document:{hidden:false,querySelector:get},navigator:{onLine:!offline},localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},console};vm.createContext(sandbox);vm.runInContext(source,sandbox);
 return {run:()=>sandbox.exposed.daily(),enable:()=>sandbox.exposed.enableDaily(),writes,memory,dom,reads:()=>reads};
}
test('daily catch-up uses owner/revision CAS, includes ratings and does not repeat the same day',async()=>{const x=setup();await x.run();assert.equal(x.writes.length,1);const sent=x.writes[0];assert.equal(sent.write.recipe_count,1);assert.ok(sent.write.backup.storage.mbd_person_ratings_v1);assert.deepEqual(JSON.parse(JSON.stringify(sent.filters)),[['owner_id','one'],['updated_at','2026-01-01T00:00:00Z']]);assert.equal(JSON.parse(x.memory.get(LIB)).recipes[0].favourite,true);await x.run();assert.equal(x.writes.length,1)});
test('newer account copy pauses without overwriting',async()=>{const x=setup({remoteChange:true});await x.run();assert.equal(x.writes.length,0);assert.equal(JSON.parse(x.memory.get(AUTO)).enabled,false)});
test('concurrent change is not reported as saved',async()=>{const x=setup({race:true});await x.run();assert.equal(JSON.parse(x.memory.get(AUTO)).enabled,false);assert.equal(JSON.parse(x.memory.get(AUTO)).lastSuccess,'2026-01-01T00:00:00Z')});
test('missing local recipes preserve remote copy',async()=>{const x=setup({missing:true});await x.run();assert.equal(x.writes.length,0);assert.equal(JSON.parse(x.memory.get(AUTO)).enabled,true);assert.match(x.dom.get('#mbdDailyBackupStatus').textContent,/bestaande kopie behouden/)});
test('different account cannot upload another account device backup',async()=>{const x=setup({owner:'two'});await x.run();assert.equal(x.reads(),0);assert.equal(x.writes.length,0)});
test('offline or disabled does not write',async()=>{for(const opts of [{offline:true},{enabled:false}]){const x=setup(opts);await x.run();assert.equal(x.writes.length,0);assert.equal(x.reads(),0)}});
test('failed write retains due timestamp and retries later',async()=>{const x=setup({fail:true});await x.run();assert.equal(JSON.parse(x.memory.get(AUTO)).lastSuccess,'2026-01-01T00:00:00Z');assert.match(x.dom.get('#mbdDailyBackupStatus').textContent,/niet gelukt/)});
test('enabling requires matching existing device copy',async()=>{const x=setup({enabled:false});await x.enable();assert.equal(JSON.parse(x.memory.get(AUTO)).enabled,true);assert.equal(x.writes.length,0);const other=setup({enabled:false,missing:true});await other.enable();assert.equal(JSON.parse(other.memory.get(AUTO)).enabled,false)});

test('03:00 local boundary schedules the next night instead of repeating before it',async()=>{for(const [hour,expected] of [['02',0],['04',1]]){const x=setup({now:'2026-12-07T'+hour+':00:00'});const c=JSON.parse(x.memory.get(AUTO));c.lastSuccess='2026-12-06T04:00:00';x.memory.set(AUTO,JSON.stringify(c));await x.run();assert.equal(x.writes.length,expected)}});
