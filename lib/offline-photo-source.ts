// Only existing public catalog photos on known image-storage hosts may be proxied.
export function allowedPhotoSource(raw:string){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['prod-files-secure.s3.us-west-2.amazonaws.com','s3.us-west-2.amazonaws.com','static.ah.nl'].includes(u.hostname)}catch{return false}}
export async function offlinePhotoSource(raw:string){
 if(!allowedPhotoSource(raw))throw Object.assign(new Error('Deze fotobron ondersteunt nog geen compacte offlinekopie.'),{status:422});
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);const max=8*1024*1024;
 try{const r=await fetch(raw,{redirect:'manual',signal:controller.signal});const type=(r.headers.get('content-type')||'').split(';')[0];if(!r.ok||!/^image\/(jpeg|png|webp|gif|avif)$/.test(type)||Number(r.headers.get('content-length'))>max||!r.body)throw Error('Fotobron niet beschikbaar of te groot.');
 const reader=r.body.getReader(),chunks:Uint8Array[]=[];let size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max)throw Error('Foto te groot voor offlinekopie.');chunks.push(value)}}finally{await reader.cancel()}
 return {body:Buffer.concat(chunks),type};
 }finally{clearTimeout(timer)}
}
