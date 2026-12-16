// Node.js replay: node cadence-prefix.js
console.log(JSON.stringify((function cadencePrefix(){
 const cap=10000000, limit=8192;let count=0, maxBits=0, meter={};const charge=(k,n=1)=>{if(count+n>cap)throw Error("operation cap");count+=n;meter[k]=(meter[k]||0)+n};
 const bits=n=>{const a=n<0n?-n:n;return a===0n?1:a.toString(2).length};
 const bound=(...n)=>{if(Math.max(...n)>limit)throw Error("conservative bit cap")};
 const abs=x=>x<0n?-x:x;
 function rat(a,b=1n){if(b===0n)throw Error("zero denominator");bound(bits(a),bits(b));if(b<0n){a=-a;b=-b}let x=abs(a),y=b;while(y){charge("gcd_remainder");[x,y]=[y,x%y]}charge("normalization_division",2);a/=x;b/=x;maxBits=Math.max(maxBits,bits(a),bits(b));return [a,b]}
 const q=(a,b=1)=>rat(BigInt(a),BigInt(b)), z=q(0), o=q(1);
 function add(a,b){charge("rational_add");bound(Math.max(bits(a[0])+bits(b[1]),bits(b[0])+bits(a[1]))+1,bits(a[1])+bits(b[1]));return rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1])}
 function sub(a,b){charge("rational_sub");bound(Math.max(bits(a[0])+bits(b[1]),bits(b[0])+bits(a[1]))+1,bits(a[1])+bits(b[1]));return rat(a[0]*b[1]-b[0]*a[1],a[1]*b[1])}
 function mul(a,b){charge("rational_mul");bound(bits(a[0])+bits(b[0]),bits(a[1])+bits(b[1]));return rat(a[0]*b[0],a[1]*b[1])}
 function div(a,b){charge("rational_div");bound(bits(a[0])+bits(b[1]),bits(a[1])+bits(b[0]));return rat(a[0]*b[1],a[1]*b[0])}
 const zero=a=>{charge("zero_test");return a[0]===0n}, eq=(a,b)=>{charge("equality_test");return a[0]===b[0]&&a[1]===b[1]}, legal=a=>{charge("range_test");return a[0]>0n&&a[0]<a[1]};
 const mat=(r,c,fn)=>Array.from({length:r},(_,i)=>Array.from({length:c},(_,j)=>{charge("coefficient_construction");return fn(i,j)}));
 const eye=n=>mat(n,n,(i,j)=>i===j?o:z), zeros=(r,c)=>mat(r,c,()=>z), diag=a=>mat(a.length,a.length,(i,j)=>i===j?a[i]:z);
 const mm=(A,B)=>mat(A.length,B[0].length,(i,j)=>{let s=z;for(let k=0;k<B.length;k++){charge("matrix_coefficient_visit");if(!zero(A[i][k])&&!zero(B[k][j]))s=add(s,mul(A[i][k],B[k][j]))}return s});
 const ma=(A,B)=>mat(A.length,A[0].length,(i,j)=>add(A[i][j],B[i][j])), ms=(A,B)=>mat(A.length,A[0].length,(i,j)=>sub(A[i][j],B[i][j]));
 const block=(A,B,C,D)=>mat(A.length+C.length,A[0].length+B[0].length,(i,j)=>i<A.length?(j<A[0].length?A[i][j]:B[i][j-A[0].length]):(j<C[0].length?C[i-A.length][j]:D[i-A.length][j-C[0].length]));
 const slice=(A,r,c,n,m)=>mat(n,m,(i,j)=>A[r+i][c+j]);
 const same=(A,B)=>A.every((r,i)=>r.every((x,j)=>eq(x,B[i][j])));
 const check=(b,s)=>{if(!b)throw Error(s)};
 function inverse(A){let n=A.length,I=eye(n),T=mat(n,2*n,(i,j)=>j<n?A[i][j]:I[i][j-n]);let rank=0;for(let c=0;c<n;c++){let p=rank;while(p<n&&zero(T[p][c]))p++;if(p===n)continue;[T[rank],T[p]]=[T[p],T[rank]];let d=T[rank][c];for(let j=0;j<2*n;j++)T[rank][j]=div(T[rank][j],d);for(let i=0;i<n;i++)if(i!==rank&&!zero(T[i][c])){let f=T[i][c];for(let j=0;j<2*n;j++)T[i][j]=sub(T[i][j],mul(f,T[rank][j]))}rank++}return {rank,inv:rank===n?slice(T,0,n,n,n):null}}
 function power(M,k){let R=eye(M.length),B=M;while(k){if(k&1)R=mm(R,B);k=Math.floor(k/2);if(k)B=mm(B,B)}return R}
 const fmt=x=>`${x[0]}/${x[1]}`, fmtM=A=>A.map(r=>r.map(fmt));
 const half=q(1,2), third=q(1,3), neg=q(-1,2), quarter=q(1,4), eighth=q(1,8);
 const fixtures=[{id:"source-damped",m:1,B:[[neg]],F:diag([half])},{id:"source-alias",m:1,B:[[q(-3)]],F:diag([half])},{id:"source-coupled",m:2,B:[[neg,quarter],[quarter,neg]],F:diag([half,third])}];
 for(const m of [2])for(const coupled of [false,true])for(const mixed of [false,true])fixtures.push({id:`m${m}-${coupled?"coupled":"diagonal"}-${mixed?"mixed":"uniform"}`,m,B:mat(m,m,(i,j)=>i===j?neg:coupled&&Math.abs(i-j)===1?eighth:z),F:diag(Array.from({length:m},(_,i)=>mixed&&i%2?third:half))});
 const rows=[];let sourceChecks={}, wrongTests=0,wrongFailures=0;
 for(const f of fixtures){let {m,B,F}=f,I=eye(m),O=zeros(m,m),D=diag(Array(m).fill(half)),M=block(ma(I,mm(D,B)),mm(D,F),B,F);
 for(const k of [1,2,4,8,16]){let start=count,N=power(M,k),P=slice(N,0,0,m,m),Q=slice(N,0,m,m,m),R=slice(N,m,0,m,m),S=slice(N,m,m,m,m),qi=inverse(Q);let row={fixture:f.id,k,rank:qi.rank,m,arms:[]};
 if(!qi.inv){row.native=false;row.full=false;row.reason="rank";if(f.id==="source-alias"&&k===2){check(same(N,mat(2,2,(i,j)=>i===j?q(-1,2):z)),"alias source mismatch");sourceChecks.alias=true}}
 else{let T=mm(mm(Q,S),qi.inv),A=ma(P,T),E=ms(mm(T,P),mm(Q,R)),nat=E.every((r,i)=>r.every((x,j)=>i===j?legal(x):zero(x)));row.native=nat;row.full=true;row.E=fmtM(E);
 if(f.id==="source-damped"&&k===2){check(same(N,[[q(7,16),q(5,16)],[q(-5,8),q(1,8)]])&&eq(E[0][0],q(1,4)),"damped source mismatch");check(!eq(div(sub(P[0][0],o),R[0][0]),div(Q[0][0],S[0][0])),"direct control mismatch");sourceChecks.damped=true}
 if(f.id==="source-coupled"&&k===2){check(same(E,[[q(129,514),q(-5,771)],[q(13,1542),q(511,4626)]])&&!nat,"coupled source mismatch");sourceChecks.coupled=true}
 for(const mixed of [false,true]){let Dp=diag(Array.from({length:m},(_,i)=>mixed&&i%2?third:half)),Di=inverse(Dp).inv,G=mm(mm(Di,E),Dp),Bp=mm(Di,ms(ms(A,I),E)),J=ma(I,mm(Dp,Bp)),Mp=block(J,mm(Dp,G),Bp,G),Gi=inverse(G).inv;check(!!Gi,"singular retention");let L=mm(Gi,Di),H=block(I,O,mm(L,ms(P,J)),mm(L,Q)),Hi=inverse(H).inv;check(!!Hi,"singular H");check(same(mm(H,N),mm(Mp,H))&&same(mm(H,Hi),eye(2*m))&&same(mm(Hi,H),eye(2*m))&&same(slice(H,0,0,m,2*m),slice(eye(2*m),0,0,m,2*m)),"corrected conjugacy mismatch");
 let commuting=same(E,G),bad=block(J,mm(Dp,E),Bp,E),badMatches=same(mm(H,N),mm(bad,H));check(badMatches===commuting,"negative control mismatch");if(!commuting){wrongTests++;if(!badMatches)wrongFailures++}row.arms.push({Dprime:mixed?"alternating":"scalar",G:fmtM(G),H:fmtM(H),commuting,wrong_G_matches:badMatches,corrected:true});}}
 row.operations=count-start;rows.push(row);}}
 check(Object.keys(sourceChecks).length===3,"missing source controls");
 return {schema:"cadence-compiler-prefix-v1",fixtures:fixtures.map(f=>f.id),rows,sourceChecks,wrongTests,wrongFailures,operations:count,meter,maxBits,stop:"complete first seven fixture classification prefix; no execution schedule evaluated"};
})(),null,2));
