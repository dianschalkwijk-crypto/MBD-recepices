import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readPlannerPackage,plannerProposals} from '../planner-source-intake.js';
const digest='b'.repeat(64);
const items=readPlannerPackage({format:'mbd-routing-v1',destination:'MBD Recepten',items:[{record:{id:'fixture',app:'MBD Recepten',status:'Door te sturen',title:'Nieuwe bronversie',source:'ChatGPT-data-export',sourceId:'source-1',hash:digest},content:{body:'Nieuwe aanvulling'}}]});
const receipt={sourceKey:'chatgpt:source-1::recipe:MDB-0001::fields:ingredients',primaryApp:'MBD Recepten',status:'applied',contentHash:digest,targetRecord:'MDB-0001'};
test('only same-version recipe receipts count as saved parts; historical matches remain visible',()=>{
 const records=[receipt,{...receipt,contentHash:'a'.repeat(64)},{...receipt,primaryApp:'MBD Kids'},{...receipt,status:'proposal'}];
 const [proposal]=plannerProposals(items,records);
 assert.equal(proposal.matches.length,4);
 assert.deepEqual(proposal.partialApplied,[receipt]);
 assert.equal(proposal.applied,undefined);
});
test('older receipt alone cannot mark a changed source partially applied',()=>{
 const [proposal]=plannerProposals(items,[{...receipt,contentHash:'a'.repeat(64)}]);
 assert.equal(proposal.matches.length,1);
 assert.deepEqual(proposal.partialApplied,[]);
 assert.equal(proposal.applied,undefined);
});
