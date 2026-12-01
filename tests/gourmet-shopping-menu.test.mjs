import {test} from 'node:test';import assert from 'node:assert/strict';
await import('../kitchen-core.js');await import('../week-planning-core.js');await import('../gourmet-core.js');const G=globalThis.MBDGourmet;
test('gourmet uses shared unit conversion, combines spice duplicates and retains omitted aliases',()=>{
 const recipes=[{mdb:'MDB-0001',ingredients:['1 kg tomaten','zout','peper en zout','1 tl zout','1 snuf zout']},{mdb:'MDB-0002',ingredients:['250 g tomaten','Zout naar smaak','een snufje peper','2 tl zout','2 snuf zout']}];
 const result=G.shopping(recipes,{'MDB-0001':1,'MDB-0002':1});
 assert.equal(result.length,5);assert.equal(result.find(x=>x.key==='g|tomaten').quantity,1250);
 assert.equal(result.find(x=>x.key==='tl|zout').quantity,3);assert.equal(result.find(x=>x.key==='snuf|zout').quantity,3);
 const salt=result.find(x=>x.key==='zout naar smaak');assert.equal(salt.quantity,null);assert.equal(salt.count,2);assert.ok(salt.aliases.includes('zout'));assert.ok(salt.aliases.includes('peper en zout'));
 assert.equal(result.find(x=>x.key==='peper naar smaak').quantity,null);
});
test('menu lookup accepts MBD spelling and ingredients without changing selection',()=>{
 const recipe={mdb:'MDB-0686',title:'Hapje uit de oven',ingredients:['100 g brie']};
 assert.equal(G.menuMatches(recipe,'MBD-0686'),true);assert.equal(G.menuMatches(recipe,'brie'),true);assert.equal(G.menuMatches(recipe,'tonijn'),false);assert.equal(recipe.mdb,'MDB-0686');
});
test('source link preserves original social URL and rejects script or credential URLs',()=>{
 assert.equal(G.sourceURL({originalSourceURL:'https://www.instagram.com/reel/fixture/',sourceURL:'https://example.com/other'}),'https://www.instagram.com/reel/fixture/');
 assert.equal(G.sourceURL({sourceURL:'javascript:alert(1)'}),null);assert.equal(G.sourceURL({sourceURL:'https://user:secret@example.com'}),null);
});

test('gourmet reuses social-first links even when original source is a website',()=>{
 const recipe={originalSourceURL:'https://example.com/recipe',sourceURL:'https://example.com/recipe/',socialURL:'https://www.instagram.com/reel/known/',socialSourceURL:'https://www.instagram.com/reel/known/'};
 const before=structuredClone(recipe),links=G.sourceLinks(recipe);
 assert.equal(links.length,2);assert.equal(links[0].label,'Social bekijken');assert.equal(G.sourceURL(recipe),recipe.socialURL);
 assert.equal(links[1].label,'Website bekijken');assert.deepEqual(recipe,before);
 assert.equal(G.sourceLinks({sourceURL:'https://example.com/recipe'})[0].social,false);
});
