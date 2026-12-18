// Preserve only supported, non-secret app navigation parameters on the root redirect.
export function appNavigationTarget(query:Record<string,unknown>={}){
 const params=new URLSearchParams();
 if(typeof query.week==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(query.week)){
  const d=new Date(query.week+'T12:00:00Z');if(Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===query.week)params.set('week',query.week);
 }
 if(query.kitchenTest==='1')params.set('kitchenTest','1');
 return '/index.html'+(params.size?'?'+params.toString():'');
}
