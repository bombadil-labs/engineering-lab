"use strict";
function forwardNext(roots,initialSpent){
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
    function fixture(roots){let f=[1];for(let x of roots){let g=z(f.length+1);for(let i=0;i<f.length;i++){tick("visit");g[i]=add(g[i],neg(mul(x,f[i])));g[i+1]=add(g[i+1],f[i])}f=g}return f}
    const result=fn({A,B,C,fixture});return {result,cost:c,total:Object.values(c).reduce((a,b)=>a+b,0)};
  }
  for(let once=0;once<1;once++){
    if(spent+4*bound>cap)break;
    const F=arm(x=>x.fixture(roots)),a=arm(x=>x.A(F.result)),b=arm(x=>x.B(F.result)),c=arm(x=>x.C(roots,a.result,b.result));
    const match=JSON.stringify(a.result)===JSON.stringify(b.result)&&c.result.A&&c.result.B;
    spent+=F.total+a.total+b.total+c.total;rows.push({roots,f:F.result,match,F,a,b,c,spent});if(!match)break;
  }
  return {field:p,phase:"forward L only",boundPerArm:bound,cap,spent,rows};
}


"use strict";
function chartExperiment(input){
 const p=11,n=6,cap=10000000,rowBound=1500000;let spent=input.spent,rows=[];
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
 for(let r of input.rows){
  if(spent+rowBound>cap)break;
  let consumed=0;const phase=fn=>{const a=run(fn,rowBound-consumed);consumed+=a.total;return a};
  const d=phase(x=>x.orientationInput(r.roots)),a=phase(x=>x.chart(r.a.result,x.coeffBasis(r.f),d.result)),b=phase(x=>x.chart(r.b.result,x.coeffBasis(r.f),d.result));
  const rootAcquire=phase(x=>x.enumerate(r.f)),c=phase(x=>{let rb=x.rootBasis(rootAcquire.result);return x.chart(rb.L,rb,1)});
  const chartTuple={c2:a.result.g[2],c3:a.result.g[0],b:a.result.b,orient:a.result.orient};
  const reconstructed=phase(x=>chartTuple.orient.map(o=>[chartTuple.c3,0,chartTuple.c2,0,x.add(x.add(x.mul(o,o),o),x.neg(x.add(x.mul(4,chartTuple.c2),x.mul(5,chartTuple.c3)))),0,1]));
  const v=phase(x=>x.inverse(reconstructed.result[0],chartTuple.b));let validation=null,decode=null;
  if(v.result.rank===36){validation=phase(x=>{let f=v.result.f,L=x.makeL(f),bs=x.coeffBasis(f);return x.chart(L,bs,null)});decode=phase(x=>chartTuple.orient.map(o=>{const u=validation.result,den=x.add(1,x.mul(2,o));if(!den||!u.disc||!u.pfIdentity||!u.skew||!u.parity)return {accepted:false};const decoded=x.mul(u.pf,x.inv(den));if(!decoded)return {accepted:false};const pAgain=x.mul(x.add(x.mul(u.pf,x.inv(decoded)),-1),x.inv(2));return {accepted:x.mul(decoded,decoded)===u.disc&&pAgain===o&&eq(u.g,reconstructed.result[0])&&eq(u.b,chartTuple.b),d:decoded,pAgain}}))}
  const match=eq(a.result,b.result)&&eq(rootAcquire.result,r.roots)&&eq(a.result.g,c.result.g)&&eq(a.result.b,c.result.b)&&eq(a.result.orient,c.result.orient)&&[a,b,c].every(x=>x.result.skew&&x.result.pfOK&&x.result.relation&&x.result.parity)&& eq(reconstructed.result,[a.result.g,a.result.g])&&(v.result.rank!==36||(eq(v.result.f,r.f)&&eq(validation.result.Q,a.result.Q)&&decode.result.every(z=>z.accepted)&&eq(decode.result.map(z=>z.d),[d.result,(p-d.result)%p])));
  spent+=consumed;rows.push({roots:r.roots,f:r.f,match,d,a,b,c,rootAcquire,chartTuple,reconstructed,v,validation,decode,increment:consumed,spent,priorCosts:{a:r.a.total,b:r.b.total,c:r.c.total},matchedRootFreeTotals:{A:r.a.total+a.total+reconstructed.total+v.total+(validation?.total||0)+(decode?.total||0),B:r.b.total+b.total+reconstructed.total+v.total+(validation?.total||0)+(decode?.total||0)}});
  if(!match)break;
 }
 return {cap,rowBound,priorSpent:input.spent,spent,rows};
}

function nextCheckpoint(){const fixtures=[[0,1,2,3,5,8],[0,1,2,3,5,9],[0,1,2,3,5,10],[0,1,2,3,6,7]];let spent=1301015,rows=[];for(const roots of fixtures){if(spent+5500000>10000000)break;const forward=forwardNext(roots,spent);if(forward.rows.length!==1||!forward.rows[0].match){rows.push({roots,forward,stopped:"forward mismatch"});spent=forward.spent;break;}const chart=chartExperiment(forward);spent=chart.spent;rows.push({roots,forward,chart});if(chart.rows.length!==1||!chart.rows[0].match)break;}return {priorSpent:1301015,spent,rows};}
console.log(JSON.stringify(nextCheckpoint(),null,2));
