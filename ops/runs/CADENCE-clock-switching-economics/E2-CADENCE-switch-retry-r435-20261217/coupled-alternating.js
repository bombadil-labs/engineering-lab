// Recovered continuation, adapted from pinned coupled-prefix-repaired.js 7695cf7684092d164aae5f272fa2d7b74877e1cc; same arithmetic, new schedule and cumulative cap.
console.log(JSON.stringify((function experiment(){
 const cap=1920751, limit=8192;let count=0,maxBits=0,meter={},phase='fixture';const charge=(k,n=1)=>{if(count+n>cap)throw Error("operation cap");count+=n;k=phase+':'+k;meter[k]=(meter[k]||0)+n};
 const bits=n=>{const a=n<0n?-n:n;return a===0n?1:a.toString(2).length};
 const bound=(...n)=>{if(Math.max(...n)>limit)throw Error("conservative bit cap")};
 const abs=x=>x<0n?-x:x;
 function rat(a,b=1n){if(b===0n)throw Error("zero denominator");bound(bits(a),bits(b));if(b<0n){a=-a;b=-b}let x=abs(a),y=b;while(y){charge("gcd_remainder");[x,y]=[y,x%y]}charge("normalization_division",2);a/=x;b/=x;maxBits=Math.max(maxBits,bits(a),bits(b));return [a,b]}
 const q=(a,b=1)=>rat(BigInt(a),BigInt(b)),z=q(0),o=q(1);
 function add(a,b){charge("rational_add");bound(Math.max(bits(a[0])+bits(b[1]),bits(b[0])+bits(a[1]))+1,bits(a[1])+bits(b[1]));return rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1])}
 function sub(a,b){charge("rational_sub");bound(Math.max(bits(a[0])+bits(b[1]),bits(b[0])+bits(a[1]))+1,bits(a[1])+bits(b[1]));return rat(a[0]*b[1]-b[0]*a[1],a[1]*b[1])}
 function mul(a,b){charge("rational_mul");bound(bits(a[0])+bits(b[0]),bits(a[1])+bits(b[1]));return rat(a[0]*b[0],a[1]*b[1])}
 function div(a,b){charge("rational_div");bound(bits(a[0])+bits(b[1]),bits(a[1])+bits(b[0]));return rat(a[0]*b[1],a[1]*b[0])}
 const zero=a=>{charge("zero_test");return a[0]===0n},eq=(a,b)=>{charge("equality_test");return a[0]===b[0]&&a[1]===b[1]},legal=a=>{charge("range_test");return a[0]>0n&&a[0]<a[1]};
 const mat=(r,c,fn)=>Array.from({length:r},(_,i)=>Array.from({length:c},(_,j)=>{charge("coefficient_construction");return fn(i,j)}));
 const eye=n=>mat(n,n,(i,j)=>i===j?o:z),zeros=(r,c)=>mat(r,c,()=>z),diag=a=>mat(a.length,a.length,(i,j)=>i===j?a[i]:z);
 const mm=(A,B)=>mat(A.length,B[0].length,(i,j)=>{let s=z;for(let k=0;k<B.length;k++){charge("matrix_coefficient_visit");if(!zero(A[i][k])&&!zero(B[k][j]))s=add(s,mul(A[i][k],B[k][j]))}return s});
 const ma=(A,B)=>mat(A.length,A[0].length,(i,j)=>add(A[i][j],B[i][j])),ms=(A,B)=>mat(A.length,A[0].length,(i,j)=>sub(A[i][j],B[i][j]));
 const block=(A,B,C,D)=>mat(A.length+C.length,A[0].length+B[0].length,(i,j)=>i<A.length?(j<A[0].length?A[i][j]:B[i][j-A[0].length]):(j<C[0].length?C[i-A.length][j]:D[i-A.length][j-C[0].length]));
 const slice=(A,r,c,n,m)=>mat(n,m,(i,j)=>A[r+i][c+j]);
 const same=(A,B)=>A.every((r,i)=>r.every((x,j)=>eq(x,B[i][j])));
 const check=(b,s)=>{if(!b)throw Error(s)};
 function inverse(A){let n=A.length,I=eye(n),T=mat(n,2*n,(i,j)=>j<n?A[i][j]:I[i][j-n]);let rank=0;for(let c=0;c<n;c++){let p=rank;while(p<n&&zero(T[p][c]))p++;if(p===n)continue;[T[rank],T[p]]=[T[p],T[rank]];let d=T[rank][c];for(let j=0;j<2*n;j++)T[rank][j]=div(T[rank][j],d);for(let i=0;i<n;i++)if(i!==rank&&!zero(T[i][c])){let f=T[i][c];for(let j=0;j<2*n;j++)T[i][j]=sub(T[i][j],mul(f,T[rank][j]))}rank++}return {rank,inv:rank===n?slice(T,0,n,n,n):null}}
 function power(M,k){let R=eye(M.length),B=M;while(k){if(k&1)R=mm(R,B);k=Math.floor(k/2);if(k)B=mm(B,B)}return R}
 const fmt=x=>`${x[0]}/${x[1]}`,fmtM=A=>A.map(r=>r.map(fmt));
 const half=q(1,2),third=q(1,3),neg=q(-1,2),quarter=q(1,4),eighth=q(1,8);
 const m=2,B=[[neg,quarter],[quarter,neg]],F=diag([half,third]),D=diag([half,half]),Dp=D,I=eye(m),O=zeros(m,m),I4=eye(4),M=block(ma(I,mm(D,B)),mm(D,F),B,F);
 const arms=["fine","powered","native-direct","native-decode","full-direct","full-decode"];
 const fmtV=v=>v.map(fmt),sameV=(a,b)=>a.every((x,i)=>eq(x,b[i]));
 function dot(a,v){let s=mul(a[0],v[0]);charge("coefficient_visit");for(let i=1;i<a.length;i++){charge("coefficient_visit");s=add(s,mul(a[i],v[i]))}return s}
 function mv(A,v){return A.map(a=>{charge("vector_slot");return dot(a,v)})}
 function cell(b,g,d,v,native){let h=v.slice(0,m),c=v.slice(m),cc=b.map((row,i)=>{charge("vector_slot");let ret;if(native){charge("coefficient_visit");ret=mul(g[i][i],c[i])}else ret=dot(g[i],c);return add(dot(row,h),ret)});return h.map((x,i)=>{charge("vector_slot");charge("coefficient_visit");return add(x,mul(d[i][i],cc[i]))}).concat(cc)}
 function tri(H,v){charge("retained_h",m);return v.slice(0,m).concat(mv(H.slice(m),v))}
 const orig={k:1,h:I4,hi:I4,b:B,g:F,eligible:true,native:true};
 const states=[Array(4).fill(z),...Array.from({length:4},(_,j)=>Array.from({length:4},(_,i)=>i===j?o:z)),Array(4).fill(o)];
 function oracle(steps,input){phase="oracle";let v=input,read=[];for(const k of steps){for(let i=0;i<k;i++)v=cell(B,F,D,v,true);read.push(v.slice(0,m))}return {v,read}}
 function entry(cache,k,arm){phase="lookup";charge("cache_lookup");if(cache.strides.has(k))return cache.strides.get(k);phase="prepare";let e;
 if(k===1)e={...orig,n:M};else{let n=power(M,k);if(arm==="powered")e={k,n};else{let P=slice(n,0,0,m,m),Q=slice(n,0,m,m,m),R=slice(n,m,0,m,m),S=slice(n,m,m,m,m),qi=inverse(Q);if(!qi.inv)e={k,n,eligible:false,native:false,rank:qi.rank};else{
 let T=mm(mm(Q,S),qi.inv),A=ma(P,T),E=ms(mm(T,P),mm(Q,R)),nat=E.every((r,i)=>r.every((x,j)=>i===j?legal(x):zero(x))),Di=inverse(Dp).inv,G=mm(mm(Di,E),Dp),Bp=mm(Di,ms(ms(A,I),E)),J=ma(I,mm(Dp,Bp)),Mp=block(J,mm(Dp,G),Bp,G),Gi=inverse(G).inv;check(!!Gi,"singular retention");let L=mm(Gi,Di),H=block(I,O,mm(L,ms(P,J)),mm(L,Q)),Hi=inverse(H).inv;check(!!Hi,"singular H");
 phase="verify";check(same(mm(H,n),mm(Mp,H))&&same(mm(H,Hi),I4)&&same(mm(Hi,H),I4)&&same(slice(H,0,0,m,4),slice(I4,0,0,m,4)),"conjugacy or readout");
 check(same(E,[[q(129,514),q(-5,771)],[q(13,1542),q(511,4626)]])&&!nat,"pinned source retention mismatch");
 e={k,n,b:Bp,g:G,h:H,hi:Hi,eligible:arm.startsWith("full")||nat,native:nat,rank:qi.rank,E};}}
 }phase="prepare";charge("cache_insert");cache.strides.set(k,e);return e}
 function transition(cache,from,to,v,mode,final=false){if(from.k===to.k)return v;phase="lookup";charge("transition_dispatch");if(mode==="direct"){let key=from.k+":"+to.k;charge("cache_lookup");if(!cache.trans.has(key)){phase="prepare";let a=from.k===1?to.h:to.k===1?from.hi:mm(to.h,from.hi);phase="verify";check(same(slice(a,0,0,m,4),slice(I4,0,0,m,4))&&same(mm(a,from.h),to.h),"transport identity");phase="prepare";charge("cache_insert");cache.trans.set(key,a)}phase=final?"reconstruct":"convert";return tri(cache.trans.get(key),v)}
 phase=final?"reconstruct":"convert";if(from.k!==1)v=tri(from.hi,v);if(to.k!==1)v=tri(to.h,v);return v}
 const snap=()=>({...meter});function delta(before){let d={};for(const [k,v] of Object.entries(meter))if(v-(before[k]||0))d[k]=v-(before[k]||0);return d}const sum=d=>Object.values(d).reduce((a,b)=>a+b,0);
 function run(arm,steps,input,ref,cache){let before=snap(),v=input,active=orig,fallback=0,checks=0;phase="input";charge("input_read",4);for(let index=0;index<steps.length;index++){let k=steps[index];phase="dispatch";charge("step_dispatch");if(arm==="fine"){phase="apply";for(let i=0;i<k;i++)v=cell(B,F,D,v,true)}else if(arm==="powered"){let e=entry(cache,k,arm);phase="apply";v=k===1?cell(B,F,D,v,true):mv(e.n,v)}else{let e=entry(cache,k,arm),mode=arm.endsWith("direct")?"direct":"decode";if(!e.eligible){v=transition(cache,active,orig,v,mode);active=orig;phase="fallback";for(let i=0;i<k;i++){v=cell(B,F,D,v,true);fallback++}}else{v=transition(cache,active,e,v,mode);active=e;phase="apply";v=cell(e.b,e.g,Dp,v,e.native)}}phase="verify";check(sameV(v.slice(0,m),ref.read[index]),"block readout");checks+=m}
 if(arm!=="fine"&&arm!=="powered")v=transition(cache,active,orig,v,arm.endsWith("direct")?"direct":"decode",true);phase="verify";check(sameV(v,ref.v),"final state");let d=delta(before);
 let coeff=[...cache.strides.values()].flatMap(e=>[e.n,e.h,e.hi,e.b,e.g,e.E].filter(Boolean)).concat([...cache.trans.values()]);let bytes=JSON.stringify(coeff.map(fmtM)).length;check(bytes<128*1024*1024,"payload");
 return {meter:d,total:sum(d),cacheKeys:[...cache.strides.keys()],transitionKeys:[...cache.trans.keys()],serializedCoefficientBytes:bytes,final:fmtV(v),fallback,checks,classification:[...cache.strides.values()].map(e=>({k:e.k,rank:e.rank,native:e.native,eligible:e.eligible,E:e.E?fmtM(e.E):undefined}))}}
 const rows=[];let cursor=null,partial=null,stop="bounded checkpoint alternating strides 1,2, source-coupled, original D";
 try{for(const r of [1,2,6,7,16])for(let i=0;i<states.length;i++){cursor={schedule:"alternating12",r,state:i,start:count,baseline:snap()};let steps=Array.from({length:r},()=>[1,2]).flat(),ref=oracle(steps,states[i]),row={schedule:cursor.schedule,r,state:i,start:count,oracle:fmtV(ref.v),arms:{}};partial=row;for(const arm of arms){cursor.arm=arm;let cache={strides:new Map(),trans:new Map()};cursor.mode="cold";let cold=run(arm,steps,states[i],ref,cache);row.arms[arm]={cold};cursor.mode="warm";let warm=run(arm,steps,states[i],ref,cache);row.arms[arm].warm=warm;check(arm.startsWith("native")?cold.fallback===2*r&&warm.fallback===2*r:cold.fallback===0&&warm.fallback===0,"fallback count")}rows.push(row);cursor=null;partial=null}}catch(e){stop=String(e)}
 return {schema:"cadence-switch-coupled-alternating-v1",fixture:"source-coupled",Dprime:"original",priorUsed:8079249,cap,rows,used:count,meter,maxBits,stop,cursor,partial,limitations:"Exact rational shared arithmetic, same meter as preceding coupled prefix. Named counts not physical timing or RSS. Oracle separately charged; cache coefficients only."};
})(),null,2));
