"use strict";
function forwardMixed(factors,initialSpent){
  const n=6,p=11,cap=10000000,bound=1000000,rows=[];let spent=initialSpent;
  function arm(fn){
    const c={add:0,mul:0,inverse:0,inverseMul:0,reduction:0,visit:0};
    const tick=(k)=>{c[k]++;if(Object.values(c).reduce((a,b)=>a+b,0)>bound)throw Error("arm guard");};
    const mod=x=>(x%p+p)%p, add=(a,b)=>{tick("add");return mod(a+b)},mul=(a,b)=>{tick("mul");return mod(a*b)},neg=a=>mod(-a);
    const inv=a=>{if(!a)throw Error("zero inverse");tick("inverse");let r=1,b=a,e=p-2;while(e){if(e&1){tick("inverseMul");r=mod(r*b)}e>>=1;if(e){tick("inverseMul");b=mod(b*b)}}return r};
    const z=k=>Array(k).fill(0), eye=(k,j)=>z(k).map((_,i)=>+(i===j));
    function solve(A,b){let k=b.length;let R=A.map((r,i)=>[...r,b[i]]);for(let j=0;j<k;j++){let i=j;while(i<k&&!R[i][j]){tick("visit");i++}if(i===k)throw Error("singular");[R[i],R[j]]=[R[j],R[i]];let a=inv(R[j][j]);for(let h=j;h<=k;h++){tick("visit");R[j][h]=mul(R[j][h],a)}for(let i=0;i<k;i++)if(i!==j){tick("visit");let a=R[i][j];if(a)for(let h=j;h<=k;h++){tick("visit");R[i][h]=add(R[i][h],neg(mul(a,R[j][h])))}}}return R.map(r=>r[k])}
    const cols=C=>C[0].map((_,i)=>C.map(r=>r[i]));
    const dot=(a,b)=>a.reduce((s,x,i)=>{tick("visit");return add(s,mul(x,b[i]))},0);
    const matmul=(A,B)=>{let T=cols(B);return A.map(r=>T.map(t=>dot(r,t)))};
    function poly(f){
      const shift=a=>{let r=[0,...a.slice(0,n-1)], h=a[n-1];for(let i=0;i<n;i++){tick("reduction");r[i]=add(r[i],neg(mul(h,f[i])))}return r};
      const pm=(a,b)=>{let out=z(n),v=a;for(let i=0;i<n;i++){for(let j=0;j<n;j++){tick("visit");out[j]=add(out[j],mul(b[i],v[j]))}if(i+1<n)v=shift(v)}return out};
      const multmat=a=>{let v=a,C=[];for(let i=0;i<n;i++){C.push(v);if(i+1<n)v=shift(v)}return cols(C)};
      const deriv=a=>z(n).map((_,i)=>i+1<n?mul(i+1,a[i+1]):0);
      const fp=z(n).map((_,i)=>mul(i+1,f[i+1])),fp2=deriv(fp);
      const fpi=solve(multmat(fp),eye(n,0));
      return {shift,pm,multmat,deriv,fp,fp2,fpi};
    }
    function A(f){
      const {shift,multmat,fpi}=poly(f);
      const X=v=>{let out=z(n*n);for(let b=0;b<n;b++){let t=shift(z(n).map((_,a)=>v[a*n+b]));for(let a=0;a<n;a++){tick("visit");out[a*n+b]=t[a]}}return out};
      const Y=v=>{let out=z(n*n);for(let a=0;a<n;a++){let t=shift(v.slice(a*n,(a+1)*n));for(let b=0;b<n;b++){tick("visit");out[a*n+b]=t[b]}}return out};
      function tmat(v){let C=[],u=v;for(let a=0;a<n;a++){let w=u;for(let b=0;b<n;b++){C.push(w);if(b+1<n)w=Y(w)}if(a+1<n)u=X(u)}return cols(C)}
      const dd=z(n*n);for(let k=1;k<=n;k++)for(let b=0;b<k;b++){tick("visit");dd[(k-1-b)*n+b]=add(dd[(k-1-b)*n+b],f[k])}
      const delta=z(n*n), invY=multmat(fpi);for(let a=0;a<n;a++){const v=invY.map(r=>dot(r,dd.slice(a*n,(a+1)*n)));for(let b=0;b<n;b++){tick("visit");delta[a*n+b]=v[b]}}
      const den=delta.slice();den[n]=add(den[n],1);den[1]=add(den[1],-1);
      const di=solve(tmat(den),eye(n*n,0));
      const num=delta.map(neg);num[0]=add(num[0],1);
      const K=tmat(di).map(r=>dot(r,num));
      const tr=[];let v=eye(n,0);for(let k=0;k<=2*n-2;k++){let mat=multmat(v);tr.push(mat.reduce((s,r,i)=>{tick("visit");return add(s,r[i])},0));if(k<2*n-2)v=shift(v)}
      const L=z(n).map((_,a)=>z(n).map((_,j)=>dot(K.slice(a*n,(a+1)*n),tr.slice(j,j+n))));
      return L;
    }
    function B(f){const {pm,deriv,fp,fp2,fpi}=poly(f);let half=inv(2),corr=pm(fp2,fpi).map(x=>mul(x,half));
      return cols(z(n).map((_,j)=>{let w=pm(fp,eye(n,j)),d=deriv(w),q=pm(corr,w);return pm(fpi,d.map((x,i)=>add(x,neg(q[i]))))}));
    }
    function C(roots,L1,L2){let V=roots.map(x=>{let a=[1];for(let j=1;j<n;j++)a.push(mul(a[j-1],x));return a});let L=roots.map((x,i)=>roots.map((y,j)=>i===j?0:inv(add(x,neg(y)))));let target=matmul(L,V);return {A:JSON.stringify(matmul(V,L1))===JSON.stringify(target),B:JSON.stringify(matmul(V,L2))===JSON.stringify(target),rootMatrix:L}}
    function fixture(factors){let f=[1];for(const q of factors){let g=z(f.length+q.length-1);for(let i=0;i<f.length;i++)for(let j=0;j<q.length;j++){tick("visit");g[i+j]=add(g[i+j],mul(f[i],q[j]))}f=g}return f}
    const result=fn({A,B,C,fixture});return {result,cost:c,total:Object.values(c).reduce((a,b)=>a+b,0)};
  }
  for(let once=0;once<1;once++){
    if(spent+4*bound>cap)break;
    const F=arm(x=>x.fixture(factors)),a=arm(x=>x.A(F.result)),b=arm(x=>x.B(F.result));
    const match=JSON.stringify(a.result)===JSON.stringify(b.result);
    spent+=F.total+a.total+b.total;rows.push({factors,f:F.result,match,F,a,b,spent});if(!match)break;
  }
  return {field:p,phase:"forward L only",boundPerArm:bound,cap,spent,rows};
}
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
  const result=fn({chart,coeffBasis,rootBasis,makeL,inverse,orientationInput,decode,enumerate,inv,mul,add,neg});return {result,cost:c,total};
 }

 return run(fn,limit);
}


const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function extPhase(fn,limit=200000){
 const c={add:0,mul:0,inverse:0,inverseMul:0,reduction:0,visit:0};let total=0;
 const tick=k=>{if(total>=limit)throw Error("extension phase guard");c[k]++;total++};
 const mod=x=>(x%11+11)%11,enc=(a,b)=>mod(a)+11*mod(b),neg=x=>enc(-(x%11),-Math.floor(x/11));
 const raw=(x,y)=>enc((x%11)*(y%11)+2*Math.floor(x/11)*Math.floor(y/11),(x%11)*Math.floor(y/11)+Math.floor(x/11)*(y%11));
 const add=(x,y)=>{tick("add");return enc(x%11+y%11,Math.floor(x/11)+Math.floor(y/11))},mul=(x,y)=>{tick("mul");return raw(x,y)};
 const pow=(x,e,k="mul")=>{let r=1;while(e){if(e&1){tick(k);r=raw(r,x)}e>>=1;if(e){tick(k);x=raw(x,x)}}return r};
 const inv=x=>{if(!x)throw Error("zero inverse");tick("inverse");return pow(x,119,"inverseMul")};
 const z=n=>Array(n).fill(0),mm=(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,x,i)=>{tick("visit");return add(s,mul(x,B[i][j]))},0)));
 const tr=A=>A.reduce((s,r,i)=>{tick("visit");return add(s,r[i])},0),eye=n=>z(n).map((_,i)=>z(n).map((_,j)=>+(i===j)));
 function cp(A){let n=A.length,B=eye(n),cs=[1];for(let j=1;j<=n;j++){B=mm(A,B);let d=neg(mul(tr(B),inv(j)));cs.push(d);for(let i=0;i<n;i++){tick("visit");B[i][i]=add(B[i][i],d)}}return cs.reverse()}
 function pf(A){if(!A.length)return 1;let s=0;for(let j=1;j<A.length;j++){tick("visit");let keep=A.map((_,i)=>i).filter(i=>i!==0&&i!==j),v=mul(A[0][j],pf(keep.map(i=>keep.map(k=>A[i][k]))));s=add(s,j%2?v:neg(v))}return s}
 function roots(f){let out=[];for(let x=0;x<121;x++){let v=0;for(let j=f.length-1;j>=0;j--){tick("visit");v=add(mul(v,x),f[j])}if(!v)out.push(x)}return out}
 function vand(r){let d=1;for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){tick("visit");d=mul(d,add(r[j],neg(r[i])))}return d}
 function oracle(r,A,B){let n=r.length,L=r.map((x,i)=>r.map((y,j)=>i===j?0:inv(add(x,neg(y))))),D=r.map((x,i)=>r.map((_,j)=>i===j?x:0)),V=r.map(x=>{let a=[1];for(let j=1;j<n;j++)a.push(mul(a[j-1],x));return a}),LV=mm(L,V),M=mm(L,D),M2=mm(M,M),g=cp(M),b=[tr(D),tr(mm(D,M2)),tr(mm(D,mm(M2,M2)))],S=M.map((row,i)=>row.map((x,j)=>add(mul(2,x),i===j?0:1))),q=pf(S),o=mul(add(q,-1+11),inv(2)),d=vand(r);return {g,b,q,o,d,disc:mul(d,d),frobeniusD:pow(d,11),frobeniusO:pow(o,11),A:eq(mm(V,A),LV),B:eq(mm(V,B),LV),skew:S.every((row,i)=>row.every((x,j)=>x===neg(S[j][i])))}}
 const result=fn({roots,vand,oracle,add,mul,inv,neg,pow,tick});return {result,cost:c,total};
}
function frozenPairs(){
 let qs=[],count=0;for(let a=0;a<11;a++)for(let b=0;b<11;b++){let good=true;for(let x=0;x<11;x++){count++;if((x*x+b*x+a)%11===0){good=false;break}}if(good)qs.push([a,b,1])}
 let pairs=[];for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++)pairs.push([qs[i],qs[j]]);
 return {pairs,count,quadratics:qs.length};
}

function orientPhase(D,fn){
 const cost={add:0,mul:0,inverse:0,inverseMul:0,reduction:0,visit:0};let total=0;
 const tick=k=>{if(total>=10000)throw Error("orientation guard");cost[k]++;total++};
 const mod=x=>(x%11+11)%11,A=(a,b)=>{tick("add");return mod(a+b)},M=(a,b)=>{tick("mul");return mod(a*b)};
 const add=(x,y)=>[A(x[0],y[0]),A(x[1],y[1])],neg=x=>x.map(a=>mod(-a));
 const mul=(x,y)=>[A(M(x[0],y[0]),M(D,M(x[1],y[1]))),A(M(x[0],y[1]),M(x[1],y[0]))];
 const inv=x=>{tick("inverse");let n=mul(x,[x[0],mod(-x[1])])[0];if(!n)throw Error("zero norm");let v=1;for(let i=0;i<9;i++){tick("inverseMul");v=mod(v*n)}return [M(x[0],v),M(mod(-x[1]),v)]};
 const scalar=x=>[mod(x),0],t=[0,1],one=scalar(1),two=scalar(2),half=scalar(6);
 return {result:fn({add,neg,mul,inv,scalar,t,one,two,half}),cost,total};
}
function experiment(){
 let spent=4335580,rows=[];const gen=frozenPairs(),qs=[...new Map(gen.pairs.flat().map(q=>[JSON.stringify(q),q])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 let triples=[];for(let i=0;i<qs.length&&triples.length<6;i++)for(let j=i+1;j<qs.length&&triples.length<6;j++)for(let k=j+1;k<qs.length&&triples.length<6;k++)triples.push([qs[i],qs[j],qs[k]]);
 for(const factors of triples.slice(3,4)){
  if(spent+5500000>10000000)break;
  const fw=forwardMixed(factors,spent);let r=fw.rows[0];if(!r||!r.match){rows.push({factors,fw,stopped:"A/B mismatch"});spent=fw.spent;break}
  spent=fw.spent;let consumed=0,phase=fn=>{let x=basePhase(fn,1500000-consumed);consumed+=x.total;return x},ep=fn=>{let x=extPhase(fn);consumed+=x.total;return x},op=(D,fn)=>{let x=orientPhase(D,fn);consumed+=x.total;return x};
  let fixture=ep(x=>factors.flatMap(q=>x.roots(q)).sort((a,b)=>a-b)),d=ep(x=>x.vand(fixture.result)),disc=ep(x=>x.mul(d.result,d.result)),acq=ep(x=>x.roots(r.f)),C=ep(x=>x.oracle(acq.result,r.a.result,r.b.result));
  const A=phase(x=>x.chart(r.a.result,x.coeffBasis(r.f),null)),B=phase(x=>x.chart(r.b.result,x.coeffBasis(r.f),null)),t=A.result,D=disc.result;
  // supplied orientation algebra F11[t]/(t^2-D), not a splitting-field encoding.
  const makeOrient=u=>op(D,x=>[x.t,x.neg(x.t)].map(v=>x.mul(x.add(x.mul(x.scalar(u.pf),x.inv(v)),x.neg(x.one)),x.half)));
  const oa=makeOrient(A.result),ob=makeOrient(B.result);
  const assembly=op(D,x=>oa.result.map(o=>{let rel=x.add(x.mul(o,o),o),c1=x.add(rel,x.neg(x.scalar(4*t.g[2]+5*t.g[0])));return {c1,g:[t.g[0],0,t.g[2],0,c1[0],0,1]}}));
  const guard=phase(x=>x.inverse(assembly.result[0].g,t.b));
  const embedding=ep(x=>oa.result.map(o=>x.add(o[0],x.mul(o[1],d.result))));
  let validation=null,decode=null;
  if(guard.result.rank===36){
   validation=phase(x=>x.chart(x.makeL(guard.result.f),x.coeffBasis(guard.result.f),null));
   decode=op(D,x=>oa.result.map(o=>{let u=validation.result,den=x.add(x.one,x.mul(x.two,o));let dd=x.mul(x.scalar(u.pf),x.inv(den));return {d:dd,accepted:u.disc===D&&u.pfIdentity&&u.skew&&u.parity&&eq(x.mul(dd,dd),x.scalar(u.disc))&&eq(u.g,t.g)&&eq(u.b,t.b)&&eq(x.mul(x.add(x.mul(x.scalar(u.pf),x.inv(dd)),x.neg(x.one)),x.half),o)}}));
  }
  const frob=ep(x=>({d:x.pow(d.result,11),negD:x.neg(d.result),o:x.pow(embedding.result[0],11),opposite:embedding.result[1]}));
  let match=fixture.result.length===6&&eq(fixture.result,acq.result)&&D>0&&D<11&&![1,3,4,5,9].includes(D)&&t.disc===D&&C.result.disc===D&&C.result.d===d.result&&frob.result.d===frob.result.negD&&frob.result.o===frob.result.opposite&&eq(A.result,B.result)&&eq(oa.result,ob.result)&&assembly.result.every(a=>a.c1[1]===0&&eq(a.g,t.g))&&C.result.A&&C.result.B&&C.result.skew&&eq(t.g,C.result.g)&&eq(t.b,C.result.b)&&embedding.result[0]===C.result.o&&((!eq(oa.result[0],oa.result[1]))===(t.spec!==0))&&(guard.result.rank!==36||t.spec!==0)&&t.skew&&t.pfIdentity&&t.parity&&(guard.result.rank!==36||(eq(guard.result.f,r.f)&&decode.result.every(x=>x.accepted)&&eq(decode.result.map(x=>x.d),[[0,1],[0,10]])));
  spent+=consumed;let common=assembly.total+guard.total+(validation?.total||0)+(decode?.total||0);
  rows.push({factors,fw,fixture,d,disc,acq,C,A,B,oa,ob,assembly,guard,embedding,frob,validation,decode,match,spent,matchedA:r.a.total+A.total+oa.total+common,matchedB:r.b.total+B.total+ob.total+common});
  if(!match)break;
 }
 return {prior:4335580,spent,genChecks:gen.count,quadratics:qs.length,rows};
}
console.log(JSON.stringify(experiment(),null,2));
