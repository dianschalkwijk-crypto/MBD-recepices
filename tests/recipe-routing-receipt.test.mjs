import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recipeRoutingReceipt} from '../recipe-routing-receipt.js';
const item={digest:'a'.repeat(64),origins:[{id:'record-1',sourceId:'conversation-1',source:'ChatGPT-data-export'},{id:'record-2',sourceId:'conversation-2'}],content:{body:'Private source text'},attachment:{data:'private'}};
const saved={recipeSaved:true,registrySaved:true,registryPageId:'page-1',actionId:'action-1',mdb:'MDB-0001',fields:['ingredients'],sourceKey:'chatgpt:conversation-1::recipe:MDB-0001::fields:ingredients'};
test('partial receipt preserves all origins and only actually saved fields without source content',()=>{
 const result=recipeRoutingReceipt(item,saved);
 assert.equal(result.status,'partial');assert.equal(result.entries.length,2);
 assert.equal(result.entries[1].sourceId,'conversation-2');
 assert.deepEqual(result.entries[0].fields,['ingredients']);
 assert.equal(JSON.stringify(result).includes('Private'),false);
 assert.equal('body' in result.entries[0],false);
 assert.deepEqual(recipeRoutingReceipt(item,saved),result);
});
test('unconfirmed write, missing source and unsupported fields produce no receipt',()=>{
 for(const change of [{recipeSaved:false},{recipeSaved:"true"},{registrySaved:false},{registrySaved:"true"},{registryPageId:''},{fields:['allergies']},{fields:[]},{mdb:'MDB-new'},{sourceKey:'chatgpt:other::recipe:MDB-0001::fields:ingredients'}])assert.throws(()=>recipeRoutingReceipt(item,{...saved,...change}));
 assert.throws(()=>recipeRoutingReceipt({...item,digest:'unknown'},saved));
 assert.throws(()=>recipeRoutingReceipt({...item,origins:[{id:'record-1'}]},saved));
});
