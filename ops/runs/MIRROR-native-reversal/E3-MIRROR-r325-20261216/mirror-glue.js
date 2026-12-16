"use strict";
function mirrorGlue(){
  let cost=0; const charge=(n=1)=>{if(cost+n>10000000)throw Error("budget");cost+=n};
  const mod=x=>(x%5+5)%5;
  const add=(a,b)=>{charge();return mod(a+b)}, mul=(a,b)=>{charge();return mod(a*b)}, neg=a=>{charge();return mod(-a)}, inv=a=>{for(let b=1;b<5;b++)if(mul(a,b)===1)return b;throw Error("nonunit")};
  const trim=a=>{while(a.length&&a[a.length-1]===0){charge();a.pop()}return a};
  const pa=(a,b)=>trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>add(a[i]||0,b[i]||0)));
  const pn=a=>a.map(neg);
  const pm=(a,b)=>{if(!a.length||!b.length)return [];let c=Array(a.length+b.length-1).fill(0);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)c[i+j]=add(c[i+j],mul(a[i],b[j]));return trim(c)};
  const div=(a,b)=>{a=a.slice();let q=Array(Math.max(0,a.length-b.length+1)).fill(0);while(a.length>=b.length&&a.length){let k=a.length-b.length,c=mul(a.at(-1),inv(b.at(-1)));q[k]=c;for(let j=0;j<b.length;j++)a[j+k]=add(a[j+k],neg(mul(c,b[j])));trim(a)}if(a.length)throw Error("nonexact polynomial division");return trim(q)};
  const crt=a=>{let s=0,d=0,m=0;for(let i=0;i<a.length;i++){s=add(s,a[i]);d=add(d,mul(i%5,a[i]));m=add(m,mul(i%2?4:1,a[i]))}return [s,d,m]};
  const cm=(a,b)=>[mul(a[0],b[0]),add(mul(a[0],b[1]),mul(a[1],b[0])),mul(a[2],b[2])];
  const D=[1,4,4,1], z=[0,1], one=[1], zero=[], B=[4,0,1], C=[1,3,1];
  const P0=[[one,zero,zero],[zero,one,zero],[zero,zero,one]];
  const P1=[[one,[0,4],zero],[zero,B,zero],[zero,zero,one]];
  const P2=[[one,[0,1,3],zero],[zero,B,zero],[zero,zero,one]];
  const Pc=[[one,[0,4],[1,3]],[zero,B,[0,4,1]],[zero,zero,C]];
  const conj=(p)=>Pc.map((r,i)=>i===0?r.map((a,j)=>pa(a,pm(p,Pc[2][j]))):r);
  const controls=[["diag",P0,0,1600,80],["block1",P1,2,200,40],["block4+2z",P2,2,200,0],["coupled",Pc,4,10,20],["conjugate",conj([1,1]),4,10,20]];
  const U=[];for(let c=1;c<=4;c++)for(let k=0;k<10;k++){charge();U.push({c,k,v:[c,mul(c,k%5),mul(c,k%2?4:1)]})}
  if(new Set(U.map(u=>u.v.join(","))).size!==40)throw Error("unit images");
  const unitInv=u=>U.find(v=>{charge();return cm(u.v,v.v).join(",")==="1,0,1"});
  function reduce(v,basis){v=v.slice();for(const {p,row} of basis){charge();let a=v[p];for(let j=p;j<9;j++)v[j]=add(v[j],neg(mul(a,row[j])))}return v}
  const out=[];
  for(const [name,P,dim,wantW,wantS] of controls){
    const start=cost,Q=Array.from({length:3},()=>Array(3));
    for(let j=0;j<3;j++)for(let i=2;i>=0;i--){let a=i===j?D:[];for(let k=i+1;k<3;k++)a=pa(a,pn(pm(P[i][k],Q[k][j])));Q[i][j]=div(a,P[i][i])}
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){let a=[];for(let k=0;k<3;k++)a=pa(a,pm(P[i][k],Q[k][j]));charge();if(JSON.stringify(a)!==JSON.stringify(i===j?D:[]))throw Error("PQ verification")}
    const basis=[];
    for(let j=0;j<3;j++)for(let k=0;k<3;k++){
      const zk=Array(k).fill(0).concat(1),v=reduce(Q.flatMap(r=>crt(pm(r[j],zk))),basis);
      let p=-1;for(let n=0;n<9;n++){charge();if(v[n]){p=n;break}}
      if(p>=0){let a=inv(v[p]);basis.push({p,row:v.map(x=>mul(a,x))});basis.sort((a,b)=>a.p-b.p)}
    }
    if(basis.length!==dim)throw Error("dimension "+name);
    function preserves(a,b,c){for(const {row} of basis){let v=cm(row.slice(3,6),a.v).concat(cm(row.slice(0,3),b.v),cm(row.slice(6,9),c.v));let r=reduce(v,basis);for(const x of r){charge();if(x)return false}}return true}
    let weak=[],strong=[];let u1=U[0];
    for(const a of U)for(const b of U){charge();if(preserves(a,b,u1))weak.push([a.c,a.k,b.c,b.k,1])}
    for(const a of U){let b=unitInv(a);if(!b)throw Error("inverse");for(const c of [U[0],U[30]]){charge();if(preserves(a,b,c))strong.push([a.c,a.k,c.c])}}
    if(weak.length!==wantW||strong.length!==wantS)throw Error("source count mismatch "+name);
    const pureSwap=preserves(u1,u1,u1);if(name==="coupled"&&pureSwap)throw Error("negative control");
    out.push({name,dimension:dim,Q,basis,weak_count:weak.length,strong_count:strong.length,weak,strong,pureSwap,charged:cost-start});
  }
  return {schema:"mirror-glue-prefix-v1",controls:out,units:U,charged:cost,cap:10000000,accounting:"Scalar add/multiply/negation, inversion trial products, polynomial trailing-zero visits, explicit candidate/scan visits and matrix equality checks charged before operation. Array allocation, sorting, indexing and serialization not counted; no physical performance claim.",cursor:"next: Laurent witness construction and verification for five source controls; then three extra conjugates; no cyclic rows run"};
}
console.log(JSON.stringify(mirrorGlue(),null,2));
