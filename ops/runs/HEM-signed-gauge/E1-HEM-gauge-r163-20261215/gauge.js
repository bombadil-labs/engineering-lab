"use strict";
function experiment(){
 const cap=20000000;let count=0;const tick=(n=1)=>{count+=n;if(count>cap)throw Error("combined ceiling")};
 const keys=["initialBranches","leaves","fallbackNodes","cancellations","parallelReductions","perFactorConflicts","aggregateConflicts","diagnosticVisits","gaugeVisits","aggregationVisits","selectionWork","factorVisits","vertices","arcs","scans","augmentations","pathVisits","certificateVisits","replayVisits","leafWrites","bestWrites"];
 const ledger=()=>Object.fromEntries(keys.map(k=>[k,0]));
 function add(l,k,n=1){l[k]+=n;tick(n)}
 function fixture(n,k,mode){let rows=[];for(let i=0;i<n-1;i++)rows.push({vars:[i,i+1],w:1+i%3,hard:mode==="all"||((mode==="pair"||mode==="both")&&i%2===0)});for(let i=0;i<n;i++)rows.push({vars:[i],w:1+(i+1)%3,hard:mode==="all"});let s=17+n*100+k;for(let j=0;j<k;j++){let a=new Set();while(a.size<3){tick();s=(Math.imul(1664525,s)+1013904223)>>>0;a.add(s%n);}rows.push({vars:[...a].sort((a,b)=>a-b),w:1+j%3,hard:mode==="all"||((mode==="triple"||mode==="both")&&j%2===0)});}return rows;}
 function replay(rows,x,l){let cost=0,hard=0,writes=0;for(const r of rows){let p=0;for(const v of r.vars){if(l)add(l,"replayVisits");else tick();p^=x>>v&1;}if(p){writes++;if(r.hard)hard++;else cost+=r.w;}}return {cost,hard,writes};}
 function boundary(n,rows,mandatory,h,l){let fixed=mandatory?1:0,triples=rows.filter(r=>r.vars.length===3);while(true){let scores=Array(n).fill(0);for(const r of triples){let c=0;for(const v of r.vars){add(l,"selectionWork");c+=fixed>>v&1;}if(c<h)for(const v of r.vars){add(l,"selectionWork");if(!(fixed>>v&1))scores[v]++;}}let best=0;for(let v=0;v<n;v++){add(l,"selectionWork");if(scores[v]>scores[best])best=v;}if(!scores[best])break;fixed|=1<<best;}return fixed;}
 function gauge(n,edges,l,key){
  let adj=Array.from({length:n},()=>[]),g=Array(n).fill(-1),parent=Array(n).fill(null);
  for(const [u,v,c] of edges){add(l,key,2);adj[u].push([v,c]);adj[v].push([u,c]);}
  for(const a of adj)a.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  for(let root=0;root<n;root++){add(l,key);if(g[root]>=0)continue;g[root]=0;let q=[root];for(let i=0;i<q.length;i++){let u=q[i];for(const [v,c] of adj[u]){add(l,key);if(g[v]<0){g[v]=g[u]^c;parent[v]=[u,c];q.push(v);}}}}
  for(const [u,v,c] of edges){add(l,key);if((g[u]^g[v])!==c){function path(a){let out=[];while(parent[a]){add(l,key);let [b,d]=parent[a];out.push([a,b,d]);a=b;}return out;}return {g,conflict:{edge:[u,v,c],uPath:path(u),vPath:path(v)}};}}
  return {g,conflict:null};
 }
 function solve(n,rows,mandatory,mode,M){
  const l=ledger(),fixed=boundary(n,rows,mandatory,mode==="gauge"?1:2,l),vars=Array.from({length:n},(_,i)=>i).filter(v=>(fixed>>v&1)&&(!mandatory||v!==0));
  let minPenalty=Infinity,witness=null,firstConflict=null,firstDiagnostic=null,firstCancellation=null;
  function leaf(mask,x){
   const free=Array.from({length:n},(_,i)=>i).filter(v=>!(mask>>v&1)),index=new Map(free.map((v,i)=>[v,i]));let constant=0,unary=[],pairs=[],aggregate=new Map();
   for(const r of rows){let c=0,rem=[],w=r.hard?M:r.w;for(const v of r.vars){add(l,"factorVisits");if(mask>>v&1)c^=x>>v&1;else rem.push(v);}if(!rem.length)constant+=c*w;else if(rem.length===1)unary.push([rem[0],c,w]);else if(rem.length===2){const [u,v]=rem;pairs.push([u,v,c,w]);if(mode==="gauge"){add(l,"aggregationVisits");let k=u*n+v,a=aggregate.get(k)||[u,v,0,0,0];a[2+c]+=w;a[4]++;aggregate.set(k,a);}}else throw Error("ternary remains");}
   let g=Array(n).fill(0),edges=pairs;
   if(mode==="gauge"){
    const sorted=pairs.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
    const diag=gauge(n,sorted,l,"diagnosticVisits");if(diag.conflict){add(l,"perFactorConflicts");if(!firstDiagnostic)firstDiagnostic={mask,x,...diag.conflict};}
    edges=[];for(const [u,v,A,B,k] of aggregate.values()){add(l,"aggregationVisits");constant+=Math.min(A,B);if(k>1)add(l,"parallelReductions",k-1);if(A===B){add(l,"cancellations");if(!firstCancellation)firstCancellation={mask,x,u,v,A,B};}else edges.push([u,v,Number(B>A),Math.abs(A-B)]);}
    edges.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    let z=gauge(n,edges,l,"gaugeVisits");if(z.conflict){add(l,"aggregateConflicts");add(l,"fallbackNodes");if(!firstConflict)firstConflict={mask,x,...z.conflict};const v=z.conflict.edge[0];leaf(mask|1<<v,x);leaf(mask|1<<v,x|1<<v);return;}g=z.g;
   }
   add(l,"leaves");const S=free.length,T=S+1,N=T+1,adj=Array.from({length:N},()=>[]),orig=[];add(l,"vertices",N);
   function arc(u,v,c){if(!c)return;add(l,"arcs");let a={to:v,rev:adj[v].length,cap:c},b={to:u,rev:adj[u].length,cap:0};adj[u].push(a);adj[v].push(b);orig.push([u,v,c]);}
   for(const [u,c,w] of unary){let v=index.get(u);if(c^g[u])arc(S,v,w);else arc(v,T,w);}
   for(const [u,v,c,w] of edges){if(c^g[u]^g[v])throw Error("invalid gauge");arc(index.get(u),index.get(v),w);arc(index.get(v),index.get(u),w);}
   let flow=0,reach;
   while(true){let parent=Array(N).fill(null),q=[S];parent[S]=[-1,-1];for(let qi=0;qi<q.length&&parent[T]===null;qi++){let u=q[qi];for(let i=0;i<adj[u].length;i++){add(l,"scans");let e=adj[u][i];if(e.cap>0&&parent[e.to]===null){parent[e.to]=[u,i];q.push(e.to);if(e.to===T)break;}}}
    if(parent[T]===null){reach=parent.map(x=>x!==null);break;}
    let d=Infinity;for(let v=T;v!==S;){add(l,"pathVisits");let [u,i]=parent[v];d=Math.min(d,adj[u][i].cap);v=u;}for(let v=T;v!==S;){add(l,"pathVisits");let [u,i]=parent[v],e=adj[u][i];e.cap-=d;adj[v][e.rev].cap+=d;v=u;}flow+=d;add(l,"augmentations");
   }
   let cv=0;for(const [u,v,c] of orig){add(l,"certificateVisits");if(reach[u]&&!reach[v])cv+=c;}if(cv!==flow)throw Error("flow/cut mismatch");let xx=x;for(let i=0;i<free.length;i++){tick();if(Number(reach[i])^g[free[i]])xx|=1<<free[i];}
   let z=replay(rows,xx,l),penalty=z.cost+M*z.hard;if(penalty!==constant+flow||(xx&mask)!==x||mandatory&&!(xx&1))throw Error("replay mismatch");add(l,"leafWrites",z.writes);if(penalty<minPenalty){minPenalty=penalty;witness={x:xx,...z,penalty,flow,constant};}
  }
  for(let b=0;b<1<<vars.length;b++){add(l,"initialBranches");let x=mandatory?1:0;for(let i=0;i<vars.length;i++){tick();if(b>>i&1)x|=1<<vars[i];}leaf(fixed,x);}
  if(l.leaves!==l.initialBranches+l.fallbackNodes)throw Error("branch accounting");l.bestWrites=witness.writes;return {fixed,minPenalty,best:minPenalty<M?minPenalty:null,witness,ledger:l,firstConflict,firstDiagnostic,firstCancellation};
 }
 let cases=[],controls=[],oracleAssignments=0;
 function compare(n,k,mode,rows,mandatory=true){let M=1+rows.reduce((s,r)=>s+(r.hard?0:r.w),0),minPenalty=Infinity,best=null,witness=null;
  for(let x=0;x<1<<n;x++){if(mandatory&&!(x&1))continue;oracleAssignments++;tick();let z=replay(rows,x),penalty=z.cost+M*z.hard;if(penalty<minPenalty){minPenalty=penalty;witness={x,...z};}if(!z.hard&&(best===null||z.cost<best))best=z.cost;}
  const old=solve(n,rows,mandatory,"old",M),gauge=solve(n,rows,mandatory,"gauge",M);for(const q of [old,gauge])if(q.minPenalty!==minPenalty||q.best!==best)throw Error("oracle mismatch "+JSON.stringify({n,k,mode,minPenalty,best,q}));return {n,k,mode,mandatory,M,oracle:{minPenalty,best,witness},old,gauge};}
 for(let n of [4,6,8,10,12])for(let k of [0,1,2,4,8])for(let mode of ["none","pair","triple","all","both"])cases.push(compare(n,k,mode,fixture(n,k,mode)));
 controls.push(compare(4,2,"no-mandatory",fixture(4,2,"none"),false));let bad=fixture(4,0,"none");bad.find(r=>r.vars.length===1&&r.vars[0]===0).hard=true;controls.push(compare(4,0,"protected-x0",bad));
 for(const [name,vs,hard] of [["balanced",[[0,1,2],[0,2,3],[1,3]],false],["frustrated",[[0,1,2],[0,2,3],[0,1,3]],false],["cancellation",[[0,1,2],[1,2],[2,3]],false],["hard-conflict",[[0,1,2],[1,2]],true]])controls.push(compare(4,vs.filter(x=>x.length===3).length,name,vs.map(vars=>({vars,w:1,hard}))));
 const c=Object.fromEntries(["old","gauge"].map(s=>[s,Object.fromEntries(keys.map(k=>[k,cases.reduce((v,x)=>v+x[s].ledger[k],0)]))]));
 const comparison=Object.fromEntries(["initialBranches","leaves","scans","arcs","augmentations","bestWrites"].map(k=>[k,{less:cases.filter(x=>x.gauge.ledger[k]<x.old.ledger[k]).length,more:cases.filter(x=>x.gauge.ledger[k]>x.old.ledger[k]).length,tie:cases.filter(x=>x.gauge.ledger[k]===x.old.ledger[k]).length}]));
 if(c.old.initialBranches!==1465||c.old.scans!==103524)throw Error("old reproduction mismatch "+JSON.stringify(c.old));
 const byName=Object.fromEntries(controls.map(x=>[x.mode,x]));
 if(byName.balanced.gauge.ledger.fallbackNodes!==0||byName.frustrated.gauge.ledger.fallbackNodes===0||byName.cancellation.gauge.ledger.cancellations===0||byName.cancellation.gauge.ledger.perFactorConflicts===0||byName.cancellation.gauge.ledger.aggregateConflicts!==0||byName["hard-conflict"].oracle.best!==null)throw Error("control mismatch");
 return {summary:{cases:cases.length,controls:controls.length,feasible:cases.filter(x=>x.oracle.best!==null).length,infeasible:cases.filter(x=>x.oracle.best===null).length,oracleAssignments,combinedCount:count,cap,totals:c,comparison},controls,cases};
}
console.log(JSON.stringify(experiment(),null,2));
