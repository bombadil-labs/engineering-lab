const census = function census(){
const rows=[],details=[],control=[];let evaluations=0,replays=0,structuralChecks=0,gaussSolves=0,constructiveReplays=0,rankChecks=0,maxAbs=0;
const assert=(p,m)=>{if(!p)throw Error(m)};
const eq=(a,b)=>a.every((v,i)=>v===b[i]);
function field(n,edges,x){let a=Array(n).fill(0);edges.forEach(([u,v],i)=>{a[u]+=x[i];a[v]+=x[i]});return a}
function check(n,E,x,b){assert(eq(field(n,E,x),b),"field replay");assert(x.every(v=>Number.isSafeInteger(v*2)),"not half-integer");replays++;maxAbs=Math.max(maxAbs,...x.map(Math.abs))}
function factor(n,E){
 let m=E.length,A=Array.from({length:n},(_,i)=>[...E.map(e=>+e.includes(i)),...Array.from({length:n},(_,j)=>+(i===j))]),piv=[],r=0;
 for(let j=0;j<m&&r<n;j++){let k=A.findIndex((a,i)=>i>=r&&a[j]!==0);if(k<0)continue;[A[k],A[r]]=[A[r],A[k]];let z=A[r][j];A[r]=A[r].map(v=>v/z);for(let i=0;i<n;i++)if(i!==r&&A[i][j]){let q=A[i][j];A[i]=A[i].map((v,l)=>v-q*A[r][l])}piv.push(j);r++}
 assert(A.every(a=>a.every(v=>Number.isSafeInteger(v*2))),"nonexact factor");
 return {rank:r,solve(b){gaussSolves++;let y=A.map(a=>b.reduce((s,v,i)=>s+v*a[m+i],0));if(y.slice(r).some(v=>v!==0))return null;let x=Array(m).fill(0);piv.forEach((j,i)=>x[j]=y[i]);return x}};
}
function structure(n,E){
 let adj=Array.from({length:n},()=>[]);E.forEach(([u,v],i)=>{adj[u].push([v,i]);adj[v].push([u,i])});let color=Array(n).fill(0),parent=Array(n).fill(-1),pe=Array(n).fill(-1),C=[];
 for(let root=0;root<n;root++)if(!color[root]){let q=[root],odd=-1;color[root]=1;for(let i=0;i<q.length;i++){let u=q[i];for(let [v,e] of adj[u]){if(!color[v]){color[v]=-color[u];parent[v]=u;pe[v]=e;q.push(v)}else if(color[u]===color[v])odd=e}}C.push({q,odd})}
 return {rank:n-C.filter(c=>c.odd<0).length,solve(b){structuralChecks++;let y=b.slice(),x=Array(E.length).fill(0);for(let {q,odd} of C){let bal=q.reduce((a,u)=>a+color[u]*y[u],0);if(odd<0&&bal)return null;if(odd>=0){let [u,v]=E[odd];x[odd]=bal/(color[u]+color[v]);y[u]-=x[odd];y[v]-=x[odd]}for(let i=q.length-1;i>0;i--){let u=q[i],v=parent[u];x[pe[u]]=y[u];y[v]-=y[u];y[u]=0}assert(y[q[0]]===0,"root residual")}assert(eq(field(n,E,x),b),"structural replay");constructiveReplays++;return x},certificate(b){return C.filter(c=>c.odd<0).map(c=>({vertices:c.q,colors:c.q.map(u=>color[u]),balance:c.q.reduce((a,u)=>a+color[u]*b[u],0)})).filter(c=>c.balance)}}
}
function solver(n,E){let f=factor(n,E),s=structure(n,E);assert(f.rank===s.rank,"rank");rankChecks++;return {rank:f.rank,solve(b){let x=f.solve(b),y=s.solve(b);assert((x===null)===(y===null),"rank vs parity");if(x)check(n,E,x,b);return x},cert:s.certificate}}
function distance(n,E){let D=Array.from({length:n},(_,u)=>Array.from({length:n},(_,v)=>u===v?0:99));for(let [u,v] of E)D[u][v]=D[v][u]=1;for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)D[i][j]=Math.min(D[i][j],D[i][k]+D[k][j]);return D}
function stat(){return {success:0,changedSum:0,changedMax:0,nonzeroSum:0,nonzeroMax:0,maxAbs:0,half:0,maxDistance:0,outputRows:0}}
function add(s,x,old,ds){let c=x.filter((v,i)=>v!==old[i]).length, nz=x.filter(v=>v!==0).length;s.success++;s.changedSum+=c;s.changedMax=Math.max(s.changedMax,c);s.nonzeroSum+=nz;s.nonzeroMax=Math.max(s.nonzeroMax,nz);s.maxAbs=Math.max(s.maxAbs,...x.map(Math.abs));s.half+=x.some(v=>!Number.isInteger(v));s.maxDistance=Math.max(s.maxDistance,...ds.filter((v,i)=>x[i]!==old[i]),0);s.outputRows+=x.length}
const names=["cycle","oneChord","twoChords","rangeTwo"],rads=[0,1,2,3,99];
for(let n=6;n<=9;n++)for(let name of names){
 let edges=[];function edge(u,v){let e=[Math.min(u,v),Math.max(u,v)];if(!edges.some(x=>eq(x,e)))edges.push(e)}
 for(let i=0;i<n;i++)edge(i,(i+1)%n);if(name==="oneChord"||name==="twoChords")edge(0,2);if(name==="twoChords")edge(3,5);if(name==="rangeTwo")for(let i=0;i<n;i++)edge(i,(i+2)%n);edges.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let D=distance(n,edges),base=solver(n,edges),m=edges.length;
 let row={n,name,edges:m,degree:Math.max(...Array.from({length:n},(_,u)=>edges.filter(e=>e.includes(u)).length)),tagBits:Math.ceil(Math.log2(m)),rank:base.rank,targets:2**n,base:stat(),faultCases:0,frozen:stat(),global:stat(),radius:rads.map(stat),allFault:{frozen:0,global:0,radius:rads.map(()=>0)},unitFeasible:rads.map(()=>0),baselineInfeasible:0,globalFailure:null,baseFailure:null};
 let faults=edges.map(([u,v],f)=>{let E=edges.filter((_,i)=>i!==f),dist=E.map(e=>Math.max(...e.map(w=>Math.min(D[u][w],D[v][w])))),unit=Array.from({length:n},(_,i)=>+(i===u||i===v)),G=solver(n,E);let rs=rads.map((r,j)=>{let ids=E.map((_,i)=>i).filter(i=>dist[i]<=r),F=ids.map(i=>E[i]),S=solver(n,F),z=S.solve(unit);if(z)row.unitFeasible[j]++;return {ids,z,rank:S.rank,certificate:z?[]:S.cert(unit),witness:null}});return {f,u,v,E,dist,G,rs,unit,globalFail:null,baseFrozenFail:null,globalFeasible:0,zero:0,localSuccess:rads.map(()=>0)}});
 for(let mask=0;mask<2**n;mask++){let g=Array.from({length:n},(_,i)=>(mask>>i)&1?1:-1),x=base.solve(g);if(!x){row.baselineInfeasible++;if(!row.baseFailure)row.baseFailure={g,certificate:base.cert(g)};continue}add(row.base,x,Array(m).fill(0),Array(m).fill(0));let allF=true,allG=true,allR=rads.map(()=>true);
 for(let f of faults){row.faultCases++;let lost=x[f.f],old=x.filter((_,i)=>i!==f.f);if(lost===0){f.zero++;check(n,f.E,old,g);add(row.frozen,old,old,f.dist)}else{allF=false;if(!f.baseFrozenFail)f.baseFrozenFail={g,lost,field:field(n,f.E,old)}}
 let y=f.G.solve(g);if(y){f.globalFeasible++;add(row.global,y,old,f.dist)}else{allG=false;if(!f.globalFail)f.globalFail={g,lost,certificate:f.G.cert(g)};if(!row.globalFailure)row.globalFailure={edge:[f.u,f.v],...f.globalFail}}
 for(let j=0;j<rads.length;j++){evaluations++;let R=f.rs[j];if(lost===0||R.z){let a=old.slice();if(lost!==0)R.ids.forEach((i,k)=>a[i]+=lost*R.z[k]);check(n,f.E,a,g);add(row.radius[j],a,old,f.dist);f.localSuccess[j]++}else{allR[j]=false;if(!R.witness)R.witness={g,lost,globalFeasible:!!y,certificate:R.certificate}}}
 assert((lost===0||!!f.rs[4].z)===!!y,"full repair vs global");}
 row.allFault.frozen+=+allF;row.allFault.global+=+allG;allR.forEach((v,j)=>row.allFault.radius[j]+=+v)}
 rows.push(row);details.push({n,name,edges,faults:faults.map(f=>({edge:[f.u,f.v],survivorRank:f.G.rank,globalFeasible:f.globalFeasible,zero:f.zero,globalFail:f.globalFail,frozenFail:f.baseFrozenFail,localSuccess:f.localSuccess,radius:f.rs.map((R,j)=>({r:rads[j]===99?"full":rads[j],rank:R.rank,permitted:R.ids.length,unitFeasible:!!R.z,unitCorrection:R.z,certificate:R.certificate,witness:R.witness}))}))});
}
assert(evaluations<=2000000,"cap");
return {radii:[0,1,2,3,"full"],rows,details,counters:{evaluations,replays,structuralChecks,gaussSolves,constructiveReplays,rankChecks,maxAbs},notes:"Lexicographic edge-column pivot, free variables zero; IEEE binary halves exact, factor coefficients checked safe half integers, exact per-row replay. Independent signed component checker constructs via odd non-tree edge and spanning tree leaf elimination. Fault radius in original graph. Statistics over baseline feasible targets only. half counts successful vectors with at least one noninteger weight. maxDistance measures furthest changed surviving edge endpoint. outputRows counts explicitly returned surviving edge weights, not communication. No timing/RSS instrumentation."};
};
console.log(JSON.stringify(census(),null,2));
