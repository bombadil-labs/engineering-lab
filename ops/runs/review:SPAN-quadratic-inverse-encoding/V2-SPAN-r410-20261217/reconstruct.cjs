function reconstruct() {
  const stats={toggle:0,sortCompare:0,sourceColumns:0,reduceSteps:0,explicitPairs:0,cutEvents:0,endpointChecks:0,truthAssignments:0,small:0,smallPositive:0,large:0,largePositive:0,largeNegative:0};
  const tick=(k,n=1)=>{stats[k]+=n; if(Object.values(stats).reduce((a,b)=>a+b,0)>2000000)throw Error("checkpoint cap")};
  const cmp=(a,b)=>{tick("sortCompare");return a<b?-1:a>b?1:0};
  const key=(a,b)=>a<=b?`${a},${b}`:`${b},${a}`;
  const pair=(k)=>k.split(",").map(BigInt);
  const toggle=(s,k)=>{tick("toggle");if(s.has(k))s.delete(k);else s.add(k)};
  const xor=(s,t)=>{for(const k of t)toggle(s,k);return s};
  const same=(a,b)=>a.size===b.size&&[...a].every(k=>b.has(k));
  const defect=(a,b)=>{const s=new Set();toggle(s,key(a-1n,b+1n));toggle(s,key(a+1n,b-1n));return s};
  const sourceImage=(s)=>{const z=new Set();for(const k of s){const [a,b]=pair(k);if(a===b)continue;xor(z,defect(a,b))}return z};
  // Independent cut parity on gap-depth rays. A segment [lo,hi] stores child-node gaps, stride four.
  function cutCertificate(target){
    const rays=new Map(), residual=new Set();
    for(const k of target){const [a,b]=pair(k),s=a+b,d=b-a;if(d<=2n){toggle(residual,k);continue}const id=`${s}:${d%4n}`;if(!rays.has(id))rays.set(id,[]);rays.get(id).push(d);tick("cutEvents")}
    const seg=[];
    for(const [id,ds] of rays){const [s,r]=id.split(":").map(BigInt);const base=r===0n?4n:r===1n?5n:r===2n?6n:3n;
      ds.sort((a,b)=>cmp(b,a));let i=0;
      for(;i+1<ds.length;i+=2){if(ds[i]>ds[i+1])seg.push({s,lo:ds[i+1]+4n,hi:ds[i]})}
      if(i<ds.length){seg.push({s,lo:base,hi:ds[i]});let d=base-4n;if(d<0n)d=-d;toggle(residual,key((s-d)/2n,(s+d)/2n))}
    }
    return {seg,residual};
  }
  function boundary(cert){const out=new Set(cert.residual);for(const {s,lo,hi} of cert.seg){
    if(lo<3n||hi<lo||(hi-lo)%4n!==0n||(s-hi)%2n!==0n)throw Error("bad segment");
    const d=lo-4n<0n?4n-lo:lo-4n;
    toggle(out,key((s-hi)/2n,(s+hi)/2n));toggle(out,key((s-d)/2n,(s+d)/2n));tick("endpointChecks",2);
  }return out}
  function expand(cert){const out=new Set();for(const {s,lo,hi} of cert.seg)for(let d=lo;d<=hi;d+=4n){const a=(s-d)/2n+1n,b=(s+d)/2n-1n;toggle(out,key(a,b));tick("explicitPairs")}return out}
  function matrixMembership(t){
    if(!t.size)return true;
    const indices=[...t].flatMap(pair).sort(cmp),lo=indices[0]+1n,hi=indices[indices.length-1]-1n;
    // Column elimination over exact output monomial keys, not peeling.
    const pivots=new Map();
    const pivot=(s)=>[...s].sort()[0];
    const reduce=(s)=>{while(s.size){const k=pivot(s);if(!pivots.has(k))break;xor(s,pivots.get(k));tick("reduceSteps")}return s};
    for(let a=lo;a<=hi;a++)for(let b=a+1n;b<=hi;b++){tick("sourceColumns");const z=reduce(defect(a,b));if(z.size)pivots.set(pivot(z),z)}
    return reduce(new Set(t)).size===0;
  }
  // Independently verify mixed-term identity by direct DE and ED truth values, including collision/reversal.
  for(let a=-2n;a<=2n;a++)for(let b=a+1n;b<=4n;b++){
    const vars=[...new Set([a-1n,a+1n,b-1n,b+1n])];for(let mask=0;mask<2**vars.length;mask++){
      const x=i=>(mask>>vars.indexOf(i))&1;
      const de=(x(a-1n)^x(a+1n))&(x(b-1n)^x(b+1n));
      const ed=(x(a-1n)&x(b-1n))^(x(a+1n)&x(b+1n));
      const val=[...defect(a,b)].reduce((v,k)=>{const [u,w]=pair(k);return v^(x(u)&x(w))},0);
      if((de^ed)!==val)throw Error("direct truth mismatch");tick("truthAssignments");
    }
  }
  const checkSmall=(t)=>{const c=cutCertificate(t);if(!same(boundary(c),t))throw Error("small boundary");if(!same(xor(sourceImage(expand(c)),c.residual),t))throw Error("small expansion");const yes=c.residual.size===0;if(matrixMembership(t)!==yes)throw Error("matrix disagreement");tick("small");if(yes)tick("smallPositive")};
  checkSmall(new Set());checkSmall(new Set(["0,0"]));
  for(let d=1n;d<=12n;d++){const t=new Set([key(0n,d)]);checkSmall(t);if(d>=3n){const c=cutCertificate(t);checkSmall(xor(new Set(t),c.residual))}}
  const src=[];for(let a=-3n;a<=3n;a++)for(let b=a+1n;b<=3n;b++)src.push(defect(a,b));
  for(let i=0;i<src.length;i++){checkSmall(src[i]);checkSmall(xor(new Set(src[i]),new Set(["0,0"])));for(let j=i+1;j<src.length;j++){const t=xor(new Set(src[i]),src[j]);checkSmall(t);checkSmall(xor(new Set(t),new Set(["0,0"])));}}
  const translate=(t,h)=>new Set([...t].map(k=>{const [a,b]=pair(k);return key(a+h,b+h)}));
  const positive=(d)=>{const t=new Set([key(0n,d)]);return xor(t,cutCertificate(t).residual)};
  const cardinality=c=>c.seg.reduce((n,x)=>n+(x.hi-x.lo)/4n+1n,0n);
  let extreme=null;
  for(const k of [4,8,12,16,20,32,64,128,256])for(let r=0n;r<4n;r++){
    const d=(1n<<BigInt(k))+r,p=positive(d),n=new Set([key(0n,d)]),p2=translate(positive(d-4n),2n);
    const cases=[[p,true],[n,false],[xor(new Set(p),p2),true],[xor(new Set(p),translate(p2,1n)),true],[translate(p,-d),true],[translate(n,-d),false]];
    for(let i=0;i<cases.length;i++){const [t,want]=cases[i],c=cutCertificate(t);if(!same(boundary(c),t)||(c.residual.size===0)!==want)throw Error("large mismatch");if(i===2&&cardinality(c)!==1n)throw Error("same ray cancellation");tick("large");tick(want?"largePositive":"largeNegative");if(k===256&&r===0n&&i===0)extreme={gap:d.toString(),sourcePairs:cardinality(c).toString(),segments:c.seg.length,certificate:JSON.stringify(c.seg,(_,v)=>typeof v==="bigint"?v.toString():v),explicitReadSites:(2n*cardinality(c)).toString()};
    }
  }
  const costExample={singlePairExplicit:JSON.stringify([["1","2"]]).length,segmentEncoding:JSON.stringify([{s:"3",lo:"3",hi:"3"}]).length};
  return {stats,extreme,costExample,smallNegative:stats.small-stats.smallPositive,limitations:["Small cases include duplicates intentionally; independent population, not author row replay.","Large positive/negative construction uses cut residual; separate direct boundary and small GF2 matrix are checks, not independent generation of large labels.","Logical counters are selected instrumented operations, not physical time or complete allocator measurements.","No large explicit expansion or arbitrary-input exercise performed."]};
}
console.log(JSON.stringify(reconstruct(), null, 2));
