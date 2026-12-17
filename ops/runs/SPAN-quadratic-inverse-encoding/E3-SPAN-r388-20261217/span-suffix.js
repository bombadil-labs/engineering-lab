function runSuffix(input) {
  const prior=3468452, cap=10000000, memoryCap=128*1024*1024;
  let cost=prior;
  const charge=(n=1)=>{if(cost+n>cap)throw Error("operation cap");cost+=n};
  const key=(a,b)=>a<=b?`${a},${b}`:`${b},${a}`;
  const parse=z=>z.split(",").map(BigInt);
  const toggle=(s,z)=>{charge();if(s.has(z))s.delete(z);else s.add(z)};
  const rows=[];let halted=false;
  for(const row of input.rows.filter(r=>r.explicit.status==="deferred"&&r.label!=="same-center")){
    const {k,r,label,target,accepted,iv,residual}=row;
    const raw=BigInt(row.raw), count=BigInt(row.count), initial=cost;
    // A residual token has at most one inward successor. Cancelled tokens cannot spawn
    // successors. Thus raw is an upper bound on peel iterations, not a lower bound.
    const upper=BigInt(target.length+3)*raw+BigInt(target.length)+3n*count+BigInt(residual.length)+16n;
    const modeledPayload=128n*(raw+BigInt(target.length))+4096n;
    const result={k,r,label,accepted,count:row.count,essential:row.essential,compactBytes:row.compactBytes,raw:row.raw,remaining:cap-cost,preflight:{upper:upper.toString(),modeledPayload:modeledPayload.toString()}};
    if(halted){rows.push({...result,explicit:{status:"not-executed-after-discrepancy"}});continue}
    charge();
    if(upper>BigInt(cap-cost)||modeledPayload>BigInt(memoryCap)){
      rows.push({...result,explicit:{status:"deferred-by-conservative-upper-guard",reason:upper>BigInt(cap-cost)?"operations":"payload"},cost:cost-initial});continue;
    }
    const start=cost, rem=new Set(target), q=new Set();let iterations=0;
    while(true){let best=null,gap=2n;for(const z of rem){charge();const [a,b]=parse(z);if(b-a>gap){best=z;gap=b-a}}
      if(best===null)break;
      const [a,b]=parse(best);toggle(q,key(a+1n,b-1n));toggle(rem,best);toggle(rem,key(a+2n,b-2n));iterations++;
      if(BigInt(iterations)>raw)throw Error("iteration bound failed");
    }
    const construction=cost-start, checkStart=cost;
    let ok=BigInt(q.size)===count&&rem.size===residual.length&&accepted===(rem.size===0);
    for(const z of residual){charge();if(!rem.has(z))ok=false}
    for(const [s0,l0,h0] of iv){const [s,l,h]=[s0,l0,h0].map(BigInt);for(let i=l;i<h;i+=2n){charge();if(!q.has(key(i,s-i)))ok=false}}
    let bytes=2;
    for(const z of q){charge();bytes+=JSON.stringify(z).length+1}
    if(q.size)bytes--;
    const validationAndSerialization=cost-checkStart;
    result.explicit={status:ok?"executed":"discrepancy",iterations,construction,validationAndSerialization,bytes,residual:[...rem],matches:ok};
    if(!ok){halted=true;rows.push({...result,cost:cost-initial});continue}
    if(!accepted){result.exercise={status:"not-realizable"}}
    else{
      // One fixed nonuniform sparse oracle assignment. Explicit and compact D, and
      // direct DE/ED coefficient expansion evaluated without allocating intervening sites.
      const exerciseUpper=11n*count+3n*BigInt(target.length)+16n;
      if(exerciseUpper>BigInt(cap-cost)){result.exercise={status:"deferred-by-upper-guard",upper:exerciseUpper.toString()}}
      else{
        const e0=cost;const X=i=>{charge();return Number(((i*i+17n*i+629n)^(i>>3n))&1n)};
        let explicit=0,compact=0,def=0,want=0;
        for(const z of q){charge();const [a,b]=parse(z);explicit^=X(a)&X(b)}
        const exerciseExplicit=cost-e0,c0=cost;
        for(const [s0,l0,h0] of iv){const [s,l,h]=[s0,l0,h0].map(BigInt);for(let i=l;i<h;i+=2n){charge();compact^=X(i)&X(s-i)}}
        const exerciseCompact=cost-c0,d0=cost;
        for(const z of q){charge();const [a,b]=parse(z);const al=X(a-1n),ar=X(a+1n),bl=X(b-1n),br=X(b+1n);def^=((al^ar)&(bl^br))^(al&bl)^(ar&br)}
        for(const z of target){charge();const [a,b]=parse(z);want^=X(a)&X(b)}
        const matches=explicit===compact&&def===want;
        result.exercise={status:matches?"executed":"discrepancy",assignments:1,explicit,compact,def,want,exerciseExplicit,exerciseCompact,defectValidation:cost-d0,explicitReads:2*q.size,compactReads:2*q.size};
        if(!matches)halted=true;
      }
    }
    rows.push({...result,cost:cost-initial});
  }
  const done=rows.filter(x=>x.explicit.status==="executed");
  return {schema:"span-suffix-v1",resource:{prior,cap,cost,increment:cost-prior,memoryCap,convention:"named scans, toggles, membership checks, serialization term visits, exercise terms and reads; no physical RSS, timing, bigint internal, dictionary, or JSON implementation pricing; 128 bytes per raw term modeled conservative payload, not a JS heap bound"},summary:{population:rows.length,matched:done.length,positive:done.filter(x=>x.accepted).length,negative:done.filter(x=>!x.accepted).length,exercised:done.filter(x=>x.exercise.status==="executed").length,exerciseDeferred:done.filter(x=>x.exercise.status==="deferred-by-upper-guard").length,explicitDeferred:rows.filter(x=>x.explicit.status==="deferred-by-conservative-upper-guard").length,discrepancy:halted,explicitSmaller:done.filter(x=>x.explicit.bytes<x.compactBytes).length,compactSmaller:done.filter(x=>x.explicit.bytes>x.compactBytes).length},rows};
}
console.log(JSON.stringify(runSuffix(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
