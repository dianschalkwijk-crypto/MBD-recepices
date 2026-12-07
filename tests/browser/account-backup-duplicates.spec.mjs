import {test,expect} from '@playwright/test';

test('account restore previews and adds unique recipes without replacing local records',async({page})=>{
 await page.route('https://**/*',r=>r.fulfill({contentType:'text/javascript',body:'[]'}));
 await page.route('**/api/**',r=>r.fulfill({json:{ok:true,items:[],recipes:[]}}));
 await page.addInitScript(()=>{
  if(!localStorage.getItem('backup-test-seeded')){
   localStorage.setItem('backup-test-seeded','1');
   localStorage.setItem('madebydian-recipes-filled-copy-v0.5',JSON.stringify({recipes:[{id:'local',mdb:'MDB-9991',title:'Bewaar lokaal',ingredients:'1 appel',steps:'Snijd.',favourite:true,note:'Mijn notitie'}],week:{}}));
  }
 });
 await page.goto('/?kitchenTest=1');
 await page.locator('[data-target=settings]').click();
 await expect(page.locator('#mbdAudit')).toBeVisible();
 await expect(page.locator('#mbdAudit')).not.toContainText('nog niet geactiveerd');
 const card=page.locator('#mbdCloudBackup');await expect(card).toBeVisible();
 await page.evaluate(()=>{
  const recipes=[{id:'new',mdb:'MDB-9992',title:'Nieuw',ingredients:'1 peer',steps:'Snijd.'},{id:'duplicate-code',mdb:'mdb-9992',title:'Dubbel nummer'},{id:'new',mdb:'MDB-9993',title:'Dubbel ID'},{id:'conflict',mdb:'MDB-9991',title:'Bestaand nummer'},{title:'Zonder ID'}];
  const remote={backup:{storage:{'madebydian-recipes-filled-copy-v0.5':JSON.stringify({recipes})}},updated_at:'2026-12-07T00:00:00Z'};
  window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{id:'isolated-test-owner'}}})},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:remote})})})})})};
 });
 await card.getByRole('button',{name:'Controleer accountkopie',exact:true}).click();
 await expect(card).toContainText('1 toe te voegen zonder nummerconflict');
 page.on('dialog',d=>d.accept());
 await card.getByRole('button',{name:'Voeg ontbrekende recepten toe',exact:true}).click();
 await expect(card).toContainText('1 accountrecepten toegevoegd');
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('madebydian-recipes-filled-copy-v0.5')).recipes);
 let recipes=await read();expect(recipes).toHaveLength(2);expect(recipes.find(r=>r.id==='local')).toMatchObject({title:'Bewaar lokaal',favourite:true,note:'Mijn notitie'});
 await page.reload();recipes=await read();expect(recipes).toHaveLength(2);expect(new Set(recipes.map(r=>r.mdb.toUpperCase())).size).toBe(2);
});

test('daily backup can be enabled and catches up on reconnect with visible save time',async({page})=>{
 await page.route('https://**/*',r=>r.fulfill({contentType:'text/javascript',body:'[]'}));
 await page.route('**/api/**',r=>r.fulfill({json:{ok:true,items:[],recipes:[]}}));
 await page.goto('/?kitchenTest=1');await page.locator('[data-target=settings]').click();
 await page.locator('#mbdDailyBackup').waitFor({state:'visible'});
 await page.evaluate(()=>{
  const key='madebydian-recipes-filled-copy-v0.5';const raw=JSON.stringify({recipes:[{id:'one',mdb:'MDB-9991',title:'Bewaar',ingredients:'1 appel',steps:'Snijd.'}],week:{}});localStorage.setItem(key,raw);
  let remote={backup:{storage:{[key]:raw}},updated_at:'2026-01-01T00:00:00Z'};window.dailyWrites=0;
  window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{id:'isolated-test-owner'}}})},from:()=>{
   let write;const q={select:()=>q,eq:()=>q,update:value=>{write=value;return q},maybeSingle:async()=>{if(write){window.dailyWrites++;remote={...remote,...write};return {data:{updated_at:remote.updated_at}}}return {data:remote}}};return q;
  }})};
 });
 await page.locator('#mbdDailyBackup').check();await expect(page.locator('#mbdDailyBackupStatus')).toContainText('Automatisch aan');
 await page.evaluate(()=>{const key='mbd_account_backup_daily_v1',cfg=JSON.parse(localStorage.getItem(key));cfg.lastSuccess='2026-01-01T00:00:00Z';localStorage.setItem(key,JSON.stringify(cfg));window.dispatchEvent(new Event('online'))});
 await expect.poll(()=>page.evaluate(()=>window.dailyWrites)).toBe(1);
 await expect(page.locator('#mbdDailyBackupStatus')).toContainText('Laatst opgeslagen');
 await page.locator('#mbdDailyBackup').uncheck();await expect(page.locator('#mbdDailyBackupStatus')).toContainText('staat uit');
});
