function run(large,small,overlap,suffix,correction,pilot){
  let cost=0;const cap=10000000,charge=(n=1)=>{if(cost+n>cap)throw Error("logical cap");cost+=n};
  const abs=x=>x<0n?-x:x, key=r=>`${r.k}:${r.r}:${r.label}`;
  // Count digits by threshold tails, rather than disjoint signed digit bands.
  function digits(l,h){
    charge();const n=(h-l)/2n;if(n===0n)return 0n;
    const below=x=>{charge();if(x<=l)return 0n;if(x>=h)return n;return (x-l+1n)/2n};
    let sum=n+below(0n); // one digit per term, and negative signs
    const max=abs(l)>abs(h-2n)?abs(l):abs(h-2n);
    for(let p=10n;p<=max;p*=10n){charge();sum+=below(1n-p)+n-below(p)}
    return sum;
  }
  function price(iv){
    let n=0n,ds=0n;const previous=new Map();
    for(const row of iv){charge();const [s,l,h]=row.map(BigInt);
      if(l>=h||(h-l)%2n!==0n||s-2n*(h-2n)<=0n)throw Error("invalid interval");
      const group=`${s},${(l%2n+2n)%2n}`;let last=previous.get(group);
      if(last!==undefined&&l<=last)throw Error("overlapping, unordered or uncoalesced interval");
      previous.set(group,h);n+=(h-l)/2n;ds+=digits(l,h)+digits(s-h+2n,s-l+2n);
    }
    return {n,bytes:n?1n+4n*n+ds:2n};
  }
  const rows=[],failures=[],sm=new Map(suffix.rows.map(r=>[key(r),r])),pm=new Map(pilot.rows.map(r=>[key(r),r]));
  const fail=(row,reason)=>{failures.push({row,reason});return false};
  function push(row,iv,explicit,compact,priorCount,priorBytes,accepted,cohort){
    const before=cost,p=price(iv),serialized=JSON.stringify(iv).length;charge();
    if(serialized!==compact||p.n!==BigInt(priorCount)||p.bytes!==BigInt(priorBytes))return fail(row,"price/count/compact mismatch");
    if(explicit!==null){charge(explicit.length+1);if(BigInt(JSON.stringify(explicit).length)!==p.bytes)return fail(row,"explicit bytes mismatch");}
    const choice=!accepted?"none":p.bytes<=BigInt(compact)?"explicit":"compact";
    rows.push({row,cohort,accepted,count:String(p.n),explicitBytes:String(p.bytes),compactBytes:compact,choice,tie:accepted&&p.bytes===BigInt(compact),priceUnits:cost-before});
    return true;
  }
  let controls=0;
  // Test both sides of decimal transitions and zero, including parity offsets.
  for(let k=0;k<=6;k++)for(const sign of [-1n,1n])for(let offset=-5;offset<=5;offset++)for(let n=0;n<=12;n++){
    const l=sign*10n**BigInt(k)+BigInt(offset),h=l+2n*BigInt(n);let expected=0n;
    for(let x=l;x<h;x+=2n){charge();expected+=BigInt(String(x).length)}
    if(digits(l,h)!==expected){fail("control:"+[k,String(sign),offset,n],"digit mismatch");return {cost,controls,rows,failures}}
    controls++;
  }
  for(const r of large.rows){
    const q=pm.get(key(r));
    if(!q||q.accepted!==r.accepted||q.count!==r.count||q.compactBytes!==r.compactBytes){fail(key(r),"pilot row mismatch");break}
    if(!push(key(r),r.iv,null,r.compactBytes,r.count,q.explicitBytes,r.accepted,"large"))break;
    const p=rows.at(-1),known=r.explicit?.status==="executed"?r.explicit.bytes:sm.get(key(r))?.explicit?.bytes;
    if(known!==undefined&&BigInt(known)!==BigInt(p.explicitBytes)){fail(key(r),"prior materialized byte mismatch");break}
    p.priorMaterialized=known??null;
    // Compare old raw-chain preflight against exact output bytes, never infer heap or execute.
    p.oldModeledPayload=String(128n*(BigInt(r.raw)+BigInt(r.target.length))+4096n);
    p.oldOperationUpper=String(BigInt(r.target.length+3)*BigInt(r.raw)+BigInt(r.target.length)+3n*BigInt(r.count)+BigInt(r.residual.length)+16n);
    p.explicitPayloadFits128MiB=BigInt(p.explicitBytes)<=134217728n;
    p.oldModeledPayloadFits128MiB=BigInt(p.oldModeledPayload)<=134217728n;
  }
  if(!failures.length)for(const r of small.rows){if(!push(r.id,r.intervals,r.explicit,r.bytes.compact,r.explicit.length,r.bytes.explicit,r.accepted,"small"))break}
  if(!failures.length)for(let i=0;i<overlap.rows.length;i++){const r=overlap.rows[i];if(!push(String(i),r.intervals,r.explicit,r.bytes[1],r.explicit.length,r.bytes[0],r.accepted,"overlap"))break}
  const groups={};for(const r of rows){const g=groups[r.cohort]??={rows:0,positive:0,negative:0,explicit:0,compact:0,ties:0,priorMaterialized:0,oldMemoryRejectExactFits:0};g.rows++;if(r.accepted){g.positive++;g[r.choice]++;if(r.tie)g.ties++}else g.negative++;if(r.priorMaterialized!==undefined&&r.priorMaterialized!==null)g.priorMaterialized++;if(r.accepted&&r.explicitPayloadFits128MiB&&!r.oldModeledPayloadFits128MiB)g.oldMemoryRejectExactFits++}
  return {schema:"span-hybrid-price-checkpoint-v1",cost,cap,controls,groups,failures,rows,limitations:"Named units: digit threshold iterations, below counts, interval visits, explicit term visits, row serialization check. JSON internals, BigInt bit costs, small metadata and analysis unmetered. Inherited canonical certificates; prior formats differ (small numeric interval arrays, large decimal string arrays). Payload fit does not authorize materialization or imply heap fit."}
}
if(require.main===module){const fs=require('fs');const args=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));console.log(JSON.stringify(run(...args),null,2));}
