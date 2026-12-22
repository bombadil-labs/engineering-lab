function group0(){
 const intervals=[[0,15],[16,31],[0,31],[32,63],[0,63]], keys=["a","b"];
 const origin=Object.fromEntries(keys.map((k,ki)=>[k,Array.from({length:64},(_,i)=>(i*3+ki*71)%256)]));
 const output=[];
 for(const arm of ["A","B","C1","C2","D"]){
  const cache={};const c={payload:0,requests:0,metadataRequests:0,probes:0,validation:0,evictions:0,oracle:0,failed:0,peakPayload:0,peakMetadata:0,exact:0,wrong:0};const rows=[];
  function fetch(k,l,h){c.requests++;c.payload+=h-l+1;return {status:206,lo:l,hi:h,len:64,tag:'"v0-identity"',bytes:origin[k].slice(l,h+1)}}
  for(let q=0;q<10;q++){
   const k=keys[q%2], [l,h]=intervals[q%5];const before={payload:c.payload,requests:c.requests};let out;
   if(arm==="A"){c.requests++;c.payload+=64;c.validation+=2;out=origin[k].slice(l,h+1)}
   else if(arm==="B"){const r=fetch(k,l,h);c.validation+=5;if(r.status!==206||r.lo!==l||r.hi!==h||r.len!==64||r.bytes.length!==h-l+1)throw Error("range");out=r.bytes}
   else {
    c.requests++;c.metadataRequests++;c.validation+=3;
    const tag='"v0-identity"', key=JSON.stringify([k,"identity",arm==="D"?"64":tag,64]);
    if(!cache[key])cache[key]={resource:k,coding:"identity",tag:arm==="D"?null:tag,len:64,slots:Array(64).fill(null)};
    const e=cache[key];
    let i=l;
    while(i<=h){c.probes++;if(e.slots[i]!==null){i++;continue}
     let j=i;while(j<h){c.probes++;if(e.slots[j+1]!==null)break;j++}
     const r=fetch(k,i,j);c.validation+=6;
     if(r.status!==206||r.lo!==i||r.hi!==j||r.len!==64||r.bytes.length!==j-i+1||(arm!=="D"&&r.tag!==tag))throw Error("range or validator");
     for(let z=i;z<=j;z++){c.probes++;if(e.slots[z]!==null&&e.slots[z]!==r.bytes[z-i])throw Error("overlap");e.slots[z]=r.bytes[z-i]}
     i=j+1;
    }
    out=e.slots.slice(l,h+1);c.probes+=out.length;
    const entries=Object.values(cache);
    const count=entries.reduce((n,x)=>n+x.slots.filter(v=>v!==null).length,0);
    const metadata=JSON.stringify(entries.map(({slots,...m})=>({...m,coverage:slots.map(v=>v===null?0:1).join("")}))).length;
    c.probes+=entries.length*128; // payload count and coverage bitmap encoding
    c.peakPayload=Math.max(c.peakPayload,count);c.peakMetadata=Math.max(c.peakMetadata,metadata);
   }
   const expected=origin[k].slice(l,h+1);c.oracle+=expected.length;const ok=out.length===expected.length&&expected.every((v,i)=>v===out[i]);if(ok)c.exact++;else c.wrong++;
   rows.push({q,k,l,h,payload:c.payload-before.payload,requests:c.requests-before.requests,ok});
  }
  output.push({arm,...c,rows});
 }
 const accounted=128+output.reduce((n,x)=>n+x.payload+x.requests+x.probes+x.validation+x.evictions+x.oracle+x.failed,0);
 return {group:"constant strong identity",accounted,reserved:40000,output};
}
console.log(JSON.stringify(group0(),null,2));
