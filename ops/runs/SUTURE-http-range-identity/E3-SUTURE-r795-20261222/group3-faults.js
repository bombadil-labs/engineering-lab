/* Reservation 03: prior accepted r801, command blob 1f118d03a6d0043533cadf6390a94fac921fb47c; canonical r802 5757fcb5dc63db56bf376e93016fd8a460424bb1. E3 same original attempt/generation. Previously charged 120000. Precharge 60000 before execution, total 180000/300000; cursor group 3 reserved, 120000 remaining even if output lost. Frozen matched 11 scenarios x 5 arms, seed query then one query [0,31], 64-byte fixtures. Bounded full restart once; frozen version expected. Mid-query switch injected only after metadata for retained arms; direct arms have no metadata gap. Cross-resource same tag, separate coding/strong tag. Overlap fault deliberately requests redundant span; dishonest-origin separate out-of-contract control. Count payload, requests, metadata, probes, validation, failed, oracle, encoded peak metadata, 2048 overhead; bounded arrays <1MiB and integers <2^32. No real HTTP. Stop on in-contract guarded wrong or budget excess. */
function faultGroup(){
 const cases=["normal","interrupted","ignored-range","bad-offset","bad-length","unavailable","conflicting-overlap","mid-query-version","other-resource","other-coding","dishonest-origin"];
 const arms=["A","B","C1","C2","D"], rows=[];
 const bytes=(k,v,c)=>Array.from({length:64},(_,i)=>(3*i+71*k+109*v+37*c)%256);
 const tag=(v,c)=>`"v${v}-c${c}"`;
 for(const fault of cases)for(const arm of arms){
  const k=fault==="other-resource"?1:0, coding=fault==="other-coding"?1:0, v=0,t=tag(v,coding);
  const c={payload:0,requests:0,metadataRequests:0,validation:0,probes:0,failed:0,oracle:0,peakPayload:0,peakMetadata:0};
  const retained=arm==="C1"||arm==="C2"||arm==="D", unsafe=arm==="D";
  const cache=new Map(); let reason="",emitted=null, overlapDetected=false;
  function key(kr,cr,tr){return JSON.stringify([kr,cr,unsafe?64:tr,64])}
  function peak(){let p=0;const metadata=[];for(const [id,slots] of cache){c.probes+=64;p+=slots.filter(x=>x!==null).length;metadata.push({id,coverage:slots.map(x=>x===null?0:1).join("")})}c.peakPayload=Math.max(c.peakPayload,p);c.peakMetadata=Math.max(c.peakMetadata,JSON.stringify(metadata).length)}
  function meta(){c.requests++;c.metadataRequests++;c.validation+=3}
  function receive(kr,cr,lo,hi,full,phase){
   c.requests++; let vv=0, status=full?200:206, a=full?0:lo,b=full?63:hi,len=64;
   if(phase!=="seed"&&fault==="unavailable"){c.failed++;return {status:503,a:0,b:-1,len:0,t:null,body:[]}}
   if(phase!=="seed"&&fault==="mid-query-version"&&retained){vv=1;if(!full&&!unsafe){status=200;a=0;b=63}}
   if(phase==="first"&&fault==="ignored-range"&&!full){status=200;a=0;b=63}
   if(phase==="first"&&fault==="bad-offset"&&!full){a++;b++}
   if(phase==="first"&&fault==="bad-length"&&!full){len=63}
   let body=bytes(kr,vv,cr).slice(a,b+1);
   if(phase==="first"&&fault==="interrupted")body=body.slice(0,8);
   if(phase==="first"&&fault==="conflicting-overlap"&&retained&&a===8)body[0]^=1;
   if(phase!=="seed"&&fault==="dishonest-origin")body=body.map(x=>x^1);
   c.payload+=body.length;
   return {status,a,b,len,t:tag(vv,cr),body};
  }
  function check(r,lo,hi,expectedTag){
   c.validation+=7;
   if(r.status===200){if(r.a!==0||r.b!==63||r.len!==64||r.body.length!==64)return false}
   else if(r.status===206){if(r.a!==lo||r.b!==hi||r.len!==64||r.body.length!==hi-lo+1)return false}
   else return false;
   return expectedTag===null||r.t===expectedTag;
  }
  // Same first query [0,15] for each arm; cache seed is independently checked.
  if(retained)meta();
  const seed=receive(0,0,0,15,arm==="A","seed");if(!check(seed,0,15,retained?tag(0,0):null))throw Error("seed");
  c.oracle+=16;
  if(retained){const slots=Array(64).fill(null);for(let i=0;i<16;i++){slots[i]=seed.body[i];c.probes++}cache.set(key(0,0,tag(0,0)),slots);peak()}
  function fallback(){
   const r=receive(k,coding,0,63,true,"retry");if(check(r,0,63,retained&&!unsafe?t:null)){emitted=r.body.slice(0,32);reason="bounded-full-restart"}else{c.failed++;reason="refused-after-restart"}
  }
  if(!retained){
   const r=receive(k,coding,0,31,arm==="A","first");
   if(check(r,0,31,null)){emitted=r.body.slice(0,32);reason="direct"}else{c.failed++;fallback()}
  }else{
   meta();
   const id=key(k,coding,t);
   if(!cache.has(id))cache.set(id,Array(64).fill(null));
   const slots=cache.get(id);
   let lo=0;while(lo<32&&slots[lo]!==null){lo++;c.probes++}
   // Fault-only redundant request probes an overlapping span; normal arm fetches only holes.
   if(fault==="conflicting-overlap")lo=8;
   const r=receive(k,coding,lo,31,false,"first");
   if(!check(r,lo,31,unsafe?null:t)){c.failed++;fallback()}
   else if(r.status===200){emitted=r.body.slice(0,32);reason="full-replacement";cache.delete(id)}
   else{
    for(let i=lo;i<=31;i++){c.probes++;if(slots[i]!==null&&slots[i]!==r.body[i-lo])overlapDetected=true}
    if(overlapDetected&&!unsafe){c.failed++;cache.delete(id);fallback()}
    else{for(let i=lo;i<=31;i++){c.probes++;slots[i]=r.body[i-lo]}c.probes+=32;emitted=slots.slice(0,32);reason="assembled"}
   }
   peak();
  }
  const expected=Array.from({length:32},(_,i)=>(i*3+k*71+coding*37)%256);c.oracle+=32;
  const outcome=emitted===null?"refused":emitted.length===32&&expected.every((x,i)=>emitted[i]===x)?"exact":"wrong";
  const outOfContract=fault==="dishonest-origin";
  if(!unsafe&&!outOfContract&&outcome==="wrong")throw Error(`guarded mismatch ${fault}/${arm}`);
  rows.push({fault,arm,outOfContract,overlapDetected,reason,outcome,expected,emitted,...c});
 }
 const accounted=2048+rows.reduce((n,r)=>n+r.payload+r.requests+r.metadataRequests+r.validation+r.probes+r.failed+r.oracle+r.peakMetadata,0);
 if(accounted>60000)throw Error("reservation exceeded");
 return {reserved:60000,accounted,rows};
}
console.log(JSON.stringify(faultGroup(),null,2));
