(function(root){'use strict';
const text=v=>Array.isArray(v)?v.map(x=>typeof x==='string'?x:x.original_line||'').join('\n'):String(v||'');
const number=v=>{const m=String(v||'').match(/^(?:M(?:DB|BD)[- ]*)?0*(\d+)$/i);return m?Number(m[1]):null};
function numbers(v){const s=String(v||'').trim();if(!/^(?:M(?:DB|BD)[- ]*)?\d+(?:(?:\s*[,;]\s*|\s+)(?:M(?:DB|BD)[- ]*)?\d+)*$/i.test(s))return null;return [...new Set(s.split(/[,;\s]+/).filter(Boolean).map(number))].filter(x=>x!==null)}
const lines=v=>text(v).replace(/\\n/g,'\n').split(/\n+/).map(x=>x.replace(/^\s*[•*\-]\s*/,'').trim()).filter(Boolean);
const norm=v=>v.toLocaleLowerCase('nl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
function timeText(r){const t=r?.timings||{},parts=[];if(typeof t.activeMinutes==='number'&&Number.isFinite(t.activeMinutes)&&t.activeMinutes>=0)parts.push(t.activeMinutes+' min actief');if(typeof t.totalMinutes==='number'&&Number.isFinite(t.totalMinutes)&&t.totalMinutes>=0)parts.push(t.totalMinutes+' min totaal');return parts.join(' · ')||text(r.time)||''}
function compare(recipes){const sets=recipes.map(r=>new Set(lines(r.ingredients).map(norm)));const all=[...new Set(sets.flatMap(s=>[...s]))];return {same:all.filter(x=>sets.every(s=>s.has(x))),different:recipes.map((r,i)=>({mdb:r.mdb,lines:lines(r.ingredients).filter(x=>!sets.every(s=>s.has(norm(x))))}))}}
root.MBDRecipeStructure={text,number,numbers,lines,compare,timeText};
})(globalThis);
