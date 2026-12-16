// Run: node reconstruct.cjs lift-prefix.json conjugate-prefix.json
const fs=require("node:fs");
function reconstruct(lift,conjugate){
  const fixtures=[...lift.result,...conjugate.result], names=["coupled","elementary-k1","elementary-k4","elementary-k16","block1","block4+2z"],mod=x=>((x%5)+5)%5;
  let evalVisits=0, coefficientProducts=0, exactChecks=0, comparisons=0, rows=0;
  const normalize=M=>M.map(row=>row.map(p=>Object.fromEntries(Object.entries(p).filter(([e,v])=>mod(v)!==0).sort((a,b)=>Number(a[0])-Number(b[0])).map(([e,v])=>[e,mod(v)]))));
  const eq=(a,b)=>JSON.stringify(normalize(a))===JSON.stringify(normalize(b));
  const I=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>i===j?{0:1}:{}));
  const mul=(a,b)=>Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>{const p={};for(let k=0;k<3;k++)for(const [e,v] of Object.entries(a[i][k]))for(const [f,w] of Object.entries(b[k][j])){coefficientProducts++;const g=+e+ +f;p[g]=mod((p[g]||0)+v*w)}return p}));
  const check=(a,b)=>{exactChecks++;if(!eq(a,b))throw Error("Laurent guard failed")};
  const metrics=M=>{const es=M.flat().flatMap(p=>Object.keys(p).filter(e=>mod(p[e])!==0).map(Number));return {w:es.length,r:Math.max(0,...es.map(Math.abs))}};
  const n=64, state=()=>{let s=1;return Array.from({length:3},()=>Array.from({length:n},()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%5}))};
  const apply=(M,x)=>{const m=metrics(M);const charge=n*(4*m.w+3);if(evalVisits+charge>9500000)throw Error("review cap");evalVisits+=charge;return M.map(row=>Array.from({length:n},(_,i)=>{let y=0;for(let j=0;j<3;j++)for(const [e,c] of Object.entries(row[j]))y=mod(y+c*x[j][((i-Number(e))%n+n)%n]);return y}))};
  const rep=(M,x,t)=>{for(let i=0;i<t;i++)x=apply(M,x);return x};
  const same=(a,b)=>{comparisons++;if(JSON.stringify(a)!==JSON.stringify(b))throw Error("cyclic mismatch")};
  const result=[];
  for(const name of names){const f=fixtures.find(q=>q.name===name),F=f.F,Fi=f.Fi;check(mul(F,Fi),I);check(mul(Fi,F),I);
    const arms=[];for(const kind of ["weak","strong"]){const group=f[kind];if(group.absent)continue;const first=group.first, sel=group.bounded.selected;
      for(const [label,a] of [["first",first],["effective",metrics(sel.H).w<metrics(first.H).w?sel:first]]){if(arms.some(z=>eq(z.H,a.H)&&eq(z.Hi,a.Hi)&&z.kind===kind))continue;check(mul(a.H,F),mul(Fi,a.H));check(mul(a.H,a.Hi),I);check(mul(a.Hi,a.H),I);if(kind==="strong")check(mul(a.H,a.H),I);arms.push({kind,label,H:a.H,Hi:a.Hi,h:metrics(a.H),hi:metrics(a.Hi)})}}
    const fw=metrics(F),iv=metrics(Fi), cost=m=>4*m.w+3, x=state(), armRows=[];
    for(const a of arms){const setup=cost(a.h)+cost(a.hi), slope=cost(iv)-cost(fw);armRows.push({kind:a.kind,label:a.label,h:a.h,hi:a.hi,minStrictWarmSteps:slope>0?Math.floor(setup/slope)+1:null,requiredRadius:Math.max(fw.r,a.h.r,a.hi.r),capEligibility:[1,2,5,17].map(c=>Math.max(fw.r,a.h.r,a.hi.r)<=c),warmDifferences:[13,14,17,18].map(t=>n*(setup-t*slope))})}
    for(const t of [13,14,17,18]){const before=evalVisits,y=rep(Fi,x,t);if(evalVisits-before!==n*t*cost(iv))throw Error("direct charge mismatch");same(rep(F,y,t),x);
      for(const a of arms){const v0=evalVisits,z=apply(a.Hi,rep(F,apply(a.H,x),t));same(z,y);if(evalVisits-v0!==n*(cost(a.h)+t*cost(fw)+cost(a.hi)))throw Error("arm charge mismatch")}rows++}
    result.push({name,forward:fw,direct:iv,directCapEligibility:[1,2,5,17].map(c=>iv.r<=c),arms:armRows});
  }
  return {rows,exactChecks,comparisons,evalVisits,coefficientProducts,result,limitations:"Reconstructed from immutable ancestor stencils; no target implementation/result used. One seed per fixture/horizon, N64. Per-evaluation named proxy and Laurent coefficient products separate; not total setup, memory or physical timing."}
}
console.log(JSON.stringify(reconstruct(...process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,"utf8")))),null,2));
