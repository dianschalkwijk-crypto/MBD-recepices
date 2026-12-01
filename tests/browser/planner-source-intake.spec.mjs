import {test,expect} from '@playwright/test';

test('Planner overdracht blijft een bronvoorstel en leest bestaand bewijs',async({page})=>{
  await page.route('https://cdn.jsdelivr.net/**', route=>route.fulfill({
    contentType:'text/javascript',
    body:'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{access_token:"fixture"}}})}})}'
  }));
  const hash='a'.repeat(64);
  const sourceId='fixture-planner';
  const entries=[{sourceKey:'chatgpt:'+sourceId,contentHash:hash,primaryApp:'MBD Recepten',status:'applied',targetRecord:'MDB-0001',evidence:'fixture'}];
  await page.route('**/api/app?intake=registry',route=>route.fulfill({json:{schema:'mbd-central-import-register-v1',entries}}));
  const writes=[];
  page.on('request',request=>{if(request.method()!=='GET')writes.push(request.url());});
  const record={id:'demo',app:'MBD Recepten',status:'Door te sturen',hash,sourceId,source:'ChatGPT-data-export',title:'Testbron'};
  const item={record,content:{body:'<img src=x onerror=alert(1)> Testtekst'}};
  const upload=destination=>page.locator('#planner-file').setInputFiles({
    name:'overdracht.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify({format:'mbd-routing-v1',destination,items:[item,item]}))
  });
  await page.goto('/chat-export.html');
  await upload('MBD Kids');
  await expect(page.locator('#planner-status')).toContainText('voor MBD Recepten');
  await upload('MBD Recepten');
  await expect(page.locator('#planner-results article')).toHaveCount(1);
  await expect(page.locator('#planner-status')).toContainText('1 dubbelen');
  await page.locator('#planner-results summary').click();
  await expect(page.locator('#planner-results pre')).toContainText('<img src=x');
  await expect(page.locator('#planner-results img')).toHaveCount(0);
  await page.locator('#load-register').click();
  await expect(page.locator('#planner-results')).toContainText('Al verwerkt volgens het centrale register · MDB-0001');
  expect(writes).toEqual([]);
});

test('Een oudere deelbevestiging sluit een nieuwe bronversie niet af',async({page})=>{
 await page.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'text/javascript',body:'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{access_token:"fixture"}}})}})}'}));
 let contentHash='a'.repeat(64);
 await page.route('**/api/app?intake=registry',route=>route.fulfill({json:{schema:'mbd-central-import-register-v1',entries:[{sourceKey:'chatgpt:source-1::recipe:MDB-0001::fields:ingredients',contentHash,primaryApp:'MBD Recepten',status:'applied',targetRecord:'MDB-0001',evidence:'fixture readback'}]}}));
 await page.goto('/chat-export.html');
 await page.locator('#planner-file').setInputFiles({name:'overdracht.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'mbd-routing-v1',destination:'MBD Recepten',items:[{record:{id:'fixture',app:'MBD Recepten',status:'Door te sturen',title:'Nieuwe bronversie',source:'ChatGPT-data-export',sourceId:'source-1',hash:'b'.repeat(64)},content:{body:'Nieuwe aanvulling'}}]}))});
 await page.locator('#load-register').click();
 await expect(page.locator('#register-status')).toContainText('bronversies');
 await expect(page.locator('#planner-results')).not.toContainText('Receptonderdeel opgeslagen');
 await expect(page.getByRole('button',{name:'Bestaand recept aanvullen'})).toBeEnabled();
 contentHash='b'.repeat(64);
 await page.locator('#load-register').click();
 await expect(page.locator('#planner-results')).toContainText('Receptonderdeel opgeslagen; overige broninformatie blijft een voorstel.');
 await expect(page.getByRole('button',{name:'Bestaand recept aanvullen'})).toBeEnabled();
});
