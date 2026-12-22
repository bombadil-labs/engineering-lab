// Final SUTURE precharge and frozen cursor 5–7. Accepted checkpoint r805, pool r806 d67c068a3d4a46305b50736af498c2c936ded8c0; original E3 generation 1. Prior charge 220000; reserve remaining 80000 for all three matched groups, source, ledger, and tariff arithmetic, charge full even if lost. No budget reset. Frozen prior fixture formula and interval trace, constant weak and alternating global q%2 strong/weak, all five arms. Note correlation between key and version in alternating trace; per-key version stays fixed. Conservative bound 1 MiB logical storage, 32-bit integers; named proxy not physical costs. Stop on mismatch, budget or unavailable evidence. Adaptation of own groups1-2.js, no external implementation. Node wrapper replay; actual function invoked in JS tool runtime, not Node.
function finalGroups(){
 const intervals=[[0,15],[16,31],[0,31],[32,63],[0,63]];
 const origins=Array.from({length:2},(_,k)=>Array.from({length:2},(_,v)=>Array.from({length:64},(_,i)=>(i*3+k*71+v*109)%256)));
 const out=[];
 for(const [schedule,mode] of [["constant","weak"],["alternate","strong"],["alternate","weak"]]){
 const output=[];
 for(const arm of ["A","B","C1","C2","D"]){
 const cache=new Map(),rows=[];const c={payload:0,requests:0,metadataRequests:0,probes:0,validation:0,evictions:0,oracle:0,failed:0,peakPayload:0,peakMetadata:0,exact:0,wrong:0};
 for(let q=0;q<10;q++){
 const k=q%2,v=schedule==="alternate"?q%2:0,[l,h]=intervals[q%5],tag=mode==="strong"?`"v${v}-identity"`:'W/"same"';let result;
 const before={payload:c.payload,requests:c.requests};
 function fetch(lo,hi){c.requests++;c.payload+=hi-lo+1;return {status:206,lo,hi,len:64,tag,bytes:origins[k][v].slice(lo,hi+1)}}
 function checked(lo,hi,requireTag){const r=fetch(lo,hi);c.validation+=6;if(r.status!==206||r.lo!==lo||r.hi!==hi||r.len!==64||r.bytes.length!==hi-lo+1||(requireTag&&r.tag!==tag))throw Error("invalid");return r.bytes}
 if(arm==="A"){c.requests++;c.payload+=64;c.validation+=2;result=origins[k][v].slice(l,h+1)}
 else if(arm==="B")result=checked(l,h,false);
 else {
 c.requests++;c.metadataRequests++;c.validation+=3;
 if(mode==="weak"&&arm!=="D")result=checked(l,h,false);
 else{
 const key=JSON.stringify([k,"identity",arm==="D"?"64":tag,64]);c.probes++;
 if(!cache.has(key)){
 const local=[...cache.entries()].filter(([,e])=>e.resource===k);c.probes+=cache.size;
 const cap=arm==="C2"?2:1;
 if(local.length>=cap){cache.delete(local[0][0]);c.evictions++}
 cache.set(key,{resource:k,coding:"identity",tag:arm==="D"?null:tag,len:64,slots:Array(64).fill(null)});
 }
 const e=cache.get(key);cache.delete(key);cache.set(key,e);
 let i=l;while(i<=h){c.probes++;if(e.slots[i]!==null){i++;continue}let j=i;while(j<h){c.probes++;if(e.slots[j+1]!==null)break;j++}
 const bytes=checked(i,j,arm!=="D");
 for(let z=i;z<=j;z++){c.probes++;if(e.slots[z]!==null&&e.slots[z]!==bytes[z-i])throw Error("overlap");e.slots[z]=bytes[z-i]}i=j+1}
 result=e.slots.slice(l,h+1);c.probes+=result.length;
 const entries=[...cache.values()];const n=entries.reduce((s,x)=>s+x.slots.filter(y=>y!==null).length,0);
 const m=JSON.stringify(entries.map(({slots,...meta})=>({...meta,coverage:slots.map(y=>y===null?0:1).join("")}))).length;
 c.probes+=128*entries.length;c.peakPayload=Math.max(c.peakPayload,n);c.peakMetadata=Math.max(c.peakMetadata,m);
 }}
 const expected=Array.from({length:h-l+1},(_,i)=>((l+i)*3+k*71+v*109)%256);
 c.oracle+=expected.length;const ok=result.length===expected.length&&expected.every((b,i)=>result[i]===b);
 if(ok)c.exact++;else c.wrong++;
 rows.push({q,k,v,l,h,tag,ok,payload:c.payload-before.payload,requests:c.requests-before.requests,actual:result,expected});
 if(!ok&&arm!=="D")throw Error("guarded mismatch");
 }
 output.push({arm,...c,rows});
 }
 const accounted=256+output.reduce((n,x)=>n+x.payload+x.requests+x.probes+x.validation+x.evictions+x.oracle+x.failed+x.peakMetadata,0);
 out.push({mode,schedule,accounted,output});
 }
 const accounted=out.reduce((n,x)=>n+x.accounted,0);
 if(accounted>80000)throw Error("reservation exceeded");
 return {reserved:80000,accounted,groups:out};
}
console.log(JSON.stringify(finalGroups()));
