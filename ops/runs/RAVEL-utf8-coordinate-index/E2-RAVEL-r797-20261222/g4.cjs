function g4(){
 const out=[];let grand=0;
 for(const h of [4,16])for(const [mode,cap] of [["stationary-fixed",1],["switch-alternating",1],["switch-alternating",2]]){
  let n=0;const limit=h===4?10000:30000;const rows=[],costs={};let arm="fixture";const tick=(k,v=1)=>{if(n+v>limit)throw Error("group budget");n+=v;const c=costs[arm]??={};c[k]=(c[k]||0)+v};
  const docs=[],oracle=[];let status="complete";
  try{
   for(let v=0;v<2;v++){const b=[],p=[0];for(let s=0;s<64;s++){const w=(s+v)%2?4:1;const bytes=w===1?[65]:[240,159,152,128];tick("fixture_byte",w);b.push(...bytes);p.push(p[p.length-1]+w);tick("oracle_boundary");}docs.push(b);oracle.push(p);}
   const width=(b,i)=>{tick("lead");const x=b[i];let w,lo=128,hi=191;if(x<128)w=1;else if(x>=194&&x<=223)w=2;else if(x>=224&&x<=239){w=3;if(x===224)lo=160;if(x===237)hi=159;}else if(x>=240&&x<=244){w=4;if(x===240)lo=144;if(x===244)hi=143;}else return 0;tick("span");if(i+w>b.length)return 0;for(let j=1;j<w;j++){tick("continuation");if(b[i+j]<(j===1?lo:128)||b[i+j]>(j===1?hi:191))return 0;}return w;};
   const queries=[];for(let j=0;j<h;j++){let v=mode==="stationary-fixed"?0:j%2,d=mode==="stationary-fixed"||j%2===0?"b2s":"s2b",q=(j*13+1)%(d==="b2s"?161:65);if(j===h-2)q=999;const available=j!==h-1;tick("workload");const p=oracle[v];let want;if(!available)want=["unknown"];else if(d==="s2b")want=q>=p.length?["out-of-range"]:["ok",p[q]];else{tick("oracle_lookup",p.length);const s=p.indexOf(q);want=q>p[p.length-1]?["out-of-range"]:s<0?["nonboundary"]:["ok",s];}queries.push({v,d,q,available,want});}
   for(const k of [0,1,4,16]){arm=k===0?"scan":k===1?"dense":"sparse"+k;const cache=new Map();let peak=0,hits=0,misses=0;
    const build=(b)=>{let s=0,i=0;const p=[[0,0]];tick("index_write",2);while(i<b.length){const w=width(b,i);if(!w)throw Error("invalid fixture");i+=w;s++;tick("stride_test");if(s%k===0||i===b.length){p.push([s,i]);tick("index_write",2);}}let dense=null;if(k===1){dense=Array(b.length+1).fill(-1);tick("dense_init",dense.length);for(const [s,i] of p){dense[i]=s;tick("dense_write");}}return {p,dense,len:b.length};};
    for(const {v,d,q,available,want} of queries){tick("query");tick("metadata",4);let got;const axis=d==="s2b"?0:1,b=docs[v];
     if(!available)got=["unknown"];
     else if(k===0){let s=0,i=0,match=q===0?[0,0]:null;while(i<b.length){const w=width(b,i);if(!w)throw Error("invalid fixture");i+=w;s++;tick("boundary_check");if((axis===0?s:i)===q)match=[s,i];}tick("range_check");got=q>(axis===0?s:i)?["out-of-range"]:match?["ok",match[1-axis]]:["nonboundary"];}
     else{tick("cache_lookup");let ix=cache.get(v);if(ix){hits++;tick("cache_touch");cache.delete(v);cache.set(v,ix);}else{misses++;if(cache.size===cap){tick("invalidation");cache.delete(cache.keys().next().value);}ix=build(b);cache.set(v,ix);tick("cache_insert");}let bytes=0;for(const x of cache.values()){tick("retention_ledger");bytes+=8*x.p.length+4*(x.dense?.length||0)+12;}peak=Math.max(peak,bytes);const p=ix.p;tick("terminal_check",2);tick("range_check");if(q>p[p.length-1][axis])got=["out-of-range"];else if(k===1){tick("index_read");let x=axis===0?p[q][1]:ix.dense[q];got=x===-1?["nonboundary"]:["ok",x];}else{let lo=0,hi=p.length;while(lo<hi){tick("binary_compare");const m=(lo+hi)>>1;if(p[m][axis]<=q)lo=m+1;else hi=m;}tick("index_read");let [s,i]=p[lo-1];while((axis===0?s:i)<q){tick("rescan");i+=width(b,i);s++;}got=(axis===0?s:i)===q?["ok",axis===0?i:s]:["nonboundary"];}}
     tick("ledger_row");rows.push({arm,v,d,q,available,got,want});if(JSON.stringify(got)!==JSON.stringify(want))throw Error("discrepancy");
    }
    costs[arm].peak_encoded_bytes=peak;costs[arm].hits=hits;costs[arm].misses=misses;
   }
  }catch(e){status=e.message;}
  grand+=n;const totals={};for(const [a,c] of Object.entries(costs)){totals[a]={operations:Object.entries(c).filter(([k])=>!["peak_encoded_bytes","hits","misses"].includes(k)).reduce((s,[,v])=>s+v,0),peak_encoded_bytes:c.peak_encoded_bytes,hits:c.hits,misses:c.misses};}out.push({h,mode,cap,limit,status,n,totals,costs,rows});if(status!=="complete")return {grand,out,stopped:status};
 }
 return {grand,out,stopped:null};
}
console.log(JSON.stringify(g4()));
