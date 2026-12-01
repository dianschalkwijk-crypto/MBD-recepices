const destination = 'MBD Recepten';
const hashPattern = /^[a-f0-9]{64}$/i;
const fields = ['body','summary','decisions','next','date','people','tags'];
const text = value => typeof value === 'string' ? value : '';

function sourceURL(value) {
  try {
    const url = new URL(value);
    if (!['https:','http:'].includes(url.protocol) || url.username || url.password) return '';
    url.hash = '';
    for (const key of [...url.searchParams.keys()]) {
      if (key.startsWith('utm_') || ['igsh','fbclid','pvs','si'].includes(key)) url.searchParams.delete(key);
    }
    url.searchParams.sort();
    return url.href;
  } catch {
    return '';
  }
}

export function readPlannerPackage(raw) {
  if (raw?.format !== 'mbd-routing-v1' || raw.destination !== destination || !Array.isArray(raw.items)) {
    throw Error('Kies een overdrachtsbestand voor MBD Recepten uit Life & Planner.');
  }
  return raw.items.map(item => {
    const {record,content,attachment}=item||{};
    if (record?.app !== destination || record.status !== 'Door te sturen' || !text(record.id).trim() || !text(record.title).trim() || !hashPattern.test(text(record.hash))) {
      throw Error('Het bestand bevat een onvolledig item of een item voor een andere app.');
    }
    if (attachment != null && (!text(attachment.name).trim() || !/^data:[^,]*;base64,[a-z0-9+/=]*$/i.test(text(attachment.data)))) {
      throw Error('Het bestand bevat een ongeldige bijlage.');
    }
    const digest = record.hash.toLowerCase();
    const origin = {
      id:record.id, source:text(record.source), sourceId:text(record.sourceId),
      sourceUrl:sourceURL(record.sourceUrl || record.sourceId)
    };
    return {
      key:digest, title:record.title, type:text(record.type), digest,
      origins:[origin],
      content:Object.fromEntries(fields.map(name=>[name,text(content?.[name])])),
      attachment:attachment ? {name:attachment.name,data:attachment.data} : null
    };
  });
}

export function plannerProposals(items, centralEntries) {
  const grouped = new Map();
  for (const item of items) {
    const existing = grouped.get(item.digest);
    if (existing) {
      for (const origin of item.origins) {
        if (!existing.origins.some(value=>value.id===origin.id && value.sourceId===origin.sourceId)) existing.origins.push(origin);
      }
      continue;
    }
    grouped.set(item.digest,{...item,origins:[...item.origins]});
  }
  return [...grouped.values()].map(item=>{
    const keys=new Set(item.origins.flatMap(origin=>[
      origin.sourceUrl,
      origin.sourceId,
      'planner:source:'+origin.id,
      origin.source==='ChatGPT-data-export'&&origin.sourceId?'chatgpt:'+origin.sourceId:''
    ]).filter(Boolean));
    const matches=centralEntries.filter(entry=>keys.has(entry.sourceKey)||keys.has(sourceURL(entry.sourceKey))||keys.has(entry.sourceKey.replace(/::recipe:MDB-\d{4,}::fields:[a-z+]+$/,'')));
    return {
      ...item,
      matches,
      partialApplied:matches.filter(entry=>/::recipe:MDB-\d{4,}::fields:[a-z+]+$/.test(entry.sourceKey)&&entry.status==='applied'&&entry.primaryApp===destination&&entry.contentHash?.toLowerCase()===item.digest),
      applied:matches.find(entry=>!/::recipe:MDB-\d{4,}::fields:[a-z+]+$/.test(entry.sourceKey)&&entry.contentHash===item.digest&&entry.primaryApp===destination&&entry.status==='applied')
    };
  });
}

export function plannerSourceKey(item){const origin=item.origins[0];return origin.source==='ChatGPT-data-export'&&origin.sourceId?'chatgpt:'+origin.sourceId:origin.sourceUrl||'planner:source:'+origin.id}
