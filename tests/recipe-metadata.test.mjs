import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../recipe-metadata-core.js';
import '../recipe-time-core.js';
const M=globalThis.MBDMetadata;
test('link import with Overig gets recognized dish collection without losing custom collections',()=>{const r=M.normalize({title:'Sushi cups',collections:['Overig','Feestdagen']});assert.equal(r.dishType,'Sushi & Poké Bowl');assert.deepEqual(r.collections,['Feestdagen','Aziatisch','Sushi & Poké Bowl']);assert(!r.collections.includes('Overig'));});
test('meal moment does not become cookbook dish type and side groups stay separate',()=>{const r=M.normalize({title:'Geroosterde aardappelen',dishType:'Bijgerecht'});assert.equal(r.dishType,'');assert.equal(r.mealMoment,'Bijgerecht');assert.equal(r.sideGroup,'Rijst, aardappelen & pasta');assert(r.collections.includes('Bijgerecht'));assert(r.collections.includes(r.sideGroup));assert.equal(M.normalize({title:'Kip met rijst',mealMoment:'Diner'}).sideGroup,'');});
test('known active time wins, total is explicit fallback, unknown stays unknown',()=>{assert.equal(MBDTimeCore.bucket({timings:{activeMinutes:10,totalMinutes:60}}),'Minder dan 15 minuten');assert.equal(MBDTimeCore.bucket({timings:{activeMinutes:null,totalMinutes:35}}),'15–35 minuten');assert.equal(MBDTimeCore.bucket({timings:{totalMinutes:36}}),'Meer dan 35 minuten');assert.equal(MBDTimeCore.bucket(M.normalize({title:'Soep'})),'');assert.equal(M.timeText({timings:{totalMinutes:30}}),'30 min totaal');});
