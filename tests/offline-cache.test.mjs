import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../service-worker.js',import.meta.url),'utf8');
function setup(missing=false){
 const handlers={},written=[],deleted=[];let activated=false;
 const sandbox={URL,Response,self:{location:{origin:'https://test.local'},clients:{claim:async()=>{}},skipWaiting:async()=>{activated=true},addEventListener:(name,fn)=>handlers[name]=fn},caches:{open:async()=>({put:async(key)=>written.push(String(key))}),keys:async()=>['madebydian-recipes-v0.14.36',source.match(/const CACHE="([^"]+)"/)[1],'mbd-compact-photos-v1','other-app-cache'],delete:async key=>deleted.push(key)},fetch:async raw=>{const u=new URL(raw,'https://test.local');try{if(missing&&u.pathname==='/save-sync-original-v10.js')throw Error('missing');return new Response(await readFile(new URL('..'+u.pathname,import.meta.url)))}catch{return new Response('',{status:404})}}};
 vm.createContext(sandbox);vm.runInContext(source,sandbox);return {sandbox,handlers,written,deleted,activated:()=>activated};
}
test('offline installation includes HTML, loader dependencies and module imports without API data',async()=>{const x=setup();await vm.runInContext('prepareOffline()',x.sandbox);assert.ok(x.activated());assert.ok(x.written.some(p=>p.includes('save-sync-original-v10.js')));assert.ok(x.written.some(p=>p.includes('recipe-intake-ui.js')));assert.ok(x.written.every(p=>!p.includes('/api/')))});
test('missing essential script rejects installation instead of claiming offline readiness',async()=>{const x=setup(true);await assert.rejects(vm.runInContext('prepareOffline()',x.sandbox));assert.equal(x.activated(),false)});
test('activation only deletes obsolete recipe caches; private/API/other pages are not intercepted',async()=>{const x=setup();let finished;x.handlers.activate({waitUntil:p=>finished=p});await finished;assert.deepEqual(x.deleted,['madebydian-recipes-v0.14.36']);for(const path of ['/api/app?kitchen=1','/account.html','/cookbook-print.html','/r/MDB-9998','/delen/example','/other-page.html']){let intercepted=false;x.handlers.fetch({request:{method:'GET',url:'https://test.local'+path,mode:'navigate'},respondWith:()=>intercepted=true});assert.equal(intercepted,false,path)}});
