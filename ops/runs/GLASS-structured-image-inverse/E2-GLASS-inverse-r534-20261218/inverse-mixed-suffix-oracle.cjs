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
  function eliminate(A,b){let k=A.length,R=A.map((r,i)=>[...r,b[i]]),rank=0;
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
 const CAP=10000000,SOLVE=260000,VALIDATE=300000,rows=[];let spent=3145552;const priorSpent=spent;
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
  const T=poly(g).multmat(basis(6,1)),U=T.map((r,i)=>r.map((v,j)=>add(v,i===j?-1:0)));
  const phi=[b[0],0,b[1],0,b[2],0],e=basis(6,0);
  const scale=(a,c)=>a.map(v=>{tick("visit");return mul(v,c)});
  const plus=(a,b)=>a.map((v,i)=>{tick("visit");return add(v,b[i])});
  const trim=a=>{while(a.length){tick("visit");if(a[a.length-1]!==0)break;a.pop()}return a};
  const pplus=(a,b)=>trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>{tick("visit");return add(a[i]||0,b[i]||0)}));
  const pneg=a=>a.map(v=>{tick("visit");return neg(v)});
  const pmul=(a,b)=>{if(!a.length||!b.length)return [];if(a.length>14||b.length>14)throw Error("polynomial degree guard");let r=z(a.length+b.length-1);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){tick("visit");r[i+j]=add(r[i+j],mul(a[i],b[j]))}return trim(r)};
  const divmod=(a,b)=>{a=trim(a.slice());b=trim(b.slice());if(!b.length)throw Error("zero polynomial divisor");let q=z(Math.max(0,a.length-b.length+1)),d=inv(b[b.length-1]);let steps=0;while(a.length>=b.length){if(++steps>28)throw Error("division guard");let k=a.length-b.length,c=mul(a[a.length-1],d);q[k]=c;for(let j=0;j<b.length;j++){tick("visit");tick("reduction");a[k+j]=add(a[k+j],neg(mul(c,b[j])))}trim(a)}return [trim(q),a]};
  let B,rank,gcdDegree=null,certificate=null,payload;
  if(method==="dense"){
    const K=zero(36,36),rhs=z(36);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){let r=i*6+j;tick("visit");rhs[r]=i===0?phi[j]:0;for(let k=0;k<6;k++){tick("visit");K[r][i*6+k]=add(K[r][i*6+k],T[k][j]);K[r][k*6+j]=add(K[r][k*6+j],neg(U[i][k]))}}
    payload={linearRepresentationSlots:36*36+36,peakSolveSlotsLowerBound:36*36+36+36*37};
    const s=eliminate(K,rhs);rank=s.rank;
    if(!s.solution)return {status:"guard-refusal",rank,payload,g,orientationCollapsed};
    B=z(6).map((_,i)=>s.solution.slice(i*6,(i+1)*6));
  }else{
    // Horner for g(z-1), then quotient reduction.
    let shift=[];for(let j=6;j>=0;j--)shift=pplus(pmul(shift,[10,1]),[g[j]]);
    const reduced=divmod(shift,g)[1];
    let r0=g.slice(),r1=reduced.slice(),s0=[],s1=[1],steps=0;
    while(r1.length){if(++steps>7)throw Error("Euclid iteration guard");const [q,r]=divmod(r0,r1);const s=pplus(s0,pneg(pmul(q,s1)));[r0,r1]=[r1,r];[s0,s1]=[s1,s]}
    gcdDegree=r0.length-1;rank=36-gcdDegree;
    payload={linearRepresentationSlots:7+shift.length+reduced.length,euclidIterations:steps};
    if(gcdDegree!==0)return {status:"guard-refusal",rank,gcdDegree,payload,g,orientationCollapsed};
    const qinv=divmod(scale(s0,inv(r0[0])),g)[1];
    certificate=divmod(pmul(reduced,qinv),g)[1];
    if(!eq(certificate,[1]))throw Error("inverse certificate");
    // h_j and closure, then quotient multiplication for v.
    const h=[z(6)];for(let j=0;j<6;j++)h.push(plus(mv(U,h[j]),scale(e,phi[j])));
    let rhs=z(6);for(let j=0;j<=6;j++)rhs=plus(rhs,scale(h[j],neg(g[j])));
    const pad=a=>Array.from({length:6},(_,i)=>a[i]||0);
    let v=pad(divmod(pmul(qinv,rhs),g)[1]);let C=[v];
    for(let j=0;j<5;j++)C.push(plus(mv(U,C[j]),scale(e,phi[j])));
    B=transpose(C);payload={...payload,inversePolynomialSlots:qinv.length,closureVectorSlots:42,outputSlots:36};
  }
  const BT=mm(B,T),UB=mm(U,B);let residual=[];
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){tick("visit");residual.push(add(add(BT[i][j],neg(UB[i][j])),neg(i===0?phi[j]:0)))}
  if(residual.some(v=>v!==0))throw Error("Sylvester residual");
  return {status:"linear-solved",rank,gcdDegree,certificate,B,f:charpoly(B),residualZero:true,payload};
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
 // Two arms per sign; full phase reservation; hard per-phase meter.
 // A dense solve uses at most 36*36*37*3 elimination ticks plus visits, inverse, assembly and residual <260k.
 // Validation's 6x6 products and traces, polynomial shifts, elimination, and 15 Pfaffian leaves are bounded by 300k.
 // Parent helper's allocation/equality/negation/JS overhead excluded; serialized logical payload guard only.
 let stop=null;
 for(const fx of fixtures){for(let sign=0;sign<fx.charts.length;sign++){
   if(spent+2*(SOLVE+VALIDATE)+101>CAP){stop="budget-preflight";break}
   spent++;const input=fx.charts[sign],arms={};
   for(const method of ["dense","structured"]){
     const s=basePhase(x=>solve(x,input,method),SOLVE);spent+=s.total;
     let v=null;if(s.result.status==="linear-solved"){v=basePhase(x=>validate(x,input,s.result.f),VALIDATE);spent+=v.total;}
     arms[method]={solve:s,validation:v,total:s.total+(v?.total||0)};
   }
   const a=arms.dense,b=arms.structured,sa=a.solve.result,sb=b.solve.result;
   let agreement=sa.status===sb.status&&sa.status!=="phase-error";
   let classification=sa.status;
   if(sa.status==="input-reject")agreement=agreement&&sa.reason===sb.reason&&a.validation===null&&b.validation===null;
   else if(sa.status==="guard-refusal")agreement=agreement&&sa.rank===sb.rank&&sb.gcdDegree===36-sa.rank&&eq(sa.g,sb.g)&&sa.orientationCollapsed===sb.orientationCollapsed;
   else if(sa.status==="linear-solved"){
     const va=a.validation?.result,vb=b.validation?.result;
     agreement=agreement&&sa.rank===36&&sb.rank===36&&sa.residualZero&&sb.residualZero&&eq(sa.B,sb.B)&&eq(sa.f,sb.f)&&eq(sb.certificate,[1])&&eq(va,vb)&&["accepted","reject"].includes(va?.status);
     classification=va?.status==="accepted"?"valid-different-image":va?.status==="reject"?"linear-solved-image-reject":"phase-error";
   }else agreement=false;
   // External oracle runs after both arms; charge comparisons, including failures.
   let oracleCost=0;const checked=(a,b)=>{oracleCost++;return a===b;};
   const arrayCheck=(a,b)=>{if(!Array.isArray(a)||!Array.isArray(b)||!checked(a.length,b.length))return false;let ok=true;for(let j=0;j<b.length;j++)if(!checked(a[j],b[j]))ok=false;return ok;};
   const o=fx.oracle;
   let external=true;
   for(const arm of [a,b]){
      const q=arm.solve.result;
      external=checked(q.rank,o.rank)&&external;
      external=arrayCheck(o.rank===36?arm.validation?.result?.g:q.g,o.g)&&external;
      if(o.rank===36){const v=arm.validation?.result;external=checked(q.status,"linear-solved")&&external;external=arrayCheck(q.f,o.f)&&external;external=checked(v?.status,"accepted")&&external;external=checked(v?.d,o.d[sign])&&external;external=arrayCheck(v?.b,o.b)&&external;}
      else {external=checked(q.status,"guard-refusal")&&external;external=checked(q.orientationCollapsed,false)&&external;}
   }
   if(oracleCost>100)throw Error("oracle bound");spent+=oracleCost;
   if(sa.status==="linear-solved"&&a.validation?.result?.status==="accepted")classification="genuine-image";
   rows.push({label:fx.label,kind:fx.kind,source_blob:fx.source_blob,sign,input,oracle:fx.oracle,oracleCost,arms,agreement,external,classification,spent});
   if(!agreement||!external){stop="first discrepancy";break}
 }if(stop)break}
 return {schema:"GLASS-mixed-suffix-inverse-v1",cap:CAP,solveBound:SOLVE,validationBound:VALIDATE,priorSpent,spent,stop,rows};
}



// Frozen ten remaining mixed rows, original ordering; only charts passed to arms.
const fixtures=[
  {
    "label": "MIXED-PREFIX-RESULTS:1",
    "kind": "frozen genuine mixed",
    "source_blob": "2e4d04aa154f0322cafd988a1dc297bf2fadcc86",
    "charts": [
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          0,
          0,
          7,
          2,
          10,
          9
        ]
      },
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          0,
          0,
          7,
          2,
          10,
          1
        ]
      }
    ],
    "oracle": {
      "rank": 36,
      "f": [
        0,
        10,
        7,
        3,
        8,
        4,
        1
      ],
      "d": [
        4,
        7
      ],
      "g": [
        0,
        0,
        0,
        0,
        2,
        0,
        1
      ],
      "b": [
        7,
        2,
        10
      ],
      "factors": [
        [
          0,
          1
        ],
        [
          10,
          1
        ],
        [
          1,
          0,
          1
        ],
        [
          1,
          5,
          1
        ]
      ]
    }
  },
  {
    "label": "MIXED-PREFIX-RESULTS:2",
    "kind": "frozen genuine mixed",
    "source_blob": "2e4d04aa154f0322cafd988a1dc297bf2fadcc86",
    "charts": [
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          6,
          0,
          6,
          3,
          7,
          8
        ]
      },
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          6,
          0,
          6,
          3,
          7,
          2
        ]
      }
    ],
    "oracle": {
      "rank": 34,
      "f": [
        0,
        10,
        6,
        4,
        7,
        5,
        1
      ],
      "d": [
        3,
        8
      ],
      "g": [
        0,
        0,
        6,
        0,
        4,
        0,
        1
      ],
      "b": [
        6,
        3,
        7
      ],
      "factors": [
        [
          0,
          1
        ],
        [
          10,
          1
        ],
        [
          1,
          0,
          1
        ],
        [
          1,
          6,
          1
        ]
      ]
    }
  },
  {
    "label": "MIXED-PREFIX-RESULTS:3",
    "kind": "frozen genuine mixed",
    "source_blob": "2e4d04aa154f0322cafd988a1dc297bf2fadcc86",
    "charts": [
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          4,
          0,
          2,
          1,
          8,
          6
        ]
      },
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          4,
          0,
          2,
          1,
          8,
          4
        ]
      }
    ],
    "oracle": {
      "rank": 36,
      "f": [
        0,
        10,
        2,
        8,
        3,
        9,
        1
      ],
      "d": [
        9,
        2
      ],
      "g": [
        0,
        0,
        4,
        0,
        4,
        0,
        1
      ],
      "b": [
        2,
        1,
        8
      ],
      "factors": [
        [
          0,
          1
        ],
        [
          10,
          1
        ],
        [
          1,
          0,
          1
        ],
        [
          1,
          10,
          1
        ]
      ]
    }
  },
  {
    "label": "MIXED-MIDDLE-RESULTS:0",
    "kind": "frozen genuine mixed",
    "source_blob": "e0f5e5b8f4bc196acd6d51a9fac8573fee5f7ae8",
    "charts": [
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          5,
          0,
          10,
          7,
          0,
          2
        ]
      },
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          5,
          0,
          10,
          7,
          0,
          8
        ]
      }
    ],
    "oracle": {
      "rank": 36,
      "f": [
        0,
        9,
        0,
        10,
        1,
        1,
        1
      ],
      "d": [
        4,
        7
      ],
      "g": [
        0,
        0,
        5,
        0,
        8,
        0,
        1
      ],
      "b": [
        10,
        7,
        0
      ],
      "factors": [
        [
          0,
          1
        ],
        [
          10,
          1
        ],
        [
          1,
          0,
          1
        ],
        [
          2,
          2,
          1
        ]
      ]
    }
  },
  {
    "label": "MIXED-MIDDLE-RESULTS:1",
    "kind": "frozen genuine mixed",
    "source_blob": "e0f5e5b8f4bc196acd6d51a9fac8573fee5f7ae8",
    "charts": [
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          5,
          0,
          8,
          10,
          6,
          6
        ]
      },
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          5,
          0,
          8,
          10,
          6,
          4
        ]
      }
    ],
    "oracle": {
      "rank": 36,
      "f": [
        0,
        9,
        9,
        1,
        10,
        3,
        1
      ],
      "d": [
        8,
        3
      ],
      "g": [
        0,
        0,
        5,
        0,
        0,
        0,
        1
      ],
      "b": [
        8,
        10,
        6
      ],
      "factors": [
        [
          0,
          1
        ],
        [
          10,
          1
        ],
        [
          1,
          0,
          1
        ],
        [
          2,
          4,
          1
        ]
      ]
    }
  },
  {
    "label": "MIXED-MIDDLE-RESULTS:2",
    "kind": "frozen genuine mixed",
    "source_blob": "e0f5e5b8f4bc196acd6d51a9fac8573fee5f7ae8",
    "charts": [
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          4,
          0,
          7,
          9,
          3,
          0
        ]
      },
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          4,
          0,
          7,
          9,
          3,
          10
        ]
      }
    ],
    "oracle": {
      "rank": 32,
      "f": [
        0,
        9,
        8,
        2,
        9,
        4,
        1
      ],
      "d": [
        1,
        10
      ],
      "g": [
        0,
        0,
        4,
        0,
        6,
        0,
        1
      ],
      "b": [
        7,
        9,
        3
      ],
      "factors": [
        [
          0,
          1
        ],
        [
          10,
          1
        ],
        [
          1,
          0,
          1
        ],
        [
          2,
          5,
          1
        ]
      ]
    }
  },
  {
    "label": "MIXED-SUFFIX-RESULTS:0",
    "kind": "frozen genuine mixed",
    "source_blob": "98c410a25bd40fb7d9f92c0f5a7a137565970dc1",
    "charts": [
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          3,
          0,
          5,
          5,
          6,
          6
        ]
      },
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          3,
          0,
          5,
          5,
          6,
          4
        ]
      }
    ],
    "oracle": {
      "rank": 36,
      "f": [
        0,
        9,
        6,
        4,
        7,
        6,
        1
      ],
      "d": [
        2,
        9
      ],
      "g": [
        0,
        0,
        3,
        0,
        8,
        0,
        1
      ],
      "b": [
        5,
        5,
        6
      ],
      "factors": [
        [
          0,
          1
        ],
        [
          10,
          1
        ],
        [
          1,
          0,
          1
        ],
        [
          2,
          7,
          1
        ]
      ]
    }
  },
  {
    "label": "MIXED-SUFFIX-RESULTS:1",
    "kind": "frozen genuine mixed",
    "source_blob": "98c410a25bd40fb7d9f92c0f5a7a137565970dc1",
    "charts": [
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          1,
          0,
          3,
          0,
          3,
          10
        ]
      },
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          1,
          0,
          3,
          0,
          3,
          0
        ]
      }
    ],
    "oracle": {
      "rank": 36,
      "f": [
        0,
        9,
        4,
        6,
        5,
        8,
        1
      ],
      "d": [
        3,
        8
      ],
      "g": [
        0,
        0,
        1,
        0,
        7,
        0,
        1
      ],
      "b": [
        3,
        0,
        3
      ],
      "factors": [
        [
          0,
          1
        ],
        [
          10,
          1
        ],
        [
          1,
          0,
          1
        ],
        [
          2,
          9,
          1
        ]
      ]
    }
  },
  {
    "label": "MIXED-SUFFIX-RESULTS:2",
    "kind": "frozen genuine mixed",
    "source_blob": "98c410a25bd40fb7d9f92c0f5a7a137565970dc1",
    "charts": [
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          3,
          0,
          1,
          1,
          0,
          1
        ]
      },
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          3,
          0,
          1,
          1,
          0,
          9
        ]
      }
    ],
    "oracle": {
      "rank": 36,
      "f": [
        0,
        8,
        3,
        7,
        4,
        10,
        1
      ],
      "d": [
        6,
        5
      ],
      "g": [
        0,
        0,
        3,
        0,
        1,
        0,
        1
      ],
      "b": [
        1,
        1,
        0
      ],
      "factors": [
        [
          0,
          1
        ],
        [
          10,
          1
        ],
        [
          1,
          0,
          1
        ],
        [
          3,
          0,
          1
        ]
      ]
    }
  },
  {
    "label": "MIXED-SUFFIX-RESULTS:3",
    "kind": "frozen genuine mixed",
    "source_blob": "98c410a25bd40fb7d9f92c0f5a7a137565970dc1",
    "charts": [
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          3,
          0,
          9,
          1,
          8,
          0
        ]
      },
      {
        "field": 11,
        "cover": {
          "kind": "base",
          "identification": "F11"
        },
        "coordinates": [
          3,
          0,
          9,
          1,
          8,
          10
        ]
      }
    ],
    "oracle": {
      "rank": 36,
      "f": [
        0,
        8,
        0,
        10,
        1,
        2,
        1
      ],
      "d": [
        4,
        7
      ],
      "g": [
        0,
        0,
        3,
        0,
        10,
        0,
        1
      ],
      "b": [
        9,
        1,
        8
      ],
      "factors": [
        [
          0,
          1
        ],
        [
          10,
          1
        ],
        [
          1,
          0,
          1
        ],
        [
          3,
          3,
          1
        ]
      ]
    }
  }
];
console.log(JSON.stringify(runExperiment(fixtures,basePhase),null,2));
