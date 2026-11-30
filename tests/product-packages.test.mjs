import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../kitchen-core.js';
const K=globalThis.MBDKitchen;
test('package presentation groups exact products only, smallest first, without mutating records',()=>{
const products=[{id:'large',name:'AH Tomaat',brand:'AH',package:'1 kg',category:'Groente'}, {id:'small',name:'AH Tomaat',brand:'AH',package:'250 g',category:'Groente'}, {id:'unknown',name:'AH Tomaat',brand:'AH',package:'',category:'Groente'}, {id:'organic',name:'AH Biologische tomaat',brand:'AH',package:'250 g',category:'Groente'}, {id:'brand',name:'Ander Tomaat',brand:'Ander',package:'250 g',category:'Groente'}, {id:'variant',name:'AH Tomaat',brand:'AH',package:'250 g',variant:'geel',category:'Groente'}];
const before=structuredClone(products),groups=K.productGroups(products);
assert.deepEqual(groups[0].variants.map(p=>p.id),['small','large','unknown']);assert.equal(groups.length,4);assert.deepEqual(products,before);
});
test('cheese search finds cheese names without literal kaas, but not all dairy',()=>{for(const name of ['AH Goudse extra belegen 48+','Galbani Mozzarella','Boursin Knoflook & fijne kruiden'])assert(K.productMatches({name,category:'Zuivel'},'Kaas'));assert(!K.productMatches({name:'AH Cottage cheese',category:'Zuivel'},'melk'));assert(!K.productMatches({name:'Vanillekwark',category:'Zuivel'},'Kaas'));assert(K.productMatches({name:'AH Goudse extra belegen',package:'2-pack'},'kaas 2-pack'));});
