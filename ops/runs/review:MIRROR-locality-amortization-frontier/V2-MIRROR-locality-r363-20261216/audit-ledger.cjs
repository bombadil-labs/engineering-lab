// Independent ledger audit; Node: node audit-ledger.cjs lift-prefix.json conjugate-prefix.json coupled-n64.json elementary-k1-n64.json
function audit(a,b,logs){
 let checks=0;const assert=(x,y,label)=>{checks++;if(JSON.stringify(x)!==JSON.stringify(y))throw Error(label+" "+JSON.stringify(x)+" != "+JSON.stringify(y))};
 const sum=o=>Object.values(o).reduce((x,y)=>x+y,0),add=(o,p,m=1)=>{for(const[k,v]of Object.entries(p))o[k]=(o[k]||0)+m*v;return o};
 const fields=["laurent_exponent_add","laurent_read","laurent_field_mul","laurent_field_add","laurent_zero_test","laurent_write_or_delete"];
 const execFields=["wrap","read","field_mul","field_add"];
 const matrix=M=>M.flatMap((row,i)=>row.flatMap((p,j)=>Object.entries(p).map(([k,c])=>[i,j,+k,c])));
 const identity=[[0,0,0,1],[1,1,0,1],[2,2,0,1]];
 const key=([i,j,k])=>`${i}:${j}:${k}`;
 const dict=M=>new Map(M.map(x=>[key(x),x[3]]));
 const mul=(A,B)=>{let c=new Map(),p=0;for(const[i,j,k,v]of A)for(const[l,m,q,w]of B)if(j===l){p++;let h=key([i,m,k+q]);c.set(h,((c.get(h)||0)+v*w)%5)}return {p,m:new Map([...c].filter(([k,v])=>v))}};
 const guard=(A,B,C,D)=>{let x=mul(A,B),y=C?mul(C,D):{p:0,m:dict(identity)};let keys=new Set([...x.m.keys(),...y.m.keys()]);for(const k of keys)assert(x.m.get(k)||0,y.m.get(k)||0,"guard");return {...Object.fromEntries(fields.map(k=>[k,x.p+y.p])),laurent_equal:keys.size}};
 const compareCounters=(x,y,l)=>{for(const k of new Set([...Object.keys(x),...Object.keys(y)]))assert(x[k]||0,y[k]||0,l+" "+k)};
 const res=[];
 for(const log of logs){let n=log.n,N=3*n,f=[...a.result,...b.result].find(f=>f.name===log.name),F=matrix(f.F),I=matrix(f.Fi),basic=add(guard(F,I),guard(I,F)),setup={},all={};
  const arms=[{label:"direct",modes:["direct"],mat:[I]}];
  for(const mode of ["weak","strong"]){const m=f[mode];if(!m?.first)continue;const w=m.first,v=m.bounded.selected,opts=v.Hcost.weight<w.Hcost.weight?[["first",w],["effective",v]]:[["first/effective",w]];for(const [label,q]of opts){const H=matrix(q.H),Hi=matrix(q.Hi);const match=arms.find(x=>x.H&&JSON.stringify(x.H)===JSON.stringify(H)&&JSON.stringify(x.Hi)===JSON.stringify(Hi));if(match)match.modes.push(mode+"-"+label);else arms.push({label:mode+"-"+label,modes:[mode+"-"+label],H,Hi,mat:[Hi,F,H]})}}
  const setupCost=(arm)=>{let c={...basic};if(arm.H){add(c,guard(arm.H,arm.Hi));add(c,guard(arm.Hi,arm.H));add(c,guard(arm.H,F,I,arm.H));if(arm.modes.some(x=>x.startsWith("strong")))add(c,guard(arm.H,arm.H))}
    const w=arm.mat.reduce((s,M)=>s+M.length,0);add(c,{coefficient_setup:w,radius_inspect:w,eligibility_test:5});return c};
  let oracle={...basic};add(oracle,{coefficient_setup:F.length+I.length,radius_inspect:F.length+I.length});compareCounters(oracle,log.setup.oracle.counts,"oracle");assert(sum(oracle),log.setup.oracle.cost,"oracle cost");add(all,oracle);
  for(const arm of arms){let c=setupCost(arm),s=log.setup[arm.label],radius=Math.max(...arm.mat.flat().map(x=>Math.abs(x[2])));setup[arm.label]=c;compareCounters(c,s.counts,"setup");assert(sum(c),s.cost,"setup cost");assert(radius,s.radius,"radius");assert(arm.mat.map(x=>x.length),s.weights,"weights");assert(arm.modes,s.modes,"modes");for(const cap of [1,2,5,17,"unrestricted"]){let ok=cap==="unrestricted"||radius<=cap;assert(s.eligibility[cap],{inverse_capable:ok,forward_distinct:ok&&!!arm.H,forward_same:ok&&arm.modes.some(x=>x.startsWith("strong"))},"eligibility")}add(all,c)}
  let rowTotals=[],warm={},partialCost=0,partialRemainder=0;
  const meter=(M,t=1)=>({...Object.fromEntries(execFields.map(k=>[k,n*M.length*t])),write:N*t});
  const armMeter=(arm,t)=>arm.H?add(add(meter(arm.Hi),meter(F,t)),meter(arm.H)):meter(I,t);
  const rowBase=(r)=>{let c={input_write:N};if(r.kind==="seed1")add(c,{rng_shift_xor:6*N,rng_mod:N});assert(sum(c),r.input,"input");const or=meter(I,r.t),round=add(meter(F,r.t),{equality:N});assert(sum(or),r.oracle,"oracle");assert(sum(round),r.roundtrip,"roundtrip");add(c,or);add(c,round);return c};
  for(const r of [...log.rows,...(log.partial?[log.partial]:[])]){let c=rowBase(r);for(const arm of arms){let q=r.arms[arm.label];if(!q)break;let em=armMeter(arm,r.t),sc=setup[arm.label],cost=sum(em);for(const k of ["warm_execution","cold_execution","predicted"])assert(cost,q[k],k);assert(sum(sc),q.cold_setup,"cold setup");assert(2*N,q.comparison,"comparison");add(c,em,2);add(c,sc);add(c,{equality:2*N});if(r!==log.partial)warm[arm.label]=(warm[arm.label]||0)+cost}
   if(r!==log.partial){compareCounters(c,r.counts,"row");assert(sum(c),r.charged,"row total");rowTotals.push(sum(c));add(all,c)}
   else {partialCost=sum(c);add(all,c);partialRemainder=log.cap-log.prior-sum(all);let arm=arms.find(arm=>!r.arms[arm.label]);assert(log.cursor.phase,arm.label+" warm","partial phase");let left=partialRemainder;const step=M=>{for(let i=0;i<3;i++)for(let s=0;s<n;s++){for(const term of M.filter(x=>x[0]===i))for(const k of execFields){if(!left)return false;add(all,{[k]:1});left--}if(!left)return false;add(all,{write:1});left--}return true};let seq=arm.H?[arm.Hi,...Array(r.t).fill(F),arm.H]:Array(r.t).fill(I);for(const M of seq)if(!step(M))break;assert(left,0,"partial consumed");assert(partialRemainder<sum(armMeter(arm,r.t)),true,"partial bounded")}
  }compareCounters(all,log.counts,"aggregate");assert(log.prior+sum(all),log.charged,"cumulative");res.push({name:log.name,rows:rowTotals.length,setup:sum(oracle)+Object.values(setup).reduce((s,c)=>s+sum(c),0),complete:rowTotals.reduce((s,c)=>s+c,0),partial:partialCost+partialRemainder,partialCompletedComponents:partialCost,partialInterruptedWarm:partialRemainder,warm,charged:log.charged,firstColdCrossovers:arms.filter(x=>x.H).map(arm=>({arm:arm.label,crossover:[...new Set(log.rows.map(r=>r.t))].find(t=>sum(armMeter(arm,t))+sum(setup[arm.label])<sum(meter(I,t))+sum(setup.direct))??null}))})}
 return {checks,results:res}
}
const fs=require('fs');const [a,b,c,d]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));console.log(JSON.stringify(audit(a,b,[c,d]),null,2));
