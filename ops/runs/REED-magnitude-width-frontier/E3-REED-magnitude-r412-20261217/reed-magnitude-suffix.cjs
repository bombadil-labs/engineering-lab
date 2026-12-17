function run(prefix,previous){
 if(previous.spent!==838073||previous.completedPrefix!==3||previous.error||previous.results.map(x=>x.t).join(',')!=='9,54,62'||Object.values(previous.counts).reduce((a,b)=>a+b,0)!==previous.spent)throw Error('prior ledger mismatch');
 const CAP=10000000-previous.spent,counts={};let spent=0,peakModel=0;
 function q(k,n=1){if(spent+n>CAP)throw Error("budget");spent+=n;counts[k]=(counts[k]||0)+n}
 function model(bytes){q("payload-preflight");if(bytes>128*1024*1024)throw Error("payload cap");peakModel=Math.max(peakModel,bytes)}
 const cohort=[9,54,62,65,108,110,111,0,255,118].map(t=>{q("source-classification-lookup");let p=prefix.rows[t];if(p.t!==t)throw Error("prefix order");return {t,B:p.B,exact:p.exact}});
 const results=[];let cursor=null;let error=null;
 for(const {t,B} of cohort.slice(3)){
  let result={t,B,windows:[],boundary:null};results.push(result);
  const g=z=>(t>>z&1)?1:-1;
  function solve(w,a){
   let start=spent,lo=Math.min(-1,a-1),hi=Math.max(1,a+w-1),N=1<<w,V=2*N,R=1<<(hi-lo+1);
   model(128*(V+2*R+R+N)+4096);
   const word=(z,start,len)=>(z>>(hi-start-len+1))&((1<<len)-1);
   const edges=[],adj=Array.from({length:V},()=>[]),indeg=Array(V).fill(0);
   q("graph-init",2*V);
   for(let z=0;z<R;z++){q("row-decode",3);let l=word(z,a-1,w),r=word(z,a,w),c=g(word(z,-1,3))>0?1:0;
    for(let [u,v] of [[2*l+1-c,2*r+c],[2*r+1-c,2*l+c]]){q("edge-build",3);adj[u].push(edges.length);edges.push({u,v,z});indeg[v]++}
   }
   const queue=[],d=Array(V).fill(0),pred=Array(V).fill(-1);
   for(let u=0;u<V;u++){q("queue-init",3);if(indeg[u]===0)queue.push(u)}
   for(let k=0;k<queue.length;k++){let u=queue[k];q("topo-vertex");for(let ei of adj[u]){q("topo-edge",3);let v=edges[ei].v;if(d[v]<d[u]+1){q("longest-update",2);d[v]=d[u]+1;pred[v]=ei}if(--indeg[v]===0)queue.push(v)}}
   let acquisition=spent-start,cycle=null,H=null,x2=null,path=null,minMargin2=null,maxAbs2=null;
   function checkPath(es,cyclic){let previous=null,first=null;for(let ei of es){q("path-replay",5);let e=edges[ei],z=e.z,l=word(z,a-1,w),r=word(z,a,w),c=g(word(z,-1,3))>0?1:0;let valid=(e.u===2*l+1-c&&e.v===2*r+c)||(e.u===2*r+1-c&&e.v===2*l+c);if(!valid||(previous!==null&&previous!==e.u))throw Error("path mismatch");if(first===null)first=e.u;previous=e.v}if(cyclic&&(es.length===0||first!==previous))throw Error("cycle mismatch");return es.map(ei=>[edges[ei].u,edges[ei].v,edges[ei].z]);}
   if(queue.length!==V){
    const color=Array(V).fill(0),stack=[],estack=[];q("cycle-init",V);let cyc=null;
    function dfs(u){q("cycle-vertex");color[u]=1;stack.push(u);for(let ei of adj[u]){q("cycle-edge");let v=edges[ei].v;if(color[v]===1){let idx=stack.indexOf(v);q("cycle-stack-scan",stack.length);cyc=estack.slice(idx).concat(ei);return}if(color[v]===0){estack.push(ei);dfs(v);estack.pop();if(cyc)return}}stack.pop();color[u]=2}
    for(let u=0;u<V&&!cyc;u++)if(!color[u])dfs(u);
    if(!cyc)throw Error("no cycle");acquisition=spent-start;cycle=checkPath(cyc,true);
   }else{
    let v=0;for(let i=0;i<V;i++){q("longest-max");if(d[i]>d[v])v=i}H=d[v];let es=[];while(pred[v]!==-1){q("path-extract");let ei=pred[v];es.push(ei);v=edges[ei].u}es.reverse();
    x2=Array(N);maxAbs2=0;for(let i=0;i<N;i++){q("antisymmetrize",3);x2[i]=d[2*i+1]-d[2*i];maxAbs2=Math.max(maxAbs2,Math.abs(x2[i]))}
    acquisition=spent-start;path=checkPath(es,false);if(path.length!==H||maxAbs2!==H||H<B)throw Error("minimax certificate mismatch");
    minMargin2=Infinity;for(let z=0;z<R;z++){q("primal-row-replay",6);let l=word(z,a-1,w),r=word(z,a,w),v=g(word(z,-1,3))*(x2[l]+x2[r]);if(v<2)throw Error("primal mismatch");minMargin2=Math.min(minMargin2,v)}
   }
   let verification=spent-start-acquisition,baseline=null;
   if(w<=3){let s=spent,D=Array(V).fill(0),changed=false,passes=0;q("old-init",V);for(let k=0;k<V;k++){changed=false;passes++;for(let e of edges){q("old-relax",2);if(D[e.v]<D[e.u]+1){q("old-update");D[e.v]=D[e.u]+1;changed=true}}if(!changed)break}
    let feasible=!changed;if(feasible!==(x2!==null))throw Error("old feasibility mismatch");let oldMax=null;if(feasible){let old=Array.from({length:N},(_,i)=>D[2*i+1]-D[2*i]);q("old-antisym",N);oldMax=Math.max(...old.map(Math.abs));q("old-max",N);for(let z=0;z<R;z++){q("old-primal",6);if(g(word(z,-1,3))*(old[word(z,a-1,w)]+old[word(z,a,w)])<2)throw Error("old primal")}}baseline={feasible,passes,oldMax2:oldMax,cost:spent-s}}
   let exercise=null;
   if(x2){let s=spent,checksum=0;for(let z=0;z<N;z++){let k=0;for(let j=0;j<w;j++){q("warm-bit-read");q("warm-index");k=2*k+((z>>(w-1-j))&1)}q("warm-table-lookup");let s0=2*((z>>(w-1+a))&1)-1,s1=2*((z>>(w-2+a))&1)-1;q("warm-endpoint-read",2);q("warm-endpoint-arithmetic",4);checksum+=x2[k]*s0*s1;q("exercise-checksum")}exercise={inputs:N,uniqueReads:w,rawReads:w+2,perBondCost:2*w+7,total:spent-s,checksum,tableBytes:JSON.stringify(x2).length}}
   return {w,a,lo,hi,R,H,maxAbs2,minMargin2,acquisition,verification,baseline,exercise,cycle,path,x2};
  }
  try{
   for(let w=2;w<=Math.min(8,B+3);w++)for(let a=2-w;a<=0;a++){cursor={t,w,a};result.windows.push(solve(w,a))}
   cursor={t,boundary:true};let lo=-B,hi=2,w=hi-lo+1,N=1<<w,R=1<<(w+1);model(128*(N+R)+4096);let s=spent;
   function evalBoundary(z){let raw=0,labels=0;function bit(j){q("boundary-read");raw++;return (z>>(hi-j))&1}function lab(j){q("boundary-label");labels++;return g(4*bit(j-1)+2*bit(j)+bit(j+1))}let l=[];for(let k=0;k<B;k++)l.push(lab(-k));let next=lab(1),L=1;while(L<B){q("boundary-compare");if(l[L]===l[L-1])break;L++}q("boundary-arithmetic",4);let x2=l[0]===next?l[0]*B:l[0]*(2*L-B);let J2=x2*(2*bit(0)-1)*(2*bit(1)-1);q("boundary-endpoint-arithmetic",4);return {x2,J2,raw,labels}}
   let table=[],min=Infinity,max=0,raw=0,cost0=spent;
   for(let z=0;z<N;z++){let e=evalBoundary(z);table.push(e.x2);q("boundary-output");raw+=e.raw;max=Math.max(max,Math.abs(e.x2));q("boundary-max")}
   let boundaryExercise=spent-cost0;
   for(let z=0;z<R;z++){let l=z>>1,r=z&(N-1),gword=(z>>(hi-1))&7;let m=g(gword)*(table[l]+table[r]);q("boundary-primal",6);if(m<2)throw Error("boundary primal mismatch "+t+" "+z);min=Math.min(min,m)}
   if(max!==B)throw Error("boundary magnitude mismatch");
   result.boundary={lo,hi,w,N,R,maxAbs2:max,minMargin2:min,rawReadsPerBond:raw/N,uniqueReads:w,exerciseCost:boundaryExercise,verificationCost:spent-s-boundaryExercise,formulaBytes:JSON.stringify({t,B}).length,tableBytes:JSON.stringify(table).length,table};
  }catch(e){error=String(e);break}
 }
 return {previous:previous.spent,cumulative:previous.spent+spent,cohort,completedPrefix:results.filter(x=>x.boundary!==null).length,results,cursor,error,counts,spent,peakModel,notes:"Named units precharged, no physical timing; payload estimate for working arrays only, serialized ledger measured separately; checksum charge excluded from perBondCost."};
}
if(typeof require!=="undefined"&&require.main===module){const fs=require('fs');console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));}
