import {test} from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import '../kitchen-core.js';import '../gourmet-core.js';const K=globalThis.MBDKitchen,G=globalThis.MBDGourmet;
const action=(mdb,field,value,id=randomUUID())=>({id,type:'recipe_classification',payload:{mdb,field,value},at:'2026-12-01T12:00:00Z'});
test('private classification patches fields and recipes independently, replay is idempotent',()=>{
 const original=K.empty(),first=action('MDB-0686','cuisine','Mexicaans');let state=K.apply(original,first);
 state=K.apply(state,action('MDB-0686','season','Zomer'));state=K.apply(state,action('MDB-0812','cuisine','Aziatisch'));
 assert.equal(state.settings.recipeClassifications['MDB-0686'].cuisine,'Mexicaans');assert.equal(state.settings.recipeClassifications['MDB-0686'].season,'Zomer');
 assert.equal(state.settings.recipeClassifications['MDB-0812'].cuisine,'Aziatisch');assert.deepEqual(K.apply(state,first),state);assert.equal(original.settings.recipeClassifications,undefined);
});
test('existing recipe cuisine is a default; personal override and clearing preserve the original',()=>{
 const recipe={mdb:'MDB-0686',cuisine:'Italiaans'};assert.equal(G.classification(recipe).cuisine,'Italiaans');
 const state=K.apply(K.empty(),action(recipe.mdb,'cuisine','Mexicaans'));
 assert.equal(G.classification(recipe,state.settings).cuisine,'Mexicaans');assert.equal(recipe.cuisine,'Italiaans');
 const cleared=K.apply(state,action(recipe.mdb,'cuisine',''));assert.equal(G.classification(recipe,cleared.settings).cuisine,'');
 assert.equal(G.menuMatches(recipe,'zomergourmet',{season:'Zomer'}),true);
});
test('classification validates IDs and fields without touching products, meals or ratings',()=>{
 const initial=K.empty();for(const a of [action('__proto__','season','Zomer'),action('MDB-0001','stars','5'),action('MDB-0001','season','x'.repeat(81))])assert.throws(()=>K.apply(initial,a));
 const state=K.apply(initial,action('MDB-0001','season','Zomer'));
 for(const field of ['products','inventory','shopping','weeks','reservations'])assert.deepEqual(state[field],initial[field]);
});
