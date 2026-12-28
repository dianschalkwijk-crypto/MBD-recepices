import test from 'node:test';
import assert from 'node:assert/strict';
import '../kitchen-core.js';
test('fixed shopping template copies once and never alters prior weeks',()=>{
 const K=globalThis.MBDKitchen,p='11111111-1111-4111-8111-111111111111',p2='22222222-2222-4222-8222-222222222222',w='2027-01-04',w2='2027-01-11';
 let s=K.empty(),n=0;const act=(type,payload)=>s=K.apply(s,{id:'f0000000-0000-4000-8000-'+String(++n).padStart(12,'0'),type,payload,at:'2026-12-28T10:00:00Z'});const q=(wk,id)=>K.shopping(s,wk).find(x=>x.productId===id)?.quantity||0;
 act('product_save',{id:p,name:'Testbrood',package:'1 brood'});act('product_save',{id:p2,name:'Testyoghurt',package:'1 kg'});act('fixed_shopping_amount',{productId:p,quantity:2});act('fixed_shopping_amount',{productId:p2,quantity:1});assert.equal(q(w,p),0);
 act('shopping_amount',{week:w,productId:p2,quantity:3});act('fixed_shopping_apply',{week:w});assert.equal(q(w,p),2);assert.equal(q(w,p2),3);act('fixed_shopping_apply',{week:w});assert.equal(q(w,p),2);
 act('fixed_shopping_amount',{productId:p,delta:1});assert.equal(q(w,p),2);act('fixed_shopping_apply',{week:w2});assert.equal(q(w2,p),3);act('shopping_amount',{week:w2,productId:p,delta:1});assert.equal(q(w2,p),4);assert.equal(s.settings.fixedShopping[p],3);
 act('shopping_source',{week:w2,sourceKey:'extra',label:'Extra',lines:['500 g Testyoghurt']});act('shopping_match',{week:w2,key:K.requirements(s,w2).find(x=>x.name==='Testyoghurt').key,productId:p2});assert.equal(q(w2,p2),2);
 act('purchase_confirm',{week:w2,orderId:'33333333-3333-4333-8333-333333333333',confirmed:true,purchaseMode:'purchase'});assert.equal(q(w2,p),0);assert.equal(s.settings.fixedShopping[p],3);act('fixed_shopping_apply',{week:w2});assert.equal(q(w2,p),0);assert.ok(K.validate(s));
});