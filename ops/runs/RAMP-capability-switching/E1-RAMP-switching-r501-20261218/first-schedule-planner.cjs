"use strict";
const fs=require("node:fs");
function experiment(d){
 const cap=200000, widthCap=8192, count={}, widths={};let total=0, width=0,maxBits=0;
 const bits=x=>Number.isSafeInteger(x)?Math.abs(x).toString(2).length:0;
 function tick(k,...xs){if(total>=cap)throw Error("planner cap");let w=0;for(const x of xs){let b=bits(x);if(b>widthCap)throw Error("operand bound");w+=b;maxBits=Math.max(maxBits,b)}total++;width+=w;count[k]=(count[k]||0)+1;widths[k]=(widths[k]||0)+w}
 function out(k,x){const b=bits(x);width+=b;widths[k]+=b;maxBits=Math.max(maxBits,b);return x}
 function add(a,b){if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||Math.max(Math.abs(a),Math.abs(b))>Number.MAX_SAFE_INTEGER/2)throw Error("unsafe add");tick("add",a,b);return out("add",a+b)}
 function lt(a,b){tick("compare",a,b);return a<b}
 function eq(a,b){tick("compare",a,b);return a===b}
 function get(a,i){tick("index-read",i);return out("index-read",a[i])}
 function put(a,i,v){tick("index-write",i,v);a[i]=v}
 function guard(ok,msg){tick("branch");if(!ok)throw Error(msg)}
 function cost(){return {units:total,width}}
 function delta(a,b){return {units:b.units-a.units,width:b.width-a.width}}
 const kinds=["direct","prefix","fenwick"];guard(d.N===16&&d.order.join("")==="SESE"&&d.cursor===128&&d.queries===288&&d.coeffChecks===672,"wrong matrix");
 const scenarios=[];
 for(const tariff of ["units","width"])for(const verified of [true,false]){
  const start=cost();
  const getCost=(r)=>{const a=get(r.service,tariff),b=get(r.verify,tariff);guard(Number.isSafeInteger(a)&&a>=0&&Number.isSafeInteger(b)&&b>=0,"cost invalid");return verified?add(a,b):a};
  const C=[],S=[],T=[];
  for(const k of kinds){const x=d.cold.find(a=>a.kind===k);guard(!!x,"cold missing");put(C,k,getCost(x))}
  for(let p=0;p<4;p++){S[p]={};T[p]={};for(const k of kinds){const a=d.service[p].arms.find(a=>a.kind===k);guard(!!a,"service missing");put(S[p],k,getCost(a));T[p][k]={};if(p)for(const j of kinds){const e=d.matrix[p].find(e=>e.from===k&&e.to===j);guard(!!e,"edge missing");if(k===j)guard(e.service.units===0&&e.service.width===0,"nonzero stay");put(T[p][k],j,getCost(e))}}}
  const prepared=cost();
  // Dynamic programming, one transition per phase boundary. No metric assumption.
  let row={},history=[];
  for(const k of kinds)put(row,k,{v:add(get(C,k),get(S[0],k)),path:[k]});
  history.push(row);
  for(let p=1;p<4;p++){const next={};for(const k of kinds){let best=null;for(const j of kinds){const previous=get(row,j),v=add(add(previous.v,get(T[p][j],k)),get(S[p],k));if(best===null||lt(v,best.v))best={v,path:[...previous.path,k]}}put(next,k,best)}row=next;history.push(row)}
  let dp=null;for(const k of kinds){const q=get(row,k);if(dp===null||lt(q.v,dp.v))dp=q}
  const dpDone=cost();
  // Exhaustive independent objective traversal on raw ledger, not DP tables.
  function route(path){let cold=0,service=0,conversion=0,verification=0;
    const first=d.cold.find(r=>r.kind===path[0]);cold=add(cold,get(first.service,tariff));verification=add(verification,get(first.verify,tariff));
    for(let p=0;p<4;p++){const a=d.service[p].arms.find(r=>r.kind===path[p]);service=add(service,get(a.service,tariff));verification=add(verification,get(a.verify,tariff));if(p){const e=d.matrix[p].find(e=>e.from===path[p-1]&&e.to===path[p]);conversion=add(conversion,get(e.service,tariff));verification=add(verification,get(e.verify,tariff));}}
    const subtotal=add(add(cold,service),conversion),full=add(subtotal,verification);
    return {path,cold,service,conversion,verification,subtotal,full,v:verified?full:subtotal};
  }
  let best=null,optimal=[],routes=[];
  for(const a of kinds)for(const b of kinds)for(const c of kinds)for(const e of kinds){const q=route([a,b,c,e]);routes.push(q);if(best===null||lt(q.v,best.v)){best=q;optimal=[q.path]}else if(eq(q.v,best.v))optimal.push(q.path)}
  guard(routes.length===81&&eq(best.v,dp.v)&&optimal.some(p=>p.join(",")===dp.path.join(",")),"DP enumeration disagreement");
  const fixed=routes.filter(r=>r.path.every(k=>k===r.path[0]));
  const winning=routes.find(r=>r.path.join(",")===dp.path.join(","));
  const alternative=routes.filter(r=>!r.path.every(k=>k===r.path[0])).reduce((a,b)=>lt(b.v,a.v)?b:a);
  scenarios.push({tariff,verified,dp,winning,fixed,bestSwitching:alternative,optimal,history,routes,planning:{prepare:delta(start,prepared),dp:delta(prepared,dpDone),enumerationAndCheck:delta(dpDone,cost())}});
 }
 return {N:d.N,order:d.order,cap,total,totalWidth:width,maxBits,count,widths,scenarios,limitations:"Logical planner arithmetic/comparison and explicit accesses metered, not JS iteration, find predicate, array/path/object allocation, JSON and instrumentation; string-key access charged one unit, zero integer width. No actual switched replay or causal estimator. Same per-phase and entry verification for all routes, including stays; harness-wide preflight/event generation/cross-arm checks excluded from route costs, counted in inherited experiment total."};
}
console.log(JSON.stringify(experiment(JSON.parse(fs.readFileSync(process.argv[2]||"FIRST-SCHEDULE-MATRIX.json","utf8"))),null,2));
