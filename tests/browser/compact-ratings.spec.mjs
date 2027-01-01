import {test,expect} from '@playwright/test';
test('compact input preserves source types and ratings remain editable after expanding',async({page})=>{
 await page.route('https://**/*',r=>new URL(r.request().url()).origin===new URL(process.env.MBD_LIVE_URL||'http://127.0.0.1:4174').origin?r.continue():r.fulfill({body:'[]'}));
 await page.route('**/api/**',r=>r.fulfill({json:{ok:true,recipes:[],items:[]}}));await page.goto('/?kitchenTest=1');
 await page.evaluate(()=>{setScreen('inbox');for(let p=document.querySelector('#sourceText').parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true});
 expect(await page.locator('#sourceText').evaluate(e=>e.getBoundingClientRect().height)).toBeLessThan(150);
 for(const id of ['sourceImage','sourceVideo','mbdPhotoInput'])await expect(page.locator('#'+id)).toHaveCount(1);
 await page.evaluate(()=>{state.recipes=[{id:'compact-rating',mdb:'MDB-9998',title:'Test',ingredients:'1 ei',steps:'Bak.'}];showRecipeDetails('compact-rating')});
 const panel=page.locator('[data-person-ratings]');await expect(panel).not.toHaveAttribute('open','');await expect(panel.getByRole('button',{name:'Mama: 4 sterren',exact:true})).toBeHidden();
 await panel.locator('summary').click();await panel.getByRole('button',{name:'Mama: 4 sterren',exact:true}).click();
 expect(await page.evaluate(()=>mbdRatingsRead()['MDB-9998'].Mama.stars)).toBe(4);
 await panel.locator('summary').click();await page.evaluate(()=>showRecipeDetails('compact-rating'));await panel.locator('summary').click();await expect(panel.getByRole('button',{name:'Mama: 4 sterren',exact:true})).toHaveText('★');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
