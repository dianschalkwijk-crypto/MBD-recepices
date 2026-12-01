// Read only the page's own PDP label/table; never take a recommendation's grade.
export function extractProductNutrition(html,source){
 const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
 const own=html.match(/data-testid=["']pdp-nutricional-score-label["'][^>]*>\s*(<svg\b[\s\S]*?<\/svg>)/i)?.[1];let score=null;
 if(own){const direct=own.match(/aria-label=["']Nutri-Score ([A-E])["']/i)?.[1];if(direct)score=direct.toUpperCase();else{const paths=s=>JSON.stringify(s.match(/<path\b[^>]*>/g)||[]);const target=paths(own),matches=[...html.matchAll(/<svg\b[^>]*aria-label=["']Nutri-Score ([A-E])["'][^>]*>([\s\S]*?)<\/svg>/gi)].filter(m=>paths(m[2])===target).map(m=>m[1].toUpperCase());if(target!=='[]'&&new Set(matches).size===1)score=matches[0]}}
 if(!score&&own){const decoded=html.replace(/\\"/g,'"');const ownIcons=decoded.match(/"className":"[^"<>]*logosWrapper","children":\[\[.{0,100}?"icons":\[([^\]]{0,500})\]/)?.[1];const grades=[...new Set([...(ownIcons||'').matchAll(/"NUTRISCORE_([A-E])"/g)].map(m=>m[1]))];if(grades.length===1)score=grades[0]}
 const table=html.match(/data-testid=["']pdp-nutricional-info["'][\s\S]*?<table\b[^>]*>([\s\S]*?)<\/table>/i)?.[1]||'';
 const facts={salt:null,kcal:null,energyKJ:null,saturatedFat:null,sugars:null,fibre:null,protein:null,basis:null};
 const rows=[...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(row=>[...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m=>clean(m[1])));
 const per100=s=>/^per\s*100\s*(?:gram|g)\b/i.test(s);
 const header=rows.find(row=>row.some(per100)),column=header?.findIndex(per100)??-1;
 const number=s=>Number(s.includes(',')?s.replace(/\./g,'').replace(',','.'):/^\d{1,3}(?:\.\d{3})+$/.test(s)?s.replace(/\./g,''):s);
 const gram=s=>{const m=s?.match(/^(\d+(?:[.,]\d+)?)\s*g\b/i);if(!m)return null;const n=number(m[1]);return Number.isFinite(n)&&n<=100?n:null};
 if(column>0){facts.basis='per100g';for(const cells of rows){const label=cells[0]?.toLowerCase(),value=cells[column];if(!value)continue;const fields={'zout':'salt','waarvan verzadigd':'saturatedFat','verzadigde vetzuren':'saturatedFat','waarvan suikers':'sugars','suikers':'sugars','voedingsvezel':'fibre','vezels':'fibre','voedingsvezels':'fibre','eiwitten':'protein','eiwit':'protein'};if(fields[label])facts[fields[label]]=gram(value);if(label==='energie'){const kj=value.match(/(\d+(?:[.,]\d+)?)\s*kJ/i),kcal=value.match(/(\d+(?:[.,]\d+)?)\s*kcal/i);if(kj){const n=number(kj[1]);if(n>=0&&n<=4000)facts.energyKJ=n}if(kcal){const n=number(kcal[1]);if(n>=0&&n<=1000)facts.kcal=n}}}}
 return {score,...facts,source,checkedAt:new Date().toISOString().slice(0,10)};
}
