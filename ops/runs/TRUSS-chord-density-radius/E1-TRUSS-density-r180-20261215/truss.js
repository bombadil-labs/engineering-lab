const experiment = function experiment(){
const sizes=[12,24,48,96], summaries=[], rows=[], seen=new Set();let calls=0,checks=0,bruteCalls=0,certChecks=0,lowerChecks=0,denseChecks=0;
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const key=(a,b)=>a<b?`${a},${b}`:`${b},${a}`;
for(const n of sizes){
const base=Array.from({length:n},(_,i)=>[i,(i+1)%n]), specs=[["cycle",0,[]],["dense",n,Array.from({length:n},(_,i)=>[i,(i+2)%n])]];
for(const k of [2,4,8])if(3*k<=n)for(const mode of ["cluster","spread"]){const cs=Array.from({length:k},(_,j)=>{let a=mode==="cluster"?3*j:Math.floor(j*n/k);return [a,(a+2)%n]});specs.push([mode,k,cs])}
for(const [mode,k,chords] of specs){
const E=[...base,...chords], sig=n+":"+E.map(e=>key(...e)).sort().join(";");if(seen.has(sig))continue;seen.add(sig);
const adj=Array.from({length:n},()=>[]), index=new Map();E.forEach(([a,b],i)=>{adj[a].push([b,i]);adj[b].push([a,i]);index.set(key(a,b),i)});
const chordEnds=new Set(chords.flat()), maxDegree=Math.max(...adj.map(a=>a.length));
let maxGap=n;if(chordEnds.size){const v=[...chordEnds].sort((a,b)=>a-b);maxGap=Math.max(...v.map((a,i)=>(v[(i+1)%v.length]-a+n)%n))}
let fullRank=0, globalOK=0, radii=[], maxSupport=0,maxAbs2=0, halfCases=0, lowerMax=0,lowerCount=0,rankButLocal=0,rankButUnitFail=0;
for(let f=0;f<E.length;f++){
const [u,v]=E[f], dist=Array(n).fill(-1), q=[u,v];dist[u]=dist[v]=0;for(let h=0;h<q.length;h++)for(const [b] of adj[q[h]])if(dist[b]<0){dist[b]=dist[q[h]]+1;q.push(b)}
const R=Math.max(...dist);
const active=(i,r)=>i!==f&&dist[E[i][0]]<=r&&dist[E[i][1]]<=r;
function solve(r,certificate=false){
if(++calls>200000)throw Error("component cap");
const sign=Array(n).fill(0),parent=Array(n).fill(-1),pe=Array(n).fill(-1);let rank=0,neg=null;const weights=Array(E.length).fill(0);
for(let root=0;root<n;root++)if(!sign[root]){
const order=[root];sign[root]=1;let odd=-1;
for(let h=0;h<order.length;h++){let a=order[h];for(const [b,i] of adj[a])if(active(i,r)){checks++;if(!sign[b]){sign[b]=-sign[a];parent[b]=a;pe[b]=i;order.push(b)}else if(sign[b]===sign[a])odd=i}}
rank+=order.length-(odd<0?1:0);
const sum=(order.includes(u)?sign[u]:0)+(order.includes(v)?sign[v]:0);
if(odd<0&&sum!==0){if(!neg)neg=order.map(a=>[a,sign[a]]);continue}
if(certificate){
const rem=Array(n).fill(0);if(order.includes(u))rem[u]=2;if(order.includes(v))rem[v]=2;
if(odd>=0&&sum!==0){const [a,b]=E[odd];const w=2*sum/(sign[a]+sign[b]);assert(Number.isInteger(w),"odd coefficient");weights[odd]=w;rem[a]-=w;rem[b]-=w}
for(let h=order.length-1;h>0;h--){const a=order[h],w=rem[a];weights[pe[a]]=w;rem[parent[a]]-=w;rem[a]=0}assert(rem[root]===0,"root residual");
}
}
if(!certificate)return {ok:!neg,rank};
if(neg){const z=Array(n).fill(0);for(const [a,s] of neg)z[a]=s;assert(z[u]+z[v]!==0,"dual demand");for(let i=0;i<E.length;i++)if(active(i,r)){certChecks++;assert(z[E[i][0]]+z[E[i][1]]===0,"dual annihilation")}return {ok:false,rank,dual:neg}}
const sum=Array(n).fill(0), primal=[];for(let i=0;i<E.length;i++)if(weights[i]){assert(active(i,r),"inactive primal");const [a,b]=E[i];sum[a]+=weights[i];sum[b]+=weights[i];primal.push([i,weights[i]])}for(let a=0;a<n;a++){certChecks++;assert(sum[a]===2*((a===u||a===v)?1:0),"primal mismatch")}
return {ok:true,rank,primal}
}
const g=solve(R);fullRank+=+(g.rank===n);globalOK+=+g.ok;if(g.rank===n&&!g.ok)rankButUnitFail++;
let r=null,pos=null,neg=null;
if(g.ok){let lo=0,hi=R;while(lo<hi){let m=(lo+hi)>>1;if(solve(m).ok)hi=m;else lo=m+1}r=lo;pos=solve(r,true);assert(pos.ok,"threshold positive");if(r>0){neg=solve(r-1,true);assert(!neg.ok,"threshold negative")}radii.push(r);maxSupport=Math.max(maxSupport,pos.primal.length);for(const [,w] of pos.primal)maxAbs2=Math.max(maxAbs2,Math.abs(w));halfCases+=+pos.primal.some(([,w])=>w%2!==0);if(g.rank===n&&r>1)rankButLocal++}
else{neg=solve(R,true);assert(!neg.ok,"global negative")}
if(n===12){let b=null;for(let x=0;x<=R;x++){bruteCalls++;if(solve(x).ok){b=x;break}}assert(b===r,"brute threshold")}
let lower=null;
if(f<n){const near=chordEnds.size?Math.min(...[...chordEnds].map(a=>dist[a])):R+1;const bound=Math.min(near-1,R-1);if(bound>=0){lowerChecks++;const l=solve(bound,true);assert(!l.ok,"gap hypothesis counterexample");lower=bound+1;lowerMax=Math.max(lowerMax,lower);lowerCount++;assert(r===null||r>=lower,"lower bound")}}
if(mode==="cycle")assert(g.ok&&g.rank===n-1&&r===n/2-1,"even cycle control");
if(mode==="dense"){
const a=u,d=(v-u+n)%n;assert(d===1||d===2,"dense edge orientation");const path=(d===1?[a,a+2,a+3,a+1]:[a,a-1,a+1,a+2]).map(x=>(x+n)%n);
const z=Array(n).fill(0);for(let h=0;h<3;h++){const i=index.get(key(path[h],path[h+1]));assert(i!==undefined&&active(i,1),"dense path");const w=h===1?-1:1;z[path[h]]+=w;z[path[h+1]]+=w}assert(z.every((x,i)=>x===((i===u||i===v)?1:0))&&r===1,"dense path witness");denseChecks++;
}
if(f>=n&&mode!=="dense")assert(r===null||r>=1,"chord loss radius zero impossible");
rows.push({n,mode,k,f,u,v,globalRank:g.rank,r,positive:pos?.primal??null,negative:neg?.dual??null,negativeRadius:neg?(r===null?R:r-1):null,lower});
}
summaries.push({n,mode,k,edges:E.length,maxDegree,maxGap,globalOK,fullRank,maxRadius:radii.length?Math.max(...radii):null,minRadius:radii.length?Math.min(...radii):null,radiusHistogram:radii.reduce((m,r)=>(m[r]=(m[r]||0)+1,m),{}),maxSupport,maxAbs2,halfCases,lowerMax,lowerCount,rankButLocal,rankButUnitFail,edgeList:E})
}
}
return {summaries,rows,counters:{calls,checks,bruteCalls,certChecks,lowerChecks,denseChecks,architectures:summaries.length,edgeCases:rows.length},encoding:"Primal entries [edge index, twice exact coefficient]; dual [vertex, sign]; negativeRadius is tested radius. Full rank from all components; radius in original graph."}
};
console.log(JSON.stringify(experiment()));
