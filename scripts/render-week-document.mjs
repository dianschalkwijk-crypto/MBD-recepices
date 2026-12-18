// Render an existing, read-only menu snapshot. This script never calls storage APIs.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {chromium} from '@playwright/test';
import '../kitchen-core.js';
import '../week-planning-core.js';
import '../week-document-core.js';
const [source,destination]=process.argv.slice(2);
if(!source||!destination)throw Error('Gebruik: node scripts/render-week-document.mjs snapshot.json uitvoer.pdf');
const input=JSON.parse(await readFile(source,'utf8')),report=MBDWeekDocument.build(input),html=MBDWeekDocument.documentHTML(input);
await mkdir(dirname(resolve(destination)),{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.MBD_SYSTEM_BROWSER?{executablePath:'/usr/bin/chromium'}:{})});
try{const page=await browser.newPage();await page.route('**/*',r=>r.abort());await page.setContent(html);await page.pdf({path:destination,format:'A4',printBackground:true});await writeFile(destination+'.verification.json',JSON.stringify({count:report.count,links:report.links,warnings:report.warnings},null,2));console.log(JSON.stringify({pdf:resolve(destination),meals:report.count,recipeLinks:report.links.length,warnings:report.warnings.length}));}finally{await browser.close()}
