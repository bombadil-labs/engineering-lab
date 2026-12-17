const fs=require('fs');
function run(prior,previousWindow){
 const cap=10000000, previous=previousWindow.spent;let spent=previous,counts={},partial=null,results=[],peakModeledPayload=0;
 // Explicit conservative payload model: 2 MiB reserved for prior inputs, retained ledgers, code-independent scalar/string payload; each live compiler entry or batch object receives 256 bytes. Not actual JS heap.
 function payload(entries){charge('payload-preflight');const bytes=2097152+256*entries;if(bytes>134217728)throw Error('payload cap');peakModeledPayload=Math.max(peakModeledPayload,bytes);}
 function charge(k,n=1){if(spent+n>cap)throw Error("cap");spent+=n;counts[k]=(counts[k]||0)+n}
 const feasible=prior.rows.filter(x=>x.B!==null).sort((a,b)=>b.B-a.B||a.t-b.t);
 function delta(before){return spent-before}
 function fixture(t,B,repeat){
 const g=w=>(t>>w&1)?1:-1;
 let C,trials=[],cold={},storage={};
 // Cold preparation includes independent graph acquisition for each source arm, rather than free cached B.
 for(const arm of ["A","B","C"]){
 let start=spent;const adj=Array.from({length:8},()=>[]);
 for(let w=0;w<8;w++){charge(arm+"-cold-truth-read");charge(arm+"-cold-graph-build");let q=g(w)>0?1:0;adj[2*(w>>1)+q].push(2*(w&3)+1-q)}
 let dp=Array(8).fill(-1),vis=Array(8).fill(false);
 function dfs(u){charge(arm+"-cold-vertex");if(dp[u]>=0)return dp[u];if(vis[u])throw Error("cycle");vis[u]=true;let n=0;for(let v of adj[u]){charge(arm+"-cold-edge");n=Math.max(n,1+dfs(v))}vis[u]=false;return dp[u]=n}
 let b=Math.max(...adj.map((_,u)=>dfs(u)));if(b!==B)throw Error("B mismatch");
 if(arm==="C"){
 function solve(w,a){
 let lo=Math.min(-1,a-1),hi=Math.max(1,a+w-1),N=1<<w,V=2*N;
 payload(16*V+8*(1<<(hi-lo+1))+4096);let rows=[],edges=[];const word=(z,start,len)=>z>>(hi-start-len+1)&((1<<len)-1);
 for(let z=0;z<1<<(hi-lo+1);z++){charge("C-row-construction",4);let l=word(z,a-1,w),r=word(z,a,w),c=g(word(z,-1,3)),i=rows.length,q=c===1?1:0;rows.push({z,l,r,c});edges.push({u:2*l+1-q,v:2*r+q,i},{u:2*r+1-q,v:2*l+q,i})}
 let d=Array(V).fill(0),pred=Array(V).fill(-1),last=-1,rounds=0;
 for(let pass=0;pass<V;pass++){rounds++;last=-1;for(let k=0;k<edges.length;k++){charge("C-relaxation",2);let {u,v}=edges[k];if(d[v]<d[u]+1){charge("C-update",2);d[v]=d[u]+1;pred[v]=k;last=v}}if(last<0)break}
 if(last>=0){let v=last;for(let k=0;k<V;k++){charge("C-dual-trace");v=edges[pred[v]].u}let start=v,cycle=[];do{charge("C-dual-trace");let e=edges[pred[v]];cycle.push(e.i);v=e.u;if(cycle.length>V)throw Error("bad cycle")}while(v!==start);let co=Array(N).fill(0);for(let i of cycle){charge("C-dual-verify",2);let {l,r,c}=rows[i];co[l]+=c;co[r]+=c}if(co.some(x=>x!==0)||!cycle.length)throw Error("bad dual");return {w,a,lo,hi,rounds,rows:rows.length,dual:cycle.map(i=>rows[i].z),rhs:cycle.length}}
 let x2=d.filter((_,i)=>i%2===1).map((v,i)=>v-d[2*i]);let min=Infinity;for(let {l,r,c} of rows){charge("C-primal-verify",3);let z=c*(x2[l]+x2[r]);if(z<2)throw Error("bad primal");min=Math.min(min,z)}return {w,a,lo,hi,rounds,rows:rows.length,x2,minMargin2:min}
 }
 outer:for(let w=2;w<=Math.min(8,B+2);w++)for(let a=2-w;a<=0;a++){let r=solve(w,a);trials.push(r);if(r.x2){C=r;break outer}}
 if(!C)throw Error("bounded C no witness");
 }
 cold[arm]=delta(start);
 storage[arm]=arm==="C"?JSON.stringify({a:C.a,w:C.w,x2:C.x2}).length:JSON.stringify({t,B}).length;
 }
 if(repeat&&JSON.stringify(C.x2)!==JSON.stringify(prior.first.C.x2))throw Error("old C mismatch");
 const footprint={A:[-B,B+1],B:[-B,1],C:[C.a,C.a+C.w-1]};
 function bond(read,i,arm){let raw=0,sites=new Set();function bit(j){raw++;charge(arm+"-raw-read");sites.add(j);return read(j)}
 function lab(j){charge(arm+"-lookup");return g(4*bit(j-1)+2*bit(j)+bit(j+1))}
 let x2;if(arm==="C"){let k=0;for(let j=C.a;j<C.a+C.w;j++){charge("C-index-arithmetic");k=2*k+bit(i+j)}charge("C-lookup");x2=C.x2[k]}
 else{let l=Array.from({length:B},(_,j)=>lab(i-j)),L=1;while(L<B){charge(arm+"-run-compare");if(l[L]===l[L-1])break;L++}
 if(arm==="A"){let r=Array.from({length:B},(_,j)=>lab(i+1+j)),R=1;while(R<B){charge("A-run-compare");if(r[R]===r[R-1])break;R++}charge("A-bond-arithmetic",3);x2=l[0]*L+r[0]*R}else{charge("B-bond-arithmetic",2);x2=2*l[0]*L}}
 let s0=2*bit(i)-1,s1=2*bit(i+1)-1;charge(arm+"-endpoint-arithmetic",4);return {J2:x2*s0*s1,raw,unique:sites.size}
 }
 function verify(read,i,l,r,arm){charge(arm+"-sign-field-verify",8);let f=g(4*read(i-1)+2*read(i)+read(i+1))*(2*read(i)-1),h2=l.J2*(2*read(i-1)-1)+r.J2*(2*read(i+1)-1);if(f*h2<2)throw Error("sign mismatch "+t+" "+arm);return f*h2}
 let exhaustive={};
 for(let arm of ["A","B","C"]){let [a,b]=footprint[arm],lo=Math.min(-1,a-1),hi=Math.max(1,b),width=hi-lo+1;if(width>12){exhaustive[arm]={width,guard:"union > 12"};continue}
 let start=spent,min=Infinity;for(let z=0;z<1<<width;z++){let read=j=>{if(j<lo||j>hi)throw Error("outside union");return z>>(hi-j)&1};min=Math.min(min,verify(read,0,bond(read,-1,arm),bond(read,0,arm),arm))}
 exhaustive[arm]={width,checks:1<<width,minMargin2:min,cost:delta(start)}}
 let seed=0x52454544;function rand(){charge("fixture-prng",3);seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 let ledger=[];
 for(let n of [64,256,1024])for(let type of ["random","minus","plus","alternating"]){
 payload(16*n+4096);let bits=Array.from({length:n},(_,i)=>type==="random"?rand()&1:type==="minus"?0:type==="plus"?1:i&1);
 for(let mode of repeat?["finite"]:["finite","ring"]){
 let read=mode==="ring"?j=>bits[(j%n+n)%n]:j=>{if(j<0||j>=n)throw Error("out of bounds");return bits[j]};
 // Match common legal interior across arms; finite supplied input is not implicitly wrapped.
 let begin=mode==="ring"?0:Math.max(...Object.values(footprint).map(([a])=>1-a)),end=mode==="ring"?n-1:n-1-Math.max(...Object.values(footprint).map(([a,b])=>b));
 for(let arm of ["A","B","C"]){let start=spent,bs=[];let firstBond=mode==="ring"?0:begin-1,lastBond=end;
 for(let i=firstBond;i<=lastBond;i++)bs.push(bond(read,i,arm));let warm=delta(start);start=spent;let min=Infinity;
 for(let i=begin;i<=end;i++){let l=mode==="ring"?bs[(i+n-1)%n]:bs[i-1-firstBond],r=bs[i-firstBond];min=Math.min(min,verify(read,i,l,r,arm))}
 ledger.push({n,type,mode,arm,sites:end-begin+1,bonds:bs.length,warm,verification:delta(start),raw:bs.reduce((s,b)=>s+b.raw,0),uniqueSum:bs.reduce((s,b)=>s+b.unique,0),minMargin2:min,maxAbsJ2:Math.max(...bs.map(b=>Math.abs(b.J2)))})
 }
 }}
 // A one-bond warm cost from a fixed uniform window, for cold single-use comparison.
 let single={};for(let arm of ["A","B","C"]){let start=spent,b=bond(()=>0,0,arm);let warm=delta(start);single[arm]={warm,coldPlusWarm:cold[arm]+warm,raw:b.raw,unique:b.unique}}
 return {t,B,repeat,C,trials,cold,storage,footprint,exhaustive,ledger,single}
 }
 const startIndex=feasible.findIndex(x=>x.t===previousWindow.next);if(startIndex!==7||previousWindow.partial!==null||previous!==8968266)throw Error('unexpected prior cursor');
 for(let i=startIndex;i<startIndex+1;i++){let {t,B}=feasible[i];partial={t,B,startingSpend:spent};try{results.push(fixture(t,B,false));partial=null}catch(e){partial.error=String(e);break}}
 return {previous,spent,counts,results,partial,next:partial?.t??feasible[startIndex+results.length].t,peakModeledPayload,payloadModel:'2 MiB base reserve + 256 bytes per conservative live modeled entry; excludes actual runtime allocator/heap; per solver 16V+8M+4096 and per batch 16n+4096 entries'};
}

console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2]||'prefix.json','utf8')),JSON.parse(fs.readFileSync(process.argv[3]||'window-third-ledger.json','utf8'))),null,2));
