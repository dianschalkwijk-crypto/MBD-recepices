import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recipeRoutingReceipt} from '../recipe-routing-receipt.js';
const {applyRecipeReceipt}=await import(process.env.MBD_PLANNER_RECEIPT_MODULE||'../integrations/life-planner/recipe-receipts.js');
const apps=[{name:'MBD Recepten',url:'https://madebydian-recipes-dian.vercel.app'}];
const digest='a'.repeat(64);
const source={digest,origins:[{id:'record-1',source:'ChatGPT-data-export',sourceId:'conversation-1'}],content:{body:'Private source'}};
const saved={recipeSaved:true,registrySaved:true,registryPageId:'page-1',actionId:'action-1',mdb:'MDB-0001',fields:['ingredients'],sourceKey:'chatgpt:conversation-1::recipe:MDB-0001::fields:ingredients'};
const receipt=()=>recipeRoutingReceipt(source,saved);
const workspace=()=>({registry:[{id:'record-1',app:'MBD Recepten',sourceId:'conversation-1',hash:digest,status:'Door te sturen',refs:['existing']}],tasks:[{id:'inbox',status:'Nog te starten'}]});
test('sender-to-receiver roundtrip stores only a scoped reference and keeps source/tasks open',()=>{
 const state=workspace();assert.deepEqual(applyRecipeReceipt(state,receipt(),apps),{linked:1,duplicates:0,unmatched:0});
 assert.deepEqual(state.registry[0].recipeReceipts[0].fields,['ingredients']);
 assert.equal(state.registry[0].status,'Door te sturen');
 assert.deepEqual(state.tasks,workspace().tasks);assert.deepEqual(state.registry[0].refs,['existing']);
 assert.equal(JSON.stringify(state).includes('Private source'),false);
});
test('same receipt, including duplicates in one package, is idempotent',()=>{
 const state=workspace(),value=receipt();value.entries.push(structuredClone(value.entries[0]));
 assert.deepEqual(applyRecipeReceipt(state,value,apps),{linked:1,duplicates:1,unmatched:0});
 const before=structuredClone(state);
 assert.deepEqual(applyRecipeReceipt(state,value,apps),{linked:0,duplicates:2,unmatched:0});
 assert.deepEqual(state,before);
});
test('different hash, source ID, registry ID or app does not acknowledge the current record',()=>{
 for(const change of [{sourceHash:'b'.repeat(64)},{sourceId:'other'},{registryId:'other'}]){
  const state=workspace(),before=structuredClone(state),value=receipt();Object.assign(value.entries[0],change);
  assert.equal(applyRecipeReceipt(state,value,apps).unmatched,1);assert.deepEqual(state,before);
 }
 const state=workspace();state.registry[0].app='MBD Kids';const before=structuredClone(state);
 assert.equal(applyRecipeReceipt(state,receipt(),apps).unmatched,1);assert.deepEqual(state,before);
});
test('invalid last entry rejects the whole package without partial mutation',()=>{
 for(const change of [{reference:'https://evil.example/chat-export.html'},{reference:apps[0].url+'/chat-export.html?private=1'},{fields:['allergies']},{fields:[]},{registryId:''},{mdb:'MDB-new'}]){
  const state=workspace(),before=structuredClone(state),value=receipt();value.entries.push({...value.entries[0],...change});
  assert.throws(()=>applyRecipeReceipt(state,value,apps));assert.deepEqual(state,before);
 }
});
test('conflicting action cannot overwrite old proof or partially add a new action',()=>{
 const state=workspace();applyRecipeReceipt(state,receipt(),apps);const before=structuredClone(state),value=receipt();
 value.entries=[{...value.entries[0],actionId:'action-2'},{...value.entries[0],fields:['steps']}];
 assert.throws(()=>applyRecipeReceipt(state,value,apps),/ander ontvangstbewijs/);assert.deepEqual(state,before);
});
test('a later saved field is a second partial reference, never complete source processing',()=>{
 const state=workspace();applyRecipeReceipt(state,receipt(),apps);
 const value=recipeRoutingReceipt(source,{...saved,actionId:'action-2',fields:['steps'],sourceKey:'chatgpt:conversation-1::recipe:MDB-0001::fields:steps'});
 assert.equal(applyRecipeReceipt(state,value,apps).linked,1);
 assert.equal(state.registry[0].recipeReceipts.length,2);assert.equal(state.registry[0].status,'Door te sturen');
});
