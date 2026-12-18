console.log(JSON.stringify((function run(){
const n=12, prior=8719545, cap=10000000-prior, rows=[], phases=[];let used=0,phase,end=cap, cursor;
const bit=i=>1<<(n-1-i), spin=(a,i)=>(a&bit(i))?-1:1;
function tick(k,v=1){if(used+v>end||used+v>cap)throw Error("meter "+k);used+=v;phase.counts[k]=(phase.counts[k]||0)+v}
function measure(name,bound,fn){phase={cursor,name,bound,counts:{}};phases.push(phase);end=cap;let start=used;tick("guard");if(used+bound>cap)throw Error("original preflight");end=used+bound;let v=fn();phase.cost=used-start;return {v,cost:phase.cost}}
function setup(E,x,D){let S=[],F=[],roots=[],walk=[],K=0;for(let i=0;i<n;i++){tick("site scan");if(D&bit(i))S.push(i)}let adj=Array.from({length:n},()=>[]);
for(let [u,v,w] of E){tick("edge acquire");if((D&bit(u))&&(D&bit(v))){let j=F.length;F.push([u,v,w]);K+=w*spin(x,u)*spin(x,v);tick("target");adj[u].push([v,j]);adj[v].push([u,j]);tick("adjacency write",2)}}
let seen=new Set;for(let i of S){tick("root scan");if(seen.has(i))continue;roots.push(i);let q=[i];seen.add(i);for(let u of q)for(let [v,j] of adj[u]){tick("arc");if(!seen.has(v)){seen.add(v);q.push(v);walk.push([u,v,j])}}}
let cyc=F.length===n;tick("cycle check");if(F.length-walk.length!==(cyc?1:0))throw Error("topology");return {E,x,D,S,F,roots,walk,K,cyc,N:2**S.length}}
function abs(s,q){let a=s.x&~s.D;for(let i=0;i<s.S.length;i++){tick("candidate bit assembly");if(q&(1<<(s.S.length-1-i)))a|=bit(s.S[i])}return a}
function full(E,a,b){let e=0;for(let [u,v,w] of E){tick("full pair energy term");e+=w*(spin(a,u)*spin(a,v)+spin(b,u)*spin(b,v))}return e}
function active(s,a){let e=0;for(let [u,v,w] of s.F){tick("active energy term");e+=w*spin(a,u)*spin(a,v)}return e}
function serial(v){let q=JSON.stringify(v);tick("serialized character",q.length);if(q.length>128*1024*1024)throw Error("payload");return q.length}
function sparse(s,ignore=false){let m=s.F.length,T=Array.from({length:m+1},()=>new Map),par=s.cyc&&!ignore;const key=(e,p)=>par?2*e+(p===-1?1:0):e;T[m].set(key(0,1),1);tick("terminal write");
for(let i=m-1;i>=0;i--)for(let [k,c] of T[i+1]){tick("key visit");let e=par?Math.floor(k/2):k,p=par&&k%2!==0?-1:1;for(let z of [1,-1]){let a=key(e+s.F[i][2]*z,p*z);tick("key lookup");let v=T[i].get(a)||0;tick("count add");T[i].set(a,v+c);tick("table write")}}
let table=T.map(t=>{let a=[];for(let v of t){tick("table entry copy");a.push(v)}// Bottom-up merge sort: at most L comparisons and L writes per pass.
for(let w=1;w<a.length;w*=2){let b=[];for(let l=0;l<a.length;l+=2*w){let i=l,j=Math.min(l+w,a.length),mid=j,h=Math.min(l+2*w,a.length);while(i<mid||j<h){let left;if(i<mid&&j<h){tick("sort comparison");left=a[i][0]<=a[j][0]}else left=i<mid;tick("sort move");b.push(left?a[i++]:a[j++])}}a=b}return a});
return {table,count:(i,e,p)=>{tick("rank lookup");return T[i].get(key(e,p))||0},entries:table.reduce((a,b)=>a+b.length,0)}}
function binomial(s){let m=s.F.length,B=[],P=Array(m+1).fill(1);for(let i=0;i<=m;i++){B[i]=[];for(let k=0;k<=i;k++){let v=k===0||k===i?1:B[i-1][k-1]+B[i-1][k];tick("binomial cell");B[i].push(v)}}for(let i=m-1;i>=0;i--){tick("suffix sign");P[i]=P[i+1]*s.F[i][2]}
return {table:[B,P],count:(i,e,p)=>{tick("binomial query");let l=m-i,k=(l-e)/2;if(!Number.isInteger(k)||k<0||k>l)return 0;tick("parity check");if(s.cyc&&((k%2?-1:1)*P[i]!==p))return 0;tick("binomial lookup");return B[l][k]}}}
function unrank(s,c,r){let nr=2**s.roots.length,q=Math.floor(r/nr),root=r%nr,e=s.K,p=1,z=[];tick("rank split");for(let i=0;i<s.F.length;i++){let w=s.F[i][2],k=c(i+1,e-w,p);tick("branch");if(q<k){z.push(1);e-=w}else{q-=k;z.push(-1);e+=w;if(s.cyc)p=-p}}if(q||e||(s.cyc&&p!==1))throw Error("unrank residual");let a=s.x&~s.D,t=[];for(let i=0;i<s.roots.length;i++){tick("root lift");t[s.roots[i]]=root&(1<<i)?-1:1}for(let [u,v,j] of s.walk){tick("edge lift");t[v]=t[u]*z[j]}for(let i of s.S){tick("spin assembly");if(t[i]===-1)a|=bit(i)}return a}
function rank(s,c,a){let e=s.K,p=1,q=0,r=0;for(let i=0;i<s.F.length;i++){let [u,v,w]=s.F[i];tick("rank edge");if(spin(a,u)*spin(a,v)===-1){q+=c(i+1,e-w,p);e+=w;if(s.cyc)p=-p}else e-=w}for(let i=0;i<s.roots.length;i++){tick("rank root");if(spin(a,s.roots[i])===-1)r|=1<<i}if(e||(s.cyc&&p!==1))throw Error("rank residual");return q*2**s.roots.length+r}
// Independent forward vertex-space full-pair-energy count on a path.
function vertexCount(s,a){
 let target=0, D=s.D;
 const b=(v,i)=>((v>>>(n-1-i))&1), allowed=i=>{tick("vertex allowed");return b(D,i)?[0,1]:[b(a,i)]};
 const energy=(p,q,i,w)=>w*((p===q?1:-1)+((p^b(D,i-1))===(q^b(D,i))?1:-1));
 for(let i=1;i<n;i++){tick("vertex target");target+=energy(b(a,i-1),b(a,i),i,s.E[i-1][2])}
 let T=[new Map,new Map];
 for(let p of allowed(0)){tick("vertex init");T[p].set(0,1)}
 for(let i=1;i<n;i++){let U=[new Map,new Map], choices=allowed(i),w=s.E[i-1][2];
 for(let p=0;p<2;p++)for(let [e,c] of T[p]){tick("vertex state");for(let q of choices){tick("vertex transition");let k=e+energy(p,q,i,w);tick("vertex lookup");let v=U[q].get(k)||0;tick("vertex count add");U[q].set(k,v+c);tick("vertex write")}}T=U}
 tick("vertex final",3);return {target,count:(T[0].get(target)||0)+(T[1].get(target)||0)}
}
function membership(a,v){let lo=0,hi=a.length-1;while(lo<=hi){tick("sample membership");let m=(lo+hi)>>1;if(a[m]===v)return true;if(a[m]<v)lo=m+1;else hi=m-1}return false}
function one(regime,D,x){cursor={regime,D,x};let d=0;for(let i=0;i<n;i++)if(D&bit(i))d++;let N=2**d; let bounds={}, Zbound=N; let M=(p,f)=>measure(p,bounds[p]??bounds.default,f);
let E=Array.from({length:n-1},(_,i)=>[i,i+1]).map(([u,v],i)=>[u,v,regime==="powers"?2**i:(i%2?-1:1)*(regime==="unit"?1:1+i%3)]);
// Bound each complete row before any experimental phase; active edge suffix cardinalities are bounded by 2^l and signed energy range.
let F0=E.filter(([u,v])=>(D&bit(u))&&(D&bit(v))),m=F0.length, roots=d-m, sum=0,L=[1];
for(let i=m-1;i>=0;i--){sum+=Math.abs(F0[i][2]);L.push(Math.min(2**(m-i),2*sum+1))}
let entries=L.reduce((a,b)=>a+b,0), sortBound=L.reduce((a,b)=>a+2*b*Math.ceil(Math.log2(b)),0);
if(regime==="unit"){let b=1;for(let i=1;i<=Math.floor(m/2);i++)b=b*(m-i+1)/i;Zbound=2**roots*b}
const add=(p,b)=>bounds[p]=Math.ceil(b);
add("shared",20*n+20);add("oracle",n+N*(d+n+3)+10);add("A_build",N*(d+m+9)+10);
add("B_build",sortBound+50*entries+100*(m+1));add("C_build",100*(m+1)*(m+1));
// At each layer there are at most 2^d prefixes and at most 2*(4*sumActive+1) last-bit/energy states; only active edges vary full pair energy. At most 9 ticks per state, plus layer overhead.
// Each vertex layer has no more states than distinct assignment prefixes, independently of energy width. Bound nine ticks/state plus generous setup and overhead.
let prefixD=0,prefixStates=0;for(let i=0;i<n-1;i++){if(D&bit(i))prefixD++;prefixStates+=2**prefixD}const vertexBound=9*prefixStates+15*n+100;
for(let a of regime==="unit"?["B","C"]:["B"]){add(a+"_draw",3*(8*n+20));add(a+"_verify",3*(40*n+60+vertexBound)+100)}
add("A_draw",2*Zbound+10);add("rng_words",2*Zbound*(d+2)+10);add("D_attempts",N*(2*d+m+4)+10);add("metrics",Zbound*(m+2)+10);
let activeNames=["shared","oracle","A_build","B_build","B_draw","B_verify","A_draw","rng_words","D_attempts","metrics",...(regime==="unit"?["C_build","C_draw","C_verify"]:[])];
let totalBound=activeNames.reduce((a,p)=>a+bounds[p]+1,0);
measure("row_preflight",1000,()=>{tick("preflight edge/bit/bound accounting",14*n+10*m+activeNames.length);return totalBound});
if(used+totalBound>cap)throw Error("whole-row preflight: need "+totalBound+" remaining "+(cap-used));
let sh=M("shared",()=>{tick("guard D scan",n);return setup(E,x,D)}),s=sh.v,y=x^D;
let oracle=M("oracle",()=>{let A=[],base=full(E,x,y);for(let q=0;q<N;q++){let a=abs(s,q);tick("oracle comparison");if(full(E,a,a^D)===base){A.push(a);tick("oracle store")}}return A});
let A=M("A_build",()=>{let list=[];for(let q=0;q<N;q++){let a=abs(s,q);tick("energy comparison");if(active(s,a)===s.K){list.push(a);tick("list write")}}return {list,payload:serial(list)}});
let Z=A.v.list.length;if(Z>Zbound)throw Error("rank cardinality bound");if(!Z||JSON.stringify(A.v.list)!==JSON.stringify(oracle.v))throw Error("oracle mismatch");
let checks=0, result={};for(let name of regime==="unit"?["B","C"]:["B"]){let build=M(name+"_build",()=>{let p=name==="B"?sparse(s):binomial(s);let z=p.count(0,s.K,1)*2**s.roots.length;tick("root multiplier");if(z!==Z)throw Error("count mismatch "+name);return {p,payload:serial(p.table)}}),c=build.v.p.count;
let sampledRanks=[...new Set([0,Z-1,Math.floor(Z/2)])];
let draw=M(name+"_draw",()=>{let a=[];for(let r of sampledRanks){let before=used;let mask=unrank(s,c,r);tick("pair output");a.push({r,mask,cost:used-before})}return a});
let drawPer=2+2*s.F.length+s.roots.length+s.walk.length+s.S.length;
if(draw.v.some(a=>a.cost!==drawPer))throw Error("fixed draw tariff mismatch");
let v=M(name+"_verify",()=>{let seen=new Set,base=full(E,x,y),samples=[];
for(let {r,mask:a} of draw.v){let b=a^D,mask=x^a;tick("support check");
if(seen.has(a)||(a&~D)!==(x&~D)||(y^mask)!==b||full(E,a,b)!==base||rank(s,c,a)!==r||!membership(A.v.list,a))throw Error("sample bijection "+name);
seen.add(a);let reverse=setup(E,a,D);tick("reverse check");let vc=vertexCount(s,a);
if(vc.target!==base||vc.count!==Z||reverse.K!==s.K||reverse.D!==s.D||c(0,reverse.K,1)*2**reverse.roots.length!==Z||unrank(reverse,c,rank(reverse,c,x))!==x)throw Error("reverse "+name);
samples.push({r,a,b,reverseCount:vc.count,fullEnergy:vc.target});}return samples});
checks+=v.v.length;result[name]={build:build.cost,draw:draw.cost-1,drawPer,payload:build.v.payload,entries:build.v.p.entries??null,verify:v.cost,samples:v.v,coverage:"sampled rank/inverse/reverse; exhaustive A and full-energy oracle counts and A support"}
}
let Aread=M("A_draw",()=>{for(let r=0;r<Z;r++){tick("list read");if(A.v.list[r]===undefined)throw Error("list");tick("pair output")}});
let rng=M("rng_words",()=>{let bits=Math.ceil(Math.log2(Z)),W=2**bits,sum=0,hits=0;for(let j=0;j<W;j++){let k=0;for(let i=bits-1;i>=0;i--){tick("rank bit");sum++;k=2*k+((j>>i)&1)}tick("rank bound test");sum++;if(k<Z)hits++}if(hits!==Z)throw Error("rng");return {bits,W,sum}});
let reject=M("D_attempts",()=>{let hits=0,self=0,sum=0,accepted=[];for(let q=0;q<N;q++){let before=used;tick("candidate random bit",d);let a=abs(s,q);tick("energy comparison");let ok=active(s,a)===s.K;tick("pair output");sum+=used-before;if(ok){hits++;accepted.push(a)}if(!ok||a===x)self++}if(hits!==Z||JSON.stringify(accepted)!==JSON.stringify(A.v.list))throw Error("rejection support");return {sum,hits,self}});
let metrics=M("metrics",()=>{let geo=0,proper=0,targetProtected=0;for(let a of A.v.list){let mask=x^a,good=true;for(let [u,v] of s.F){tick("geometry edge");if(!!(mask&bit(u))!==!!(mask&bit(v)))good=false}tick("support metrics");if(good)geo++;if(mask&&mask!==D)proper++;if(d>1&&(mask&bit(0))&&!(mask&bit(s.S.at(-1))))targetProtected++}return {geo,proper,targetProtected,unordered:D?Z/2:1}});
if(regime==="powers"&&Z!==metrics.v.geo)throw Error("powers support");
let parity=null;if(s.cyc){parity=M("parity_negative_control",()=>{let p=sparse(s,true),q=sparse(s),wrong=p.count(0,s.K,1)*2**s.roots.length,forbidden=q.count(0,s.K,-1)*2**s.roots.length;if(wrong!==Z+forbidden)throw Error("parity partition");let infeasible=null;if(regime==="unit"){let c=binomial(s);let k=s.K===n?n-2:s.K+2;if(k>n)k=s.K-2;let good=c.count(0,k,1),bad=c.count(0,k,-1);if(good!==0||bad===0||q.count(0,k,1)!==good||q.count(0,k,-1)!==bad)throw Error("parity infeasible control");infeasible={energy:k,good,bad}}return {wrong,forbidden,infeasible}}).v}
let horizon={};for(let h of [1,8,64]){let a={A:sh.cost+A.cost+h*(Aread.cost-1+rng.v.sum)/Z,D_resample:sh.cost+h*reject.v.sum/Z,D_fixed:sh.cost+h*reject.v.sum/N};for(let [k,v] of Object.entries(result))a[k]=sh.cost+v.build+h*(v.drawPer+rng.v.sum/Z);horizon[h]=a}
rows.push({regime,D,x,y,E,K:s.K,N,Z,shared:sh.cost,A:{build:A.cost,draw:Aread.cost-1,payload:A.v.payload},...result,oracle:oracle.cost,checks,rng:rng.v,reject:reject.v,metrics:metrics.v,parity,horizon,countBits:Math.floor(Math.log2(Z))+1,energyMagnitudeBits:Math.max(1,Math.ceil(Math.log2(1+s.F.reduce((v,e)=>v+Math.abs(e[2]),0))))})}
let failure=null;try{one("powers",4095,2730)}catch(e){failure={cursor,error:String(e)}}
let summary={};for(let regime of ["unit","mixed","powers"]){let rr=rows.filter(r=>r.regime===regime);summary[regime]={rows:rr.length,checks:rr.reduce((a,r)=>a+r.checks,0),gain:rr.filter(r=>r.Z>r.metrics.geo).length,winners:Object.fromEntries([1,8,64].map(h=>[h,rr.reduce((a,r)=>{let vals=Object.entries(r.horizon[h]).filter(([k])=>k!=="D_fixed");let m=Math.min(...vals.map(v=>v[1])),k=vals.filter(v=>v[1]===m).map(v=>v[0]).join("+");a[k]=(a[k]||0)+1;return a},{})])),full:rr.filter(r=>r.D===4095).map(r=>({x:r.x,K:r.K,Z:r.Z,geo:r.metrics.geo,parity:r.parity,horizon:r.horizon,A:r.A,B:r.B,C:r.C}))}}
return {prior,used,cumulative:prior+used,cap:10000000,failure,summary,rows,phases,limitations:"N12 second full-disagreement powers path only; merge-sort tariff replaces insertion sort; tighter prefix-state vertex bound; exhaustive A and full-energy oracle and D support, exact B count, only three B ranks per input; independent vertex forward full-pair count at each sampled reverse state; no full B mask-set claim. B modeled draw tariff constant by loop structure and checked on sampled ranks. Named operation counts not timing, ASCII serialization not heap; guard proxy and some bookkeeping excluded; not independent review."}
})(),null,2));
