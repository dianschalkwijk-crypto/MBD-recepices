import {test} from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import '../kitchen-core.js';import '../week-planning-core.js';import '../gourmet-core.js';import '../occasion-core.js';
const K=globalThis.MBDKitchen,O=globalThis.MBDOccasions,G=globalThis.MBDGourmet;
const catalog=[{mdb:'MDB-0001',title:'Tomaten',ingredients:['400 g tomaten','zout'],portions:'4 personen'}];
function plan(type='camping'){const p=O.create(type);p.date='2026-12-05';p.items=[{id:randomUUID(),mdb:'MDB-0001',date:p.date,course:1,batches:1,prep:'home',prepared:false,note:''}];return p}
const save=(p,expectedRevision=null,extra={})=>({id:randomUUID(),type:'occasion_save',payload:{plan:p,expectedRevision,...extra},at:'2026-12-01T12:00:00Z'});
test('named plans share existing private state; IDs and revisions prevent duplicates and stale replacement',()=>{
 const p=plan(),a=save(p);let state=K.apply(K.empty(),a);assert.equal(Object.keys(state.settings.occasionPlans).length,1);assert.deepEqual(K.apply(state,a),state);
 assert.throws(()=>K.apply(state,save({...p,name:'Stale'})),/intussen gewijzigd/);
 const second=plan('friends');state=K.apply(state,save(second));const edit={...state.settings.occasionPlans[p.id],name:'Vakantie'};
 state=K.apply(state,save(edit,a.id));assert.equal(state.settings.occasionPlans[second.id].name,'Samen aan tafel');assert.equal(state.settings.occasionPlans[p.id].name,'Vakantie');
});
test('linked groceries replace only their stable source, including moves between weeks',()=>{
 const p=plan(),a=save(p,null,{linkShopping:true,shoppingLines:O.buyLines(p,catalog)});let state=K.apply(K.empty(),a);
 assert.equal(K.shopping(state,'2026-11-30').find(x=>x.name==='tomaten').quantity,400);
 const edit=structuredClone(state.settings.occasionPlans[p.id]);edit.date='2026-12-12';edit.items[0].batches=2;
 state=K.apply(state,save(edit,a.id,{shoppingLines:O.buyLines(edit,catalog)}));
 assert.equal(K.shopping(state,'2026-11-30').length,0);assert.equal(K.shopping(state,'2026-12-07').find(x=>x.name==='tomaten').quantity,800);
 assert.throws(()=>K.apply(state,save(state.settings.occasionPlans[p.id],state.settings.occasionPlans[p.id].revision)),/Boodschappen opnieuw controleren/);
});
test('packing is a user choice; changed quantity invalidates a previous packed check',()=>{
 const p=plan(),row=O.shopping(p,catalog)[0];p.packing[row.key]={mode:'take',packed:true,quantity:row.quantity};
 assert.equal(O.packed(p,row),true);assert.equal(O.buyLines(p,catalog).some(x=>x.name==='tomaten'),false);
 p.items[0].batches=2;assert.equal(O.packed(p,O.shopping(p,catalog)[0]),false);
});
test('friends support 3 or 5 courses; invalid rows or missing ingredients cannot silently become groceries',()=>{
 const p=plan('friends');p.courses=5;p.items[0].course=5;assert.equal(K.occasionPlan(p).courses,5);
 assert.throws(()=>K.occasionPlan({...p,courses:3}));assert.throws(()=>O.shopping(p,[]),/niet beschikbaar/);
 assert.throws(()=>O.shopping(p,[{...catalog[0],ingredients:''}]),/ontbreken/);assert.equal(O.courses(3)[2],'Nagerecht');
});
test('multiple personal suggestion tags find queso for Mexican, cheese and dip without catalog edits',()=>{
 const recipe={mdb:'MDB-0177',title:'Eiwitrijke queso-dip',ingredients:['100 g cottage cheese']},before=structuredClone(recipe);
 for(const query of ['Mexicaans','Kaas','Dip','Mexicaans, kaas'])assert.equal(G.menuMatches(recipe,query,G.classification(recipe)),true);
 const suggestions=G.suggestions([{mdb:'MDB-0812',title:'Ander gerecht'},recipe],'Mexicaans',1);assert.equal(suggestions[0].mdb,'MDB-0177');assert.deepEqual(recipe,before);
 let state=K.apply(K.empty(),{id:randomUUID(),type:'recipe_classification',payload:{mdb:'MDB-0177',field:'tags',value:['Mexicaans','Kaas','Dip']},at:'2026-12-01'});
 assert.deepEqual(G.classification(recipe,state.settings).tags,['Mexicaans','Kaas','Dip']);
 assert.throws(()=>K.apply(state,{id:randomUUID(),type:'recipe_classification',payload:{mdb:'MDB-0177',field:'tags',value:Array(21).fill('X')},at:'now'}));
});

test('menu suggestions reuse an eligibility callback instead of ignoring exclusions',()=>{const recipes=[{mdb:'MDB-0177',title:'queso-dip'},{mdb:'MDB-0812',title:'Groente'}];assert.deepEqual(G.suggestions(recipes,'Mexicaans',2,{}, {},'Mama',r=>r.mdb!=='MDB-0177').map(r=>r.mdb),['MDB-0812']);});

test('camping keeps repeated dishes on their own dates while combining the groceries',()=>{
 const p=plan();p.items.push({...p.items[0],id:randomUUID(),date:'2026-12-06'});const checked=K.occasionPlan(p);assert.equal(checked.items.length,2);assert.notEqual(checked.items[0].date,checked.items[1].date);assert.equal(O.shopping(p,catalog).find(x=>x.name==='tomaten').quantity,800);
});

test('larger existing gourmet selections can receive a larger proposal without a hidden reduction',()=>{
 const recipes=Array.from({length:40},(_,i)=>({mdb:'MDB-'+String(i+1).padStart(4,'0'),title:'Gerecht '+i}));assert.equal(G.suggestions(recipes,'',35).length,35);
});
