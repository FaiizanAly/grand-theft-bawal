/* GTB 3.5: conservative spatial queries and cache/save protection.
   World data is immutable after generation; this index does not change geometry. */
function buildSpatialIndex(items,cell=64){
 const buckets=new Map();
 for(let order=0;order<items.length;order++){
  let item=items[order],key=Math.floor(item.x/cell)+','+Math.floor(item.z/cell);
  let bucket=buckets.get(key);if(!bucket)buckets.set(key,bucket=[]);
  bucket.push({item,order});
 }
 return {buckets,cell,total:items.length};
}
function spatialCircle(index,x,z,r,stats=null){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(r)||r<0)return [];
 let rows=[],scanned=0,cell=index.cell,rr=r*r;
 for(let ix=Math.floor((x-r)/cell);ix<=Math.floor((x+r)/cell);ix++)
  for(let iz=Math.floor((z-r)/cell);iz<=Math.floor((z+r)/cell);iz++){
   let bucket=index.buckets.get(ix+','+iz);if(!bucket)continue;
   scanned+=bucket.length;
   for(let row of bucket){let dx=row.item.x-x,dz=row.item.z-z;if(dx*dx+dz*dz<=rr)rows.push(row)}
  }
 if(stats){stats.candidates=scanned;stats.total=index.total;stats.matches=rows.length}
 rows.sort((a,b)=>a.order-b.order);return rows.map(v=>v.item);
}
function meshCacheGet(cache,key){
 let v=cache.get(key);if(v!==undefined){cache.delete(key);cache.set(key,v)}return v;
}
function meshCachePut(cache,key,value,limit){
 cache.delete(key);cache.set(key,value);
 while(cache.size>limit)cache.delete(cache.keys().next().value);
 return value;
}
// GPU eviction keeps all geometry submitted in the current frame. The budgets
// are soft when the currently visible scene alone exceeds the target.
function pruneEntityCache(cache,frame,mobile,dispose){
 let bytes=0;for(let mesh of cache.keys())bytes+=mesh.byteLength||0;
 let before=bytes,removed=0,limit=(mobile?12:26)*1048576,countLimit=mobile?180:260;
 if(bytes>limit||cache.size>countLimit){
  let old=[...cache].filter(([,e])=>e.frame!==frame).sort((a,b)=>a[1].last-b[1].last);
  for(let [mesh,e] of old){if(bytes<=limit&&cache.size<=countLimit)break;dispose(e.buf);cache.delete(mesh);bytes-=mesh.byteLength||0;removed++}
 }
 return {bytes,before,removed,entries:cache.size,limit};
}
function validSaveRecord(data){
 if(!data||typeof data!=='object'||Array.isArray(data)||typeof data.money!=='number'||!Number.isFinite(data.money)||data.money<0)return false;
 // Early versions without a format stored money and completed jobs only.
 if(data.format===undefined)return true;
 if(data.format!=='GTB-save-1')return false;
 let p=data.position;return Boolean(p&&Number.isFinite(p.x)&&Number.isFinite(p.z));
}
function parseSaveRecord(raw){
 if(typeof raw!=='string'||raw.length>100000)return null;
 try{let data=JSON.parse(raw);return validSaveRecord(data)?data:null}catch(e){return null}
}
function writeSaveWithBackup(storage,key,data,reset=false){
 if(!validSaveRecord(data))return false;
 try{
  let next=JSON.stringify(data),previous=storage.getItem(key);
  storage.setItem(key,next);
  // Backup writes are best effort. A full quota must not prevent the primary save.
  try{if(reset)storage.setItem(key+'-backup',next);else if(previous!==next&&parseSaveRecord(previous))storage.setItem(key+'-backup',previous)}catch(e){}
  return true;
 }catch(e){return false}
}
function readSaveWithBackup(storage,key,apply){
 for(let suffix of ['', '-backup']){
  try{let data=parseSaveRecord(storage.getItem(key+suffix));if(data&&apply(data))return suffix?'backup':'primary'}catch(e){}
 }
 return null;
}
