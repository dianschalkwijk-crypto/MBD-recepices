import {test,expect} from '@playwright/test';
test('caption starts hidden, pasted text opens it, extraction still fills visible ingredients and steps',async({page})=>{
 const origin=process.env.MBD_LIVE_URL||'http://127.0.0.1:4174';
 await page.route('https://**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.fulfill({body:'[]'}));
 await page.route('**/api/**',r=>r.fulfill({json:{ok:true,recipes:[],items:[]}}));
 await page.route('**/api/recipes/import',r=>r.fulfill({json:{title_nl:'Wortelsoep',ingredients:[{ingredient:'200 g wortel'},{ingredient:'500 ml water'}],steps:['Snijd de wortel.','Kook gaar.'],source_completeness:'complete',source_author:'Bronmaker'}}));
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=> '200 g wortel\n500 ml water\nSnijd en kook.'}}));
 await page.goto('/?kitchenTest=1');await page.evaluate(()=>{setScreen('inbox');for(let p=document.querySelector('#pasteTextBtn').parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true});
 await expect(page.locator('#sourceTextOptions')).not.toHaveAttribute('open','');await expect(page.locator('#sourceText')).toBeHidden();
 await page.locator('#pasteTextBtn').click();await expect(page.locator('#sourceText')).toBeVisible();await expect(page.locator('#sourceText')).toHaveValue(/200 g wortel/);
 await page.locator('#sourceTextOptions > summary').click();await page.locator('#analyzeBtn').click();
 await expect(page.locator('#reviewIngredients')).toBeVisible();await expect(page.locator('#reviewIngredients')).toHaveValue(/200 g wortel/);await expect(page.locator('#reviewSteps')).toBeVisible();await expect(page.locator('#reviewSteps')).toHaveValue(/Kook gaar/);
 await expect(page.locator('#sourceText')).toBeHidden();for(const id of ['sourceImage','sourceVideo','mbdPhotoInput'])await expect(page.locator('#'+id)).toHaveCount(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
