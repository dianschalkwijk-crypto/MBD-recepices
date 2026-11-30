import {test,expect} from '@playwright/test';
test('package picker preserves separate quantities and shows smallest example on mobile',async({page})=>{
await page.route('https://**/*',r=>r.fulfill({contentType:'text/javascript',body:r.request().url().includes('supabase')?`window.supabase={createClient(){return {auth:{getSession:async()=>({data:{session:{access_token:'fixture',user:{id:'fixture'}}}}),onAuthStateChange(){}}}}}`:'[]'}));
await page.route('**/api/**',r=>r.fulfill({json:{ok:true,recipes:[],items:[]}}));await page.route('**/pinterest-books-23-29.json',r=>r.fulfill({json:{recipes:[]}}));
await page.goto('/?kitchenTest=1');await page.waitForFunction(()=>window.MBDKitchenApp);
await page.evaluate(async()=>{for(const [id,pack] of [['11111111-1111-4111-8111-111111111111','1 kg'],['22222222-2222-4222-8222-222222222222','250 g']])await MBDKitchenApp.send('product_save',{id,name:'Voorbeeld tomaat',brand:'Voorbeeld',package:pack,category:'Groente'});MBDKitchenApp.open('shopping')});
await page.locator('[data-product-category="Groente"] summary').click();
const picker=page.getByRole('combobox',{name:'Verpakking kiezen: Voorbeeld tomaat'});await expect(picker).toHaveValue('22222222-2222-4222-8222-222222222222');await expect(page.locator('.product')).toHaveCount(1);
await page.getByRole('button',{name:'Meer Voorbeeld tomaat',exact:true}).click();await picker.selectOption('11111111-1111-4111-8111-111111111111');await page.getByRole('button',{name:'Meer Voorbeeld tomaat',exact:true}).click();
await expect(page.locator('.needed-line')).toHaveCount(2);const before=await page.evaluate(()=>MBDKitchenApp.getSnapshot().data);await picker.selectOption('22222222-2222-4222-8222-222222222222');expect(await page.evaluate(()=>MBDKitchenApp.getSnapshot().data)).toEqual(before);
await page.reload();await page.waitForFunction(()=>window.MBDKitchenApp);await page.evaluate(()=>MBDKitchenApp.open('shopping'));await expect(page.locator('.needed-line')).toHaveCount(2);expect(await page.evaluate(()=>MBDKitchenApp.getSnapshot().data)).toEqual(before);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
