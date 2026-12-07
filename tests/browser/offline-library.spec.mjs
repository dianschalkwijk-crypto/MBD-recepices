import {test,expect} from '@playwright/test';

test('cold offline restart loads scripts, recipe details and personal data from local storage',async({browser})=>{
 const context=await browser.newContext({serviceWorkers:'allow'});
 try{
  await context.route('https://**/*',r=>r.fulfill({contentType:'text/javascript',body:'[]'}));
  await context.route('**/api/**',r=>r.fulfill({json:{ok:true,items:[],recipes:[]}}));
  let page=await context.newPage();await page.goto('/?kitchenTest=1');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.evaluate(async()=>{
   localStorage.setItem('madebydian-recipes-filled-copy-v0.5',JSON.stringify({recipes:[{id:'offline-example',mdb:'MDB-9998',title:'Offline courgettesoep',ingredients:'200 g courgette\n100 ml water',steps:'Snijd de courgette. Kook tien minuten.',favourite:true,note:'Bewaar mijn notitie'}],week:{}}));
   localStorage.setItem('mbd_person_ratings_v1',JSON.stringify({'MDB-9998':{Mama:{stars:5}}}));
   await caches.open('other-app-cache').then(c=>c.put('/unrelated',new Response('behouden')));
  });
  // New page + disabled HTTP cache prevents the browser cache from hiding missing SW assets.
  await page.close();await context.setOffline(true);page=await context.newPage();
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.goto('/?kitchenTest=1');
  await expect(page.locator('#mbd-home')).toBeVisible();
  await page.locator('[data-target=recipes]').click();await page.locator('#recipeSearch').fill('MDB-9998');
  await expect(page.locator('#recipeList')).toContainText('Offline courgettesoep');
  await page.evaluate(()=>showRecipeDetails('offline-example'));
  await expect(page.locator('#recipeModal')).toContainText('200 g courgette');
  await expect(page.locator('#recipeModal')).toContainText('Kook tien minuten');
  const data=await page.evaluate(async()=>({recipe:JSON.parse(localStorage.getItem('madebydian-recipes-filled-copy-v0.5')).recipes[0],rating:JSON.parse(localStorage.getItem('mbd_person_ratings_v1'))['MDB-9998'].Mama.stars,other:await caches.has('other-app-cache')}));
  expect(data.recipe).toMatchObject({mdb:'MDB-9998',favourite:true,note:'Bewaar mijn notitie'});expect(data.rating).toBe(5);expect(data.other).toBe(true);
 }finally{await context.close()}
});
