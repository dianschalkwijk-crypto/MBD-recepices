// Read only the page's own PDP label/table; never take a recommendation's grade.
export function extractProductNutrition(html,source){
 const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
 const own=html.match(/data-testid=["']pdp-nutricional-score-label["'][^>]*>\s*(<svg\b[\s\S]*?<\/svg>)/i)?.[1];let score=null;
 if(own){const direct=own.match(/aria-label=["']Nutri-Score ([A-E])["']/i)?.[1];if(direct)score=direct.toUpperCase();else{const paths=s=>JSON.stringify(s.match(/<path\b[^>]*>/g)||[]);const target=paths(own),matches=[...html.matchAll(/<svg\b[^>]*aria-label=["']Nutri-Score ([A-E])["'][^>]*>([\s\S]*?)<\/svg>/gi)].filter(m=>paths(m[2])===target).map(m=>m[1].toUpperCase());if(target!=='[]'&&new Set(matches).size===1)score=matches[0]}}
 if(!score&&own){const decoded=html.replace(/\\"/g,'"');const ownIcons=decoded.match(/"className":"[^"<>]*logosWrapper","children":\[\[.{0,100}?"icons":\[([^\]]{0,500})\]/)?.[1];const grades=[...new Set([...(ownIcons||'').matchAll(/"NUTRISCORE_([A-E])"/g)].map(m=>m[1]))];if(grades.length===1)score=grades[0]}
 const table=html.match(/data-testid=["']pdp-nutricional-info["'][\s\S]*?<table\b[^>]*>([\s\S]*?)<\/table>/i)?.[1]||'';let salt=null,kcal=null;
 // Values are accepted only from a table explicitly headed per 100 g.
 if(/per\s*100\s*(?:gram|g)\b/i.test(clean(table)))for(const row of table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){const cells=[...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m=>clean(m[1]));if(cells[0]?.toLowerCase()==='zout'){const n=cells[1]?.match(/^(\d+(?:[.,]\d+)?)\s*g\b/i);if(n)salt=Number(n[1].replace(',','.'))}if(cells[0]?.toLowerCase()==='energie'){const n=cells[1]?.match(/(\d+(?:[.,]\d+)?)\s*kcal/i);if(n)kcal=Number(n[1].replace(',','.'))}}
 return {score,salt,kcal,source,checkedAt:new Date().toISOString().slice(0,10)};
}
