// Replay: node span-adaptive.js large-prefix.json
function runAdaptive(priorLedger){
  const cap=10000000, prior=priorLedger.resource.cost; let cost=prior;
  const charge=(n=1)=>{if(cost+n>cap)throw Error("resource cap");cost+=n};
  const pair=(a,b)=>a<=b?[a,b]:[b,a],key=(a,b)=>pair(a,b).join(","),parse=k=>k.split(",").map(BigInt);
  const toggle=(s,k)=>{charge();s.has(k)?s.delete(k):s.add(k)};
  const cmp=(a,b)=>{charge();return a<b?-1:a>b?1:0};
  const equal=(a,b)=>{if(a.size!==b.size)return false;for(const k of a){charge();if(!b.has(k))return false}return true};
  const js=x=>JSON.stringify(x,(_,v)=>typeof v==="bigint"?v.toString():v);
  function expand(row){let q=new Set;for(const [s,l,h] of row.iv.map(x=>x.map(BigInt)))for(let i=l;i<h;i+=2n){charge();toggle(q,key(i,s-i))}return q}
  function image(q){let out=new Set;for(const p of q){charge();const [a,b]=parse(p);for(const u of [-1n,1n])for(const v of [-1n,1n])toggle(out,key(a+u,b+v));for(const u of [-1n,1n])toggle(out,key(a+u,b+u))}return out}
  function matrix(row){
    const target=new Set(row.target),sites=row.target.flatMap(parse).sort(cmp);const lo=sites[0]+1n,hi=sites.at(-1)-1n;
    const cols=[];for(let a=lo;a<=hi;a++)for(let b=a+1n;b<=hi;b++){charge();cols.push(key(a,b))}
    const masks=new Map;for(let j=0;j<cols.length;j++){charge();const bit=1n<<BigInt(j);for(const k of image([cols[j]])){charge();masks.set(k,(masks.get(k)||0n)^bit)}}
    for(const k of target){charge();if(!masks.has(k))masks.set(k,0n)}
    const n=cols.length;charge(n*masks.size); // conservative explicit coefficient-slot charge even for bitset encoding
    const eq=[...masks].map(([k,m])=>{charge();return [m,target.has(k)?1:0]});let rank=0;const piv=[];
    for(let c=0;c<n;c++){charge();const bit=1n<<BigInt(c);let p=rank;while(p<eq.length){charge();if(eq[p][0]&bit)break;p++}if(p===eq.length)continue;[eq[p],eq[rank]]=[eq[rank],eq[p]];for(let j=0;j<eq.length;j++){charge();if(j!==rank&&(eq[j][0]&bit)){charge(2);eq[j][0]^=eq[rank][0];eq[j][1]^=eq[rank][1]}}piv.push(c);rank++}
    let ok=true;for(const [m,b] of eq){charge();if(!m&&b)ok=false}
    let q=new Set; if(ok)for(let i=0;i<rank;i++){charge();if(eq[i][1])toggle(q,cols[piv[i]])}
    if(ok!==row.accepted||rank!==n)throw Error("matrix classification/rank mismatch "+row.k+":"+row.r+":"+row.label);
    if(ok&&(!equal(q,expand(row))||!equal(image(q),target)))throw Error("matrix witness mismatch");
    return {columns:n,rows:eq.length,rank,accepted:ok,witnessCount:ok?q.size:null,slotCharge:n*masks.size};
  }
  function single(row){
    const q=expand(row);if(q.size!==1||row.count!=="1"||row.essential!=="2")throw Error("single footprint mismatch");
    const [a,b]=parse([...q][0]);const target=new Set(row.target);
    // Reconstruct from extremal target labels, without using compressed interval endpoints.
    const labels=row.target.flatMap(parse).sort(cmp),independent=key(labels[0]+1n,labels.at(-1)-1n);
    if(!q.has(independent)||!equal(image(q),target))throw Error("independent reconstruction mismatch");
    const foot=[...new Set([a,b])];const sites=[...new Set([a-1n,a+1n,b-1n,b+1n,...labels])].sort(cmp);
    if(sites.length>12)throw Error("unexpected footprint");
    let assignments=0,exerciseReads=0,defectReads=0;
    for(let mask=0;mask<(1<<sites.length);mask++){
      charge();const X=i=>{charge();defectReads++;const idx=sites.indexOf(i);if(idx<0)throw Error("undeclared input");return(mask>>idx)&1};
      const de=(X(a-1n)^X(a+1n))&(X(b-1n)^X(b+1n));
      const ed=(X(a-1n)&X(b-1n))^(X(a+1n)&X(b+1n));
      let want=0;for(const k of target){charge();const [u,v]=parse(k);want^=X(u)&X(v)}
      if((de^ed)!==want)throw Error("defect truth mismatch");assignments++;
    }
    // Actual exercise of selected sparse representation on every assignment of its essential sites.
    for(let mask=0;mask<4;mask++){charge();const X=i=>{charge();exerciseReads++;const idx=foot.indexOf(i);if(idx<0)throw Error("unexpected read");return(mask>>idx)&1};
      const got=X(a)&X(b);if(got!==Number(mask===3))throw Error("observer truth mismatch")}
    const explicitBytes=js([...q]).length;
    return {pair:[a,b],essentialSites:foot,defectSites:sites,defectAssignments:assignments,defectReads,observerAssignments:4,observerReads:exerciseReads,explicitBytes,compactBytes:row.compactBytes,raw:row.raw,rawPeelingLowerBound:row.raw,explicitSmaller:explicitBytes<row.compactBytes,selected:explicitBytes<=row.compactBytes?"explicit-pair":"compact-interval"};
  }
  const rows=[];
  for(const row of priorLedger.rows.filter(x=>x.k===4)){
    const before=cost;const result=matrix(row);rows.push({k:row.k,r:row.r,label:row.label,arm:"matrix",...result,cost:cost-before})
  }
  for(const row of priorLedger.rows.filter(x=>x.k>=16&&x.label==="same-center")){
    const before=cost;const result=single(row);rows.push({k:row.k,r:row.r,label:row.label,arm:"adaptive-single",...result,cost:cost-before})
  }
  const m=rows.filter(x=>x.arm==="matrix"),s=rows.filter(x=>x.arm==="adaptive-single");
  return {schema:"span-adaptive-checkpoint-v1",resource:{prior,cost,increment:cost-prior,cap,convention:"precharged named visits, toggles, GF2 coefficient slots and row XORs, comparisons, read calls; no JS internals, bit complexity, serialization, physical runtime or RSS"},rows,summary:{matrixRows:m.length,matrixPositive:m.filter(x=>x.accepted).length,matrixNegative:m.filter(x=>!x.accepted).length,fullRank:m.filter(x=>x.rank===x.columns).length,slotCharges:m.reduce((n,x)=>n+x.slotCharge,0),adaptiveRows:s.length,defectAssignments:s.reduce((n,x)=>n+x.defectAssignments,0),observerAssignments:s.reduce((n,x)=>n+x.observerAssignments,0),observerReads:s.reduce((n,x)=>n+x.observerReads,0),explicitSmaller:s.filter(x=>x.explicitSmaller).length,selectedExplicit:s.filter(x=>x.selected==="explicit-pair").length}};
}
const fs=require("node:fs");
console.log(JSON.stringify(runAdaptive(JSON.parse(fs.readFileSync(process.argv[2]||"large-prefix.json","utf8"))),(_,v)=>typeof v==="bigint"?v.toString():v,2));
