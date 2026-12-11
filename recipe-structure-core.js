(function(root){'use strict';
const text=v=>Array.isArray(v)?v.map(x=>typeof x==='string'?x:x.original_line||'').join('\n'):String(v||'');
const number=v=>{const m=String(v||'').match(/^(?:MDB[- ]*)?0*(\d+)$/i);return m?Number(m[1]):null};
function numbers(v){const s=String(v||'').trim();if(!/^(?:MDB[- ]*)?\d+(?:(?:\s*[,;]\s*|\s+)(?:MDB[- ]*)?\d+)*$/i.test(s))return null;return [...new Set(s.split(/[,;\s]+/).filter(Boolean).map(number))].filter(x=>x!==null)}
const lines=v=>text(v).replace(/\\n/g,'\n').split(/\n+/).map(x=>x.replace(/^\s*[•*\-]\s*/,'').trim()).filter(Boolean);
const norm=v=>v.toLocaleLowerCase('nl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
function compare(recipes){const sets=recipes.map(r=>new Set(lines(r.ingredients).map(norm)));const all=[...new Set(sets.flatMap(s=>[...s]))];return {same:all.filter(x=>sets.every(s=>s.has(x))),different:recipes.map((r,i)=>({mdb:r.mdb,lines:lines(r.ingredients).filter(x=>!sets.every(s=>s.has(norm(x))))}))}}
root.MBDRecipeStructure={text,number,numbers,lines,compare};
})(globalThis);
