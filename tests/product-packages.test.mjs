import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../kitchen-core.js';
const K=globalThis.MBDKitchen;
test('package presentation groups exact products only, smallest first, without mutating records',()=>{
const products=[{id:'large',name:'AH Tomaat',brand:'AH',package:'1 kg',category:'Groente'}, {id:'small',name:'AH Tomaat',brand:'AH',package:'250 g',category:'Groente'}, {id:'unknown',name:'AH Tomaat',brand:'AH',package:'',category:'Groente'}, {id:'organic',name:'AH Biologische tomaat',brand:'AH',package:'250 g',category:'Groente'}, {id:'brand',name:'Ander Tomaat',brand:'Ander',package:'250 g',category:'Groente'}, {id:'variant',name:'AH Tomaat',brand:'AH',package:'250 g',variant:'geel',category:'Groente'}];
const before=structuredClone(products),groups=K.productGroups(products);
assert.deepEqual(groups[0].variants.map(p=>p.id),['small','large','unknown']);assert.equal(groups.length,4);assert.deepEqual(products,before);
});
