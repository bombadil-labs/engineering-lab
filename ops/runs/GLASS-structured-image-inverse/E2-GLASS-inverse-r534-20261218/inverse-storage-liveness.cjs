"use strict";
// Parent basePhase extracted from 5f0aa622bd9abc6223c1952d113b1e73a263dca5:ops/runs/GLASS-root-free-chart/E1-GLASS-r460-20261217/nonsplit-fourth.cjs, export list adapted only.
function basePhase(fn,limit){
 const p=11,n=6,cap=10000000,rowBound=1500000;
 const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 function run(fn,limit){
  const c={add:0,mul:0,inverse:0,inverseMul:0,reduction:0,visit:0};let total=0;
  const tick=k=>{if(total>=limit)throw Error("phase guard");c[k]++;total++};
  const mod=x=>(x%p+p)%p,add=(a,b)=>{tick("add");return mod(a+b)},mul=(a,b)=>{tick("mul");return mod(a*b)},neg=a=>mod(-a);
  const inv=a=>{if(!a)throw Error("zero inverse");tick("inverse");let r=1,b=a,e=p-2;while(e){if(e&1){tick("inverseMul");r=mod(r*b)}e>>=1;if(e){tick("inverseMul");b=mod(b*b)}}return r};
  const z=k=>Array(k).fill(0),basis=(k,j)=>z(k).map((_,i)=>+(i===j)),eye=k=>z(k).map((_,i)=>basis(k,i)),zero=(a,b)=>z(a).map(()=>z(b)),transpose=A=>A[0].map((_,j)=>A.map(r=>r[j]));
  const dot=(a,b)=>a.reduce((s,x,i)=>{tick("visit");return add(s,mul(x,b[i]))},0);
  const mm=(A,B)=>{const T=transpose(B);return A.map(r=>T.map(v=>dot(r,v)))},mv=(A,v)=>A.map(r=>dot(r,v)),trace=A=>A.reduce((s,r,i)=>{tick("visit");return add(s,r[i])},0);
  function eliminate(A,b,onR){let k=A.length,R=A.map((r,i)=>[...r,b[i]]),rank=0;if(onR)onR(R);
    for(let j=0;j<k;j++){let i=rank;while(i<k){tick("visit");if(R[i][j])break;i++}if(i===k)continue;[R[i],R[rank]]=[R[rank],R[i]];let d=inv(R[rank][j]);for(let h=j;h<=k;h++){tick("visit");R[rank][h]=mul(R[rank][h],d)}for(let i=0;i<k;i++)if(i!==rank){tick("visit");let a=R[i][j];if(a)for(let h=j;h<=k;h++){tick("visit");R[i][h]=add(R[i][h],neg(mul(a,R[rank][h])))}}rank++}
    return {rank,solution:rank===k?R.map(r=>r[k]):null};
  }
  function charpoly(A){let k=A.length,B=eye(k),cs=[1];for(let j=1;j<=k;j++){B=mm(A,B);let d=neg(mul(trace(B),inv(j)));cs.push(d);for(let i=0;i<k;i++){tick("visit");B[i][i]=add(B[i][i],d)}}return cs.reverse()}
  function det(A){const g=charpoly(A);return A.length%2?neg(g[0]):g[0]}
  function pf(A){if(!A.length)return 1;let s=0;for(let j=1;j<A.length;j++){tick("visit");let keep=A.map((_,i)=>i).filter(i=>i!==0&&i!==j);let x=mul(A[0][j],pf(keep.map(i=>keep.map(k=>A[i][k]))));s=add(s,j%2?x:neg(x))}return s}
  function poly(f){const shift=a=>{let r=[0,...a.slice(0,n-1)],h=a[n-1];for(let i=0;i<n;i++){tick("reduction");r[i]=add(r[i],neg(mul(h,f[i])))}return r};
   const pm=(a,b)=>{let o=z(n),v=a;for(let i=0;i<n;i++){for(let j=0;j<n;j++){tick("visit");o[j]=add(o[j],mul(b[i],v[j]))}if(i+1<n)v=shift(v)}return o};
   const multmat=a=>{let v=a,C=[];for(let i=0;i<n;i++){C.push(v);if(i+1<n)v=shift(v)}return transpose(C)};
   const deriv=a=>z(n).map((_,i)=>i+1<n?mul(i+1,a[i+1]):0);
   return {shift,pm,multmat,deriv};
  }
  function makeL(f){let {pm,multmat,deriv}=poly(f);let fp=z(n).map((_,i)=>mul(i+1,f[i+1])),fp2=deriv(fp),fpi=eliminate(multmat(fp),basis(n,0)).solution;if(!fpi)throw Error("nonseparable");let half=inv(2),corr=pm(fp2,fpi).map(x=>mul(x,half));return transpose(z(n).map((_,j)=>{let w=pm(fp,basis(n,j)),d=deriv(w),q=pm(corr,w);return pm(fpi,d.map((x,i)=>add(x,neg(q[i]))))}))}
  function coeffBasis(f){let {shift,multmat}=poly(f),D=multmat(basis(n,1)),tr=[],v=basis(n,0);for(let k=0;k<=2*n-2;k++){tr.push(trace(multmat(v)));if(k<2*n-2)v=shift(v)}return {D,e:basis(n,0),tr:tr.slice(0,n),G:z(n).map((_,i)=>z(n).map((_,j)=>tr[i+j]))}}
  function rootBasis(roots){return {D:z(n).map((_,i)=>z(n).map((_,j)=>i===j?roots[i]:0)),e:z(n).map(()=>1),tr:z(n).map(()=>1),G:eye(n),L:roots.map((x,i)=>roots.map((y,j)=>i===j?0:inv(add(x,neg(y)))))}}
  function chart(L,bs,d){const {D,e,tr,G}=bs,M=mm(L,D),g=charpoly(M),M2=mm(M,M);let b=[trace(D),trace(mm(D,M2)),trace(mm(D,mm(M2,M2)))];
   const S=M.map((r,i)=>r.map((x,j)=>add(add(mul(2,x),mul(e[i],tr[j])),i===j?-1:0))),Q=mm(G,S),skew=Q.every((r,i)=>r.every((x,j)=>x===neg(Q[j][i])));let q=pf(Q),delta=det(G),T=M.map((r,i)=>r.map((x,j)=>add(i===j?1:0,neg(mul(2,x))))),spec=det(T);
   let pfIdentity=mul(q,q)===mul(delta,spec);if(d===null)return {g,b,Q,pf:q,disc:delta,spec,skew,pfIdentity,parity:g[1]===0&&g[3]===0&&g[5]===0};let pfOK=pfIdentity&&mul(d,d)===delta;let half=inv(2),orient=[d,neg(d)].map(v=>mul(add(mul(q,inv(v)),-1),half));let rel=add(g[4],add(mul(4,g[2]),mul(5,g[0])));let relation=orient.every(x=>add(mul(x,x),x)===rel);return {g,b,Q,pf:q,disc:delta,spec,orient,skew,pfOK,relation,parity:g[1]===0&&g[3]===0&&g[5]===0};
  }
  function inverse(g,b){let T=poly(g).multmat(basis(n,1)),K=zero(n*n,n*n),rhs=z(n*n);
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){let r=i*n+j;rhs[r]=i===0&&j%2===0?b[j/2]:0;for(let k=0;k<n;k++){tick("visit");K[r][i*n+k]=add(K[r][i*n+k],T[k][j]);K[r][k*n+j]=add(K[r][k*n+j],neg(T[i][k]))}K[r][r]=add(K[r][r],1)}
   let {rank,solution}=eliminate(K,rhs);if(!solution)return {rank};let B=z(n).map((_,i)=>solution.slice(i*n,(i+1)*n));let f=charpoly(B);return {rank,f};
  }
  function orientationInput(roots){let d=1;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){tick("visit");d=mul(d,add(roots[j],neg(roots[i])))}return d}
  function decode(x,chartOut){return mul(chartOut.pf,inv(add(1,mul(2,x))))}
  function enumerate(f){let out=[];for(let x=0;x<p;x++){let r=0;for(let j=n;j>=0;j--){tick("visit");r=add(mul(r,x),f[j])}if(!r)out.push(x)}return out}
  let result; try {result=fn({chart,coeffBasis,makeL,inv,mul,add,neg,tick,z,basis,eye,zero,transpose,mm,mv,trace,eliminate,charpoly,poly});} catch(e){result={status:'phase-error',reason:String(e.message)};} return {result,cost:c,total};
 }

 return run(fn,limit);
}
function runExperiment(fixtures,basePhase){
 const CAP=10000000,SOLVE=260000,VALIDATE=300000,rows=[];let spent=4467102;const priorSpent=spent;
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const mod=x=>(x%11+11)%11;
 function arithmetic(x,cover){
  const {add,mul,neg,inv,tick}=x;
  const valid=a=>Number.isInteger(a)&&a>=0&&a<11;
  const lift=a=>[a,0], isPair=a=>Array.isArray(a)&&a.length===2&&a.every(valid);
  if(!cover||!["base","quadratic"].includes(cover.kind))throw Error("cover-type");
  if(cover.kind==="base"&&cover.identification!=="F11")throw Error("base-identification");
  if(cover.kind==="quadratic"&&(!valid(cover.D)||![2,6,7,8,10].includes(cover.D)||cover.identification!=="F11[t]/(t^2-D)"))throw Error("quadratic-identification");
  const A=(a,b)=>[add(a[0],b[0]),add(a[1],b[1])],N=a=>a.map(neg);
  const M=(a,b)=>[add(mul(a[0],b[0]),mul(cover.kind==="base"?0:cover.D,mul(a[1],b[1]))),add(mul(a[0],b[1]),mul(a[1],b[0]))];
  const I=a=>{let norm=M(a,[a[0],neg(a[1])])[0];if(!norm)throw Error("zero-denominator");let v=inv(norm);return [mul(a[0],v),mul(neg(a[1]),v)]};
  return {valid,lift,isPair,A,N,M,I};
 }
 function assemble(x,input){
  const {tick}=x;for(let i=0;i<12;i++)tick("visit");
  if(input.field!==11||!Array.isArray(input.coordinates)||input.coordinates.length!==6)throw Error("input-shape");
  const ar=arithmetic(x,input.cover),{valid,lift,isPair,A,M,N}=ar;
  const [c2,c3,b0,b1,b2,p0]=input.coordinates;
  if(![c2,c3,b0,b1,b2].every(valid))throw Error("symmetric-not-base");
  if(input.cover.kind==="base"?!valid(p0):!isPair(p0))throw Error("p-type");
  const p=input.cover.kind==="base"?lift(p0):p0;
  const c1=A(A(M(p,p),p),N(A(M(lift(4),lift(c2)),M(lift(5),lift(c3)))));
  if(c1[1]!==0)throw Error("c1-not-base");
  return {g:[c3,0,c2,0,c1[0],0,1],b:[b0,b1,b2],p,ar};
 }
 function solve(x,input,method){
  const {add,mul,neg,inv,tick,z,basis,zero,transpose,mm,mv,eliminate,charpoly,poly}=x;
  let assembled;try{assembled=assemble(x,input)}catch(e){if(["input-shape","cover-type","base-identification","quadratic-identification","symmetric-not-base","p-type","c1-not-base"].includes(e.message))return {status:"input-reject",reason:e.message};throw e}const {g,b,p}=assembled; const orientationCollapsed=p[0]===5&&p[1]===0;
  const T=method==="guard"?null:poly(g).multmat(basis(6,1)),U=T===null?null:T.map((r,i)=>r.map((v,j)=>add(v,i===j?-1:0)));
  const phi=[b[0],0,b[1],0,b[2],0],e=basis(6,0);
  const scale=(a,c)=>a.map(v=>{tick("visit");return mul(v,c)});
  const plus=(a,b)=>a.map((v,i)=>{tick("visit");return add(v,b[i])});
  const trim=a=>{while(a.length){tick("visit");if(a[a.length-1]!==0)break;a.pop()}return a};
  const pplus=(a,b)=>trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>{tick("visit");return add(a[i]||0,b[i]||0)}));
  const pneg=a=>a.map(v=>{tick("visit");return neg(v)});
  const pmul=(a,b)=>{if(!a.length||!b.length)return [];if(a.length>14||b.length>14)throw Error("polynomial degree guard");let r=z(a.length+b.length-1);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){tick("visit");r[i+j]=add(r[i+j],mul(a[i],b[j]))}return trim(r)};
  const divmod=(a,b)=>{a=trim(a.slice());b=trim(b.slice());if(!b.length)throw Error("zero polynomial divisor");let q=z(Math.max(0,a.length-b.length+1)),d=inv(b[b.length-1]);let steps=0;while(a.length>=b.length){if(++steps>28)throw Error("division guard");let k=a.length-b.length,c=mul(a[a.length-1],d);q[k]=c;for(let j=0;j<b.length;j++){tick("visit");tick("reduction");a[k+j]=add(a[k+j],neg(mul(c,b[j])))}trim(a)}return [trim(q),a]};
  let B,rank,gcdDegree=null,certificate=null,payload;
  const samples=[];let meterVisits=0;
  const common=[g,b,p,T,U,phi,e];
  function observe(label,roots){let seen=new Set(),slots=0,arrays=0;const visit=a=>{tick('visit');meterVisits++;if(Array.isArray(a)){if(seen.has(a))return;seen.add(a);arrays++;for(const x of a)visit(x)}else if(a!==null&&a!==undefined){if(!Number.isInteger(a)||a<0||a>=11)throw Error('non-field slot');slots++}};for(const a of roots)visit(a);samples.push({label,slots,arrays});}
  const mem=()=>({samples,meterVisits,maxSampleSlots:Math.max(...samples.map(s=>s.slots))});
  if(method==="guard"){
    let shift=[];for(let j=6;j>=0;j--)shift=pplus(pmul(shift,[10,1]),[g[j]]);
    const reduced=divmod(shift,g)[1];let r0=g.slice(),r1=reduced.slice(),steps=0;
    while(r1.length){if(++steps>7)throw Error("Euclid iteration guard");const [,r]=divmod(r0,r1);[r0,r1]=[r1,r]}
    return {status:"guard-only",rank:36-(r0.length-1),gcdDegree:r0.length-1,unique:r0.length===1,gcd:r0,retainedSlots:g.length+shift.length+reduced.length+r0.length};
  }else if(method==="dense"){
    const K=zero(36,36),rhs=z(36);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){let r=i*6+j;tick("visit");rhs[r]=i===0?phi[j]:0;for(let k=0;k<6;k++){tick("visit");K[r][i*6+k]=add(K[r][i*6+k],T[k][j]);K[r][k*6+j]=add(K[r][k*6+j],neg(U[i][k]))}}
    payload={linearRepresentationSlots:36*36+36,peakSolveSlotsLowerBound:36*36+36+36*37};
    observe('dense-system', [...common,K,rhs]);
    const s=eliminate(K,rhs,R=>observe('dense-augmented',[...common,K,rhs,R]));rank=s.rank;
    if(!s.solution)return {status:"guard-refusal",rank,payload,g,orientationCollapsed,memory:mem()};
    B=z(6).map((_,i)=>s.solution.slice(i*6,(i+1)*6));observe('dense-output',[...common,K,rhs,s.solution,B]);
  }else{
    // Horner for g(z-1), then quotient reduction.
    let shift=[];for(let j=6;j>=0;j--)shift=pplus(pmul(shift,[10,1]),[g[j]]);
    const reduced=divmod(shift,g)[1];
    let r0=g.slice(),r1=reduced.slice(),s0=[],s1=[1],steps=0;
    observe('structured-system',[...common,shift,reduced,r0,r1,s0,s1]);
    while(r1.length){if(++steps>7)throw Error("Euclid iteration guard");const [q,r]=divmod(r0,r1);const s=pplus(s0,pneg(pmul(q,s1)));[r0,r1]=[r1,r];[s0,s1]=[s1,s];observe('structured-euclid-'+steps,[...common,shift,reduced,r0,r1,s0,s1,q,r,s])}
    gcdDegree=r0.length-1;rank=36-gcdDegree;
    payload={linearRepresentationSlots:7+shift.length+reduced.length,euclidIterations:steps};
    if(gcdDegree!==0)return {status:"guard-refusal",rank,gcdDegree,payload,g,orientationCollapsed,memory:mem()};
    const qinv=divmod(scale(s0,inv(r0[0])),g)[1];
    certificate=divmod(pmul(reduced,qinv),g)[1];
    if(!eq(certificate,[1]))throw Error("inverse certificate");
    // h_j and closure, then quotient multiplication for v.
    const h=[z(6)];for(let j=0;j<6;j++)h.push(plus(mv(U,h[j]),scale(e,phi[j])));
    let rhs=z(6);for(let j=0;j<=6;j++)rhs=plus(rhs,scale(h[j],neg(g[j])));
    observe('structured-closure',[...common,shift,reduced,r0,r1,s0,s1,qinv,certificate,h,rhs]);
    const pad=a=>Array.from({length:6},(_,i)=>a[i]||0);
    let v=pad(divmod(pmul(qinv,rhs),g)[1]);let C=[v];
    for(let j=0;j<5;j++)C.push(plus(mv(U,C[j]),scale(e,phi[j])));
    B=transpose(C);observe('structured-output',[...common,shift,reduced,r0,r1,s0,s1,qinv,certificate,h,rhs,v,C,B]);payload={...payload,inversePolynomialSlots:qinv.length,closureVectorSlots:42,outputSlots:36};
  }
  const BT=mm(B,T),UB=mm(U,B);let residual=[];
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){tick("visit");residual.push(add(add(BT[i][j],neg(UB[i][j])),neg(i===0?phi[j]:0)))}
  observe('common-residual',[...common,B,BT,UB,residual]);
  if(residual.some(v=>v!==0))throw Error("Sylvester residual");
  return {status:"linear-solved",rank,gcdDegree,certificate,B,f:charpoly(B),residualZero:true,payload,memory:mem()};
 }
 function validate(x,input,f){
  const {tick,mul,add,neg,makeL,coeffBasis,chart}=x;
  const {g,b,p,ar}=assemble(x,input),{A,N,M,I,lift}=ar;
  if(f.length!==7||f[6]!==1)return {status:"reject",reason:"not monic sextic"};
  let L;try{L=makeL(f)}catch(e){if(String(e.message)==="nonseparable")return {status:"reject",reason:"nonseparable"};throw e}
  const u=chart(L,coeffBasis(f),null);
  if(!u.skew||!u.pfIdentity||!u.parity||!u.disc||!eq(g,u.g)||!eq(b,u.b))return {status:"reject",reason:"forward or Pfaffian mismatch",u};
  let transport=null;
  const den=A(lift(1),M(lift(2),p));if(eq(den,[0,0]))return {status:"reject",reason:"orientation collapse"};
  const d=M(lift(u.pf),I(den));
  if(eq(d,[0,0])||!eq(M(d,d),lift(u.disc)))return {status:"reject",reason:"orientation square mismatch",d,u};
  const again=M(A(M(lift(u.pf),I(d)),N(lift(1))),lift(6));
  if(!eq(again,p))return {status:"reject",reason:"orientation roundtrip"};
  if(input.cover.kind==="quadratic"){
    // Native generator s^2=disc(f), destination generator t^2=D.
    // Explicit base-linear isomorphisms s -> k*t; select by the *given* p, not a root-order oracle.
    const D=input.cover.D,delta=u.disc;
    if(d[0]!==0||d[1]===0)return {status:"reject",reason:"quadratic orientation not a generator",d,u};
    const k=d[1],ki=x.inv(k);
    const nativeP=[5,mul(u.pf,x.inv(mul(2,delta)))];
    const map=(a,m)=>{tick("visit");return [a[0],mul(a[1],m)]};
    const candidates=[];
    for(let j=1;j<11;j++){tick("visit");if(mul(D,mul(j,j))===delta)candidates.push(j)}
    const choices=candidates.map(j=>({k:j,p:map(nativeP,j)}));
    const matches=choices.filter(q=>eq(q.p,p));
    const forward=map(nativeP,k),back=map(p,ki);
    const opposite=map(nativeP,neg(k));
    // Check generator relations in both directions and actual p transport.
    if(mul(D,mul(k,k))!==delta||mul(delta,mul(ki,ki))!==D||mul(k,ki)!==1||candidates.length!==2||matches.length!==1||matches[0].k!==k||!eq(forward,p)||!eq(back,nativeP)||eq(opposite,p)||!eq(opposite,[p[0],neg(p[1])]))throw Error("transport certificate discrepancy");
    transport={source:{field:11,generator:"s",square:delta},destination:{field:11,generator:"t",square:D},k,ki,nativeP,forward,back,opposite,choices,matchingMaps:matches.length};
  }
  for(let i=0;i<12;i++)tick("visit");
  return {status:"accepted",d:input.cover.kind==="base"?d[0]:d,pAgain:input.cover.kind==="base"?again[0]:again,disc:u.disc,g:u.g,b:u.b,pf:u.pf,transport};
 }


 // Predeclared: 6 typed storage controls (both signs of split full-rank,
 // split singular and triple full-rank); instrument sign 0 of each.
 // Named array roots, identity-deduplicated, sampled at source boundaries.
 // No claim of complete peak liveness or JS heap. Each walk ticks visit.
 const cap=10000000,start=4726658;let consumed=start,stop=null;const results=[];
 function phase(label,limit,fn,check){if(consumed+limit+1>cap){stop='budget-preflight';return null}
  consumed++;const r=basePhase(fn,limit);consumed+=r.total;
  const ok=Object.values(r.cost).reduce((a,b)=>a+b,0)===r.total&&r.total<=limit&&check(r.result);
  if(!ok)stop='first unexplained discrepancy: '+label;
  return {...r,label,ok,consumed};
 }
 // Separate service: preserve already acquired typed f,d or already acquired chart.
 // Fixed service schema external, cover tag nibble 0/1, D nibble for quadratic.
 // Coefficients of monic sextic low-first, leading 1 implicit; all slots 0..10.
 // Orientations stored as 1 or 2 coefficients in *identified* cover.
 function storage(x,fx){
  const tick=()=>x.tick('visit');
  const same=(a,b)=>{tick();if(Array.isArray(a)&&Array.isArray(b)){if(a.length!==b.length)return false;return a.every((v,i)=>same(v,b[i]))}return a===b};
  const cv=fx.input.cover,q=cv.kind==='quadratic';
  function pack(v){let bytes=[];for(let i=0;i<v.length;i+=2){tick();if(!Number.isInteger(v[i])||v[i]<0||v[i]>10)throw Error('nibble');if(i+1<v.length&&(!Number.isInteger(v[i+1])||v[i+1]<0||v[i+1]>10))throw Error('nibble');bytes.push(v[i]*16+(v[i+1]??0))}return bytes}
  function unpack(bytes,n){let v=[];for(const b of bytes){tick();if(!Number.isInteger(b)||b<0||b>255)throw Error('byte');v.push(b>>4,b&15)}if(v.length!==n+(n%2)||n%2&&v[n]!==0)throw Error('padding');v=v.slice(0,n);for(const a of v){tick();if(a>10)throw Error('nibble')}return v}
  function codec(kind){const input=kind==='chart'?fx.input.coordinates:fx.oracle.f.slice(0,6).concat([fx.oracle.d]);const core=input.slice(0,-1),orient=input.at(-1);
   const header=q?[1,cv.D]:[0],digits=[...header,...core,...(q?orient:[orient])],bytes=pack(digits),out=unpack(bytes,digits.length);
   if(!same(out.slice(0,header.length),header))throw Error('cover tag');
   const offset=header.length+core.length,values=out.slice(header.length,offset).concat([q?out.slice(offset):out[offset]]);
   if(!same(values,input))throw Error('storage roundtrip');
   if(kind==='direct'&&!same([...values.slice(0,-1),1],fx.oracle.f))throw Error('monic');
   return {digits,bytes,byteCount:bytes.length,coverHeaderSlots:header.length,fieldPayloadSlots:digits.length-header.length,roundtrip:true};
  }
  return {chart:codec('chart'),direct:codec('direct'),uniqueChartInverse:fx.oracle.rank===36};
 }
 for(const fx of fixtures){if(stop)break;let row={label:fx.label,pin:fx.pin,rank:fx.oracle.rank,classification:fx.classification};
  row.storage=phase(fx.label+':storage',1000,x=>storage(x,fx),r=>r.chart?.roundtrip&&r.direct?.roundtrip&&r.chart.byteCount===r.direct.byteCount);
  if(!stop&&fx.label.endsWith(':0')){
   row.arms={};for(const method of ['dense','structured']){if(stop)break;
    const solveResult=phase(fx.label+':'+method,260000,x=>solve(x,fx.input,method),r=>r.rank===fx.oracle.rank&&r.memory?.samples.length>0&&(fx.oracle.rank===36?r.status==='linear-solved'&&r.residualZero:r.status==='guard-refusal'));
    row.arms[method]={solve:solveResult};
    if(!stop&&fx.oracle.rank===36){const f=solveResult.result.f;row.arms[method].validation=phase(fx.label+':'+method+':validation',300000,x=>validate(x,fx.input,f),r=>r.status==='accepted');
     // external check after decode; no source oracle passed to solve or validation
     if(!stop)row.arms[method].oracle=phase(fx.label+':'+method+':external',1000,x=>{let valid=true;const a=f,b=fx.oracle.f;for(let i=0;i<a.length;i++){x.tick('visit');valid=valid&&a[i]===b[i]}const d=row.arms[method].validation.result.d,ex=fx.oracle.d;for(let i=0;i<(Array.isArray(ex)?2:1);i++){x.tick('visit');valid=valid&&(Array.isArray(ex)?d[i]===ex[i]:d===ex)}return {valid}},r=>r.valid);
    }
   }
   if(!stop&&fx.oracle.rank===36){row.equalB=phase(fx.label+':B-equality',1000,x=>{let a=row.arms.dense.solve.result.B,b=row.arms.structured.solve.result.B;let valid=true;for(let i=0;i<6;i++)for(let j=0;j<6;j++){x.tick('visit');valid=valid&&a[i][j]===b[i][j]}return {valid}},r=>r.valid)}
  }
  results.push(row);
 }
 return {schema:'GLASS-typed-storage-named-liveness-v1',start,consumed,newOps:consumed-start,stop,results,fixtures,limits:{storage:1000,solve:260000,validation:300000,oracle:1000,preflight:1},limitations:'Selected named field-array snapshots only, no complete liveness or physical heap; snapshot instrumentation charged as visit; storage assumes acquired objects and fixed schema, not equivalent conversion services.'};
}
const fixtures=[
  {
    "pin": {
      "path": "INVERSE-SPLIT-SUFFIX.json",
      "ref": "05d7da2b7d534bf6955df8f4df186641e3161a34",
      "blob": "26b5ce79d9e08c21a269edb79d920e7374336be1",
      "index": 0
    },
    "label": "CHART-PREFIX:2:0",
    "input": {
      "field": 11,
      "cover": {
        "kind": "base",
        "identification": "F11"
      },
      "coordinates": [
        1,
        0,
        6,
        7,
        5,
        2
      ]
    },
    "oracle": {
      "rank": 36,
      "f": [
        0,
        8,
        0,
        2,
        6,
        5,
        1
      ],
      "d": 2
    },
    "classification": "genuine-image"
  },
  {
    "pin": {
      "path": "INVERSE-SPLIT-SUFFIX.json",
      "ref": "05d7da2b7d534bf6955df8f4df186641e3161a34",
      "blob": "26b5ce79d9e08c21a269edb79d920e7374336be1",
      "index": 1
    },
    "label": "CHART-PREFIX:2:1",
    "input": {
      "field": 11,
      "cover": {
        "kind": "base",
        "identification": "F11"
      },
      "coordinates": [
        1,
        0,
        6,
        7,
        5,
        8
      ]
    },
    "oracle": {
      "rank": 36,
      "f": [
        0,
        8,
        0,
        2,
        6,
        5,
        1
      ],
      "d": 9
    },
    "classification": "genuine-image"
  },
  {
    "pin": {
      "path": "INVERSE-SPLIT-SUFFIX.json",
      "ref": "05d7da2b7d534bf6955df8f4df186641e3161a34",
      "blob": "26b5ce79d9e08c21a269edb79d920e7374336be1",
      "index": 4
    },
    "label": "DECODE-FIRST-PREFIX:0:0",
    "input": {
      "field": 11,
      "cover": {
        "kind": "base",
        "identification": "F11"
      },
      "coordinates": [
        6,
        0,
        8,
        8,
        4,
        2
      ]
    },
    "oracle": {
      "rank": 34,
      "f": [
        0,
        4,
        1,
        9,
        4,
        3,
        1
      ],
      "d": 1
    },
    "classification": "guard-refusal"
  },
  {
    "pin": {
      "path": "INVERSE-SPLIT-SUFFIX.json",
      "ref": "05d7da2b7d534bf6955df8f4df186641e3161a34",
      "blob": "26b5ce79d9e08c21a269edb79d920e7374336be1",
      "index": 5
    },
    "label": "DECODE-FIRST-PREFIX:0:1",
    "input": {
      "field": 11,
      "cover": {
        "kind": "base",
        "identification": "F11"
      },
      "coordinates": [
        6,
        0,
        8,
        8,
        4,
        8
      ]
    },
    "oracle": {
      "rank": 34,
      "f": [
        0,
        4,
        1,
        9,
        4,
        3,
        1
      ],
      "d": 10
    },
    "classification": "guard-refusal"
  },
  {
    "pin": {
      "path": "INVERSE-TRIPLE-FOURTH.json",
      "ref": "7cf6da7cc10bc59836f5f6221469f027339a30b2",
      "blob": "3981b6efced4f6977ff07aef358ca556c9eb5dec",
      "index": 0
    },
    "label": "NONSPLIT-FOURTH-RESULTS:0:0",
    "input": {
      "field": 11,
      "cover": {
        "kind": "quadratic",
        "D": 10,
        "identification": "F11[t]/(t^2-D)"
      },
      "coordinates": [
        10,
        5,
        8,
        1,
        8,
        [
          5,
          3
        ]
      ]
    },
    "oracle": {
      "rank": 36,
      "f": [
        2,
        4,
        7,
        7,
        6,
        3,
        1
      ],
      "d": [
        0,
        1
      ]
    },
    "classification": "genuine-image"
  },
  {
    "pin": {
      "path": "INVERSE-TRIPLE-FOURTH.json",
      "ref": "7cf6da7cc10bc59836f5f6221469f027339a30b2",
      "blob": "3981b6efced4f6977ff07aef358ca556c9eb5dec",
      "index": 1
    },
    "label": "NONSPLIT-FOURTH-RESULTS:0:1",
    "input": {
      "field": 11,
      "cover": {
        "kind": "quadratic",
        "D": 10,
        "identification": "F11[t]/(t^2-D)"
      },
      "coordinates": [
        10,
        5,
        8,
        1,
        8,
        [
          5,
          8
        ]
      ]
    },
    "oracle": {
      "rank": 36,
      "f": [
        2,
        4,
        7,
        7,
        6,
        3,
        1
      ],
      "d": [
        0,
        10
      ]
    },
    "classification": "genuine-image"
  }
];
console.log(JSON.stringify(runExperiment(fixtures,basePhase)));
