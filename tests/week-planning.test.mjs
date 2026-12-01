import {test} from 'node:test';import assert from 'node:assert/strict';import '../week-planning-core.js';
const c=globalThis.MBDWeekCore;
test('pieces and ambiguous yields are never treated as people',()=>{for(const v of ['24 cups','24 stuks','2–4 personen','1 cup','circa 4 personen',''])assert.equal(c.basePeople(v),null);assert.equal(c.basePeople('4 personen'),4);assert.equal(c.basePeople('2'),2)});
test('scaling handles fractions before decimals and preserves unknown amounts',()=>{assert.equal(c.scale('• 1/2 tl zout',2),'• 1 tl zout');assert.equal(c.scale('• ½ tl zout',2),'• 1 tl zout');assert.equal(c.scale('300g zalm',2),'600 g zalm');assert.equal(c.scale('300 g zalm',2),'600 g zalm');assert.equal(c.scale('zout naar smaak',2),'zout naar smaak');assert.equal(c.scale('2–4 eieren',2),'2–4 eieren');assert.equal(c.scale('1,5 el olie',2),'3 el olie')});
test('collection and personal stars are independent filters',()=>{const r={id:'1',mdb:'MDB-0001',title:'Soep',collections:['Gezin']},ratings={'MDB-0001':{Mama:{stars:5},Jake:{stars:1}}};assert.equal(c.category(r,'soep'),true);assert.equal(c.category(r,'collection:Gezin'),true);assert.equal(c.category(r,'collection:Pasta'),false);assert.equal(c.rating(r,ratings,'Mama','4plus'),true);assert.equal(c.rating(r,ratings,'Jake','4plus'),false);assert.equal(c.rating(r,ratings,'Mace','unrated'),true)});

test('source links preserve originals, distinguish content and reject unsafe schemes',()=>{assert.deepEqual(c.sourceLinks({originalSourceURL:'https://example.com/a?x=1',sourceURL:'https://example.com/a?x=1',contentURL:'https://example.com/b'}),[{url:'https://example.com/a?x=1',label:'Website bekijken',social:false},{url:'https://example.com/b',label:'Website bekijken',social:false}]);assert.deepEqual(c.sourceLinks({sourceURL:'javascript:alert(1)',contentURL:'https://user:pass@example.com'}),[])});

test('social always precedes website regardless of source field order',()=>{const links=c.sourceLinks({originalSourceURL:'https://example.com/recipe',sourceURL:'https://www.instagram.com/reel/known/',contentURL:'https://example.com/recipe/'});assert.equal(links.length,2);assert.equal(links[0].label,'Social bekijken');assert.equal(links[0].url,'https://www.instagram.com/reel/known/');assert.equal(links[1].label,'Website bekijken');assert.match(c.sourceHTML({sourceURL:'https://example.com'}),/Sociallink niet bekend/)});

test('stored social and legacy content fields use the same safe source classifier',()=>{
 const links=c.sourceLinks({originalSourceURL:'https://example.com/recipe',socialSourceURL:'https://www.facebook.com/reel/123',contentSourceURL:'https://example.com/recipe/',originalSourceRef:'javascript:alert(1)'});
 assert.equal(links.length,2);assert.equal(links[0].social,true);assert.equal(links[0].url,'https://www.facebook.com/reel/123');assert.equal(links[1].social,false);
 assert.equal(c.sourceLinks({socialURL:'https://instagram.com.evil.example/reel/123'})[0].social,false);
});
