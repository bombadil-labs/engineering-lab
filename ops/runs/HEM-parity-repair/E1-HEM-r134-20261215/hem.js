"use strict";
function experiment(){
 const budget={assignments:0,cutCalls:0,arcScans:0,augmentations:0};
 const cap=()=>{if(budget.assignments>500000||budget.cutCalls>500000||budget.arcScans+budget.augmentations>20000000)throw Error("resource ceiling");};
 const parity=(row,x)=>row.vars.reduce((p,v)=>p^((x>>v)&1),0);
 function replay(rows,x){let cost=0,hard=0,writes=0;for(const row of rows){if(parity(row,x)){writes++;if(row.hard)hard++;else cost+=row.w;}}return {cost,hard,writes};}
 function fixture(n,k,mode){let rows=[];for(let i=0;i<n-1;i++)rows.push({vars:[i,i+1],w:1+i%3,hard:mode==="all"||((mode==="pair"||mode==="both")&&i%2===0)});for(let i=0;i<n;i++)rows.push({vars:[i],w:1+(i+1)%3,hard:mode==="all"});let s=17+n*100+k;for(let j=0;j<k;j++){let a=new Set();while(a.size<3){s=(Math.imul(1664525,s)+1013904223)>>>0;a.add(s%n);}rows.push({vars:[...a].sort((a,b)=>a-b),w:1+j%3,hard:mode==="all"||((mode==="triple"||mode==="both")&&j%2===0)});}return rows;}
 function oracle(n,rows,mandatory){let best=null,witness=null,assignments=0;for(let x=0;x<1<<n;x++){if(mandatory&&!(x&1))continue;budget.assignments++;assignments++;cap();let z=replay(rows,x);if(!z.hard&&(best===null||z.cost<best)){best=z.cost;witness={x,...z};}}return {best,witness,assignments};}
 function boundary(n,rows,mandatory,mode){let fixed=new Set(mandatory?[0]:[]),work=0;let triples=rows.filter(r=>r.vars.length===3);if(mode==="all"){for(let r of triples)for(let v of r.vars){work++;fixed.add(v);}}else if(mode==="greedy"){while(true){let scores=Array(n).fill(0);for(let r of triples){let count=0;for(let v of r.vars){work++;if(fixed.has(v))count++;}if(count<2)for(let v of r.vars){work++;if(!fixed.has(v))scores[v]++;}}let best=0;for(let v=0;v<n;v++){work++;if(scores[v]>scores[best])best=v;}if(!scores[best])break;fixed.add(best);}}else if(triples.length)throw Error("pure cut not applicable");return {fixed:[...fixed].sort((a,b)=>a-b),work};}
 function cut(n,rows,fixed,fx,M){
   budget.cutCalls++;cap();let free=Array.from({length:n},(_,v)=>v).filter(v=>!fixed.includes(v));let index=new Map(free.map((v,i)=>[v,i]));let S=free.length,T=S+1,N=T+1;let adj=Array.from({length:N},()=>[]),orig=[];let constant=0;
   function arc(u,v,c){if(!c)return;let a={to:v,rev:adj[v].length,cap:c},b={to:u,rev:adj[u].length,cap:0};adj[u].push(a);adj[v].push(b);orig.push([u,v,c]);}
   for(let row of rows){let weight=row.hard?M:row.w,p=0,rem=[];for(let v of row.vars){if(index.has(v))rem.push(index.get(v));else p^=(fx>>v)&1;}
     if(rem.length===0)constant+=p*weight;
     else if(rem.length===1){if(p)arc(S,rem[0],weight);else arc(rem[0],T,weight);}
     else if(rem.length===2&&!p){arc(rem[0],rem[1],weight);arc(rem[1],rem[0],weight);}
     else throw Error("invalid cut reduction");
   }
   let flow=0,aug=0,scans=0,reach;
   while(true){let parent=Array(N).fill(null),q=[S];parent[S]=[-1,-1];for(let qi=0;qi<q.length&&parent[T]===null;qi++){let u=q[qi];for(let i=0;i<adj[u].length;i++){scans++;let e=adj[u][i];if(e.cap>0&&parent[e.to]===null){parent[e.to]=[u,i];q.push(e.to);if(e.to===T)break;}}}
     if(parent[T]===null){reach=parent.map(x=>x!==null);break;}
     let d=Infinity;for(let v=T;v!==S;){let [u,i]=parent[v];d=Math.min(d,adj[u][i].cap);v=u;}for(let v=T;v!==S;){let [u,i]=parent[v],e=adj[u][i];e.cap-=d;adj[v][e.rev].cap+=d;v=u;}flow+=d;aug++;if(budget.arcScans+scans+budget.augmentations+aug>20000000)throw Error("resource ceiling");
   }
   budget.arcScans+=scans;budget.augmentations+=aug;cap();let cutValue=orig.reduce((a,[u,v,c])=>a+(reach[u]&&!reach[v]?c:0),0);if(cutValue!==flow)throw Error("flow/cut mismatch");let x=fx;for(let i=0;i<free.length;i++)if(reach[i])x|=1<<free[i];let z=replay(rows,x);if(z.cost+M*z.hard!==constant+flow)throw Error("branch replay mismatch");return {penalty:constant+flow,x,...z,flow,constant,vertices:N,arcs:orig.length,scans,aug,free:free.length};
 }
 function solve(n,rows,mandatory,mode){let {fixed,work}=boundary(n,rows,mandatory,mode);let vars=fixed.filter(v=>!mandatory||v!==0),M=1+rows.reduce((a,r)=>a+(r.hard?0:r.w),0);let best=null,witness=null,minPenalty=Infinity,ledger={branches:0,free:n-fixed.length,vertices:0,arcs:0,scans:0,augmentations:0,selectionWork:work};
   for(let b=0;b<1<<vars.length;b++){let fx=mandatory?1:0;for(let i=0;i<vars.length;i++)if((b>>i)&1)fx|=1<<vars[i];let c=cut(n,rows,fixed,fx,M);ledger.branches++;ledger.vertices+=c.vertices;ledger.arcs+=c.arcs;ledger.scans+=c.scans;ledger.augmentations+=c.aug;minPenalty=Math.min(minPenalty,c.penalty);if(c.penalty<M&&(best===null||c.penalty<best)){best=c.penalty;witness=c;}}
   if((best===null)!==(minPenalty>=M))throw Error("hard threshold mismatch");return {best,witness,fixed,M,minPenalty,ledger};
 }
 let cases=[],controls=[],totals={oracleAssignments:0};function compare(n,k,mode,rows,mandatory=true){let o=oracle(n,rows,mandatory),a=solve(n,rows,mandatory,"all"),g=solve(n,rows,mandatory,"greedy"),p=k===0?solve(n,rows,mandatory,"pure"):null;for(let q of [a,g,p].filter(Boolean)){if(q.best!==o.best)throw Error("oracle mismatch "+JSON.stringify({n,k,mode,o,q}));if(q.witness&&(mandatory&&!(q.witness.x&1)||q.witness.hard))throw Error("invalid witness");}return {n,k,mode,oracle:o,all:a,greedy:g,pure:p};}
 for(let n of [4,6,8,10,12])for(let k of [0,1,2,4,8])for(let mode of ["none","pair","triple","all","both"])cases.push(compare(n,k,mode,fixture(n,k,mode)));
 controls.push(compare(4,2,"no-mandatory",fixture(4,2,"none"),false));let bad=fixture(4,0,"none");bad.find(r=>r.vars.length===1&&r.vars[0]===0).hard=true;controls.push(compare(4,0,"protected-x0",bad));
 let triple={table:[1,0,0,1],diagonalSum:2,offDiagonalSum:0,ordinarySubmodular:false};
 let summary={cases:cases.length,controls:controls.length,feasible:cases.filter(c=>c.oracle.best!==null).length,infeasible:cases.filter(c=>c.oracle.best===null).length,strictGreedyBranchSavings:cases.filter(c=>c.greedy.ledger.branches<c.all.ledger.branches).length,greedyMoreBranches:cases.filter(c=>c.greedy.ledger.branches>c.all.ledger.branches).length,group:[]};
 for(let n of [4,6,8,10,12])for(let k of [0,1,2,4,8]){let xs=cases.filter(c=>c.n===n&&c.k===k);let a=xs[0];summary.group.push({n,k,allBranches:a.all.ledger.branches,greedyBranches:a.greedy.ledger.branches,allFree:a.all.ledger.free,greedyFree:a.greedy.ledger.free,oracleAssignments:a.oracle.assignments,feasible:xs.filter(x=>x.oracle.best!==null).length,allScans:xs.reduce((v,x)=>v+x.all.ledger.scans,0),greedyScans:xs.reduce((v,x)=>v+x.greedy.ledger.scans,0)});}
 for(let key of ["all","greedy","pure"]){let xs=cases.filter(x=>x[key]);summary[key]=Object.fromEntries(["branches","vertices","arcs","scans","augmentations","selectionWork"].map(k=>[k,xs.reduce((a,x)=>a+x[key].ledger[k],0)]));}
 summary.mainOracleAssignments=cases.reduce((a,x)=>a+x.oracle.assignments,0);summary.greedyMoreScans=cases.filter(c=>c.greedy.ledger.scans>c.all.ledger.scans).length;summary.greedyFewerScans=cases.filter(c=>c.greedy.ledger.scans<c.all.ledger.scans).length;summary.nonzeroWriteRange=[Math.min(...cases.filter(c=>c.greedy.witness).map(c=>c.greedy.witness.writes)),Math.max(...cases.filter(c=>c.greedy.witness).map(c=>c.greedy.witness.writes))];return {summary,budget,triple,controls,cases};
}
console.log(JSON.stringify(experiment(),null,2));
