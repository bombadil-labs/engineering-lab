"use strict";
function experiment(){
  const n=6,p=11,cap=10000000,bound=1000000,rows=[];let spent=0;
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
  for(let k=5;k<=8;k++){
    if(spent+4*bound>cap)break;
    const roots=[0,1,2,3,4,k],F=arm(x=>x.fixture(roots)),a=arm(x=>x.A(F.result)),b=arm(x=>x.B(F.result)),c=arm(x=>x.C(roots,a.result,b.result));
    const match=JSON.stringify(a.result)===JSON.stringify(b.result)&&c.result.A&&c.result.B;
    spent+=F.total+a.total+b.total+c.total;rows.push({roots,f:F.result,match,F,a,b,c,spent});if(!match)break;
  }
  return {field:p,phase:"forward L only",boundPerArm:bound,cap,spent,rows};
}
console.log(JSON.stringify(experiment(),null,2));
