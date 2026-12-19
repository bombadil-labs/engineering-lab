const reconstruct = function reconstruct(){
 const p=11, m=x=>((x%p)+p)%p, zeros=n=>Array(n).fill(0), inv=x=>{for(let j=1;j<p;j++)if(m(x*j)===1)return j;throw Error("nonunit")};
 const trim=a=>{a=a.map(m);while(a.length&&a[a.length-1]===0)a.pop();return a}, add=(a,b)=>trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>m((a[i]||0)+(b[i]||0)))), scale=(a,k)=>trim(a.map(x=>m(x*k))), sub=(a,b)=>add(a,scale(b,-1)), mul=(a,b)=>{if(!a.length||!b.length)return [];let c=zeros(a.length+b.length-1);a.forEach((x,i)=>b.forEach((y,j)=>c[i+j]=m(c[i+j]+x*y)));return trim(c)}, div=(a,b)=>{a=trim(a);b=trim(b);if(!b.length)throw Error("zero divisor");let q=zeros(Math.max(0,a.length-b.length+1));while(a.length>=b.length){let k=a.length-b.length,v=m(a.at(-1)*inv(b.at(-1)));q[k]=v;let t=zeros(k).concat(scale(b,v));a=sub(a,t)}return [trim(q),a]}, mod=(a,b)=>div(a,b)[1], egcd=(a,b)=>{let s=[1],t=[];while(b.length){let [q,r]=div(a,b);[a,b]=[b,r];[s,t]=[t,sub(s,mul(q,t))]}let k=inv(a.at(-1));return [scale(a,k),scale(s,k)]}, shift=g=>{let a=[];for(let i=g.length-1;i>=0;i--)a=add(mul(a,[10,1]),[g[i]]);return a}, pad=a=>Array.from({length:6},(_,i)=>a[i]||0), eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const rref=(A,b)=>{let a=A.map((row,i)=>row.concat(b[i])), n=A[0].length,k=0,piv=[];for(let j=0;j<n;j++){let s=a.findIndex((r,i)=>i>=k&&r[j]!==0);if(s<0)continue;[a[k],a[s]]=[a[s],a[k]];let v=inv(a[k][j]);a[k]=a[k].map(x=>m(x*v));for(let i=0;i<a.length;i++)if(i!==k&&a[i][j]){let v=a[i][j];a[i]=a[i].map((x,l)=>m(x-v*a[k][l]))}piv.push(j);k++}let consistent=!a.some(r=>r.slice(0,n).every(x=>!x)&&r[n]);let x=zeros(n);if(consistent)piv.forEach((j,i)=>x[j]=a[i][n]);return {rank:k,consistent,x}};
 const poly=(roots)=>roots.reduce((a,r)=>mul(a,[m(-r),1]),[1]);
 const cases=[["nilpotent",[0,0,0,0,0,0,1]],["unit-constant",[1,0,0,0,0,0,1]],["separated-pairs",poly([1,10,3,8,5,6])],["consecutive-pairs",poly([1,10,2,9,3,8])],["zero-repeated",poly([0,0,1,10,2,9])],["repeated-pairs",poly([1,1,10,10,2,9])],["even-mixed",[4,0,2,0,7,0,1]],["even-mixed-2",[3,0,5,0,1,0,1]]];
 const rhsList=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,2,3]];
 let rows=[];
 for(const [name,g] of cases){
  const s=shift(g),[d,bez]=egcd(s,g),nullity=d.length-1, U=a=>mod(mul(a,[10,1]),g),T=a=>mod(mul(a,[0,1]),g);
  const apply=B=>{let out=[];for(let j=0;j<6;j++){let ej=zeros(6);ej[j]=1;let t=pad(T(ej));let bt=[];for(let k=0;k<6;k++)bt=add(bt,scale(B[k],t[k]));out.push(...pad(sub(bt,U(B[j]))))}return out};
  const A=Array.from({length:36},()=>zeros(36));for(let k=0;k<36;k++){let B=Array.from({length:6},()=>zeros(6));B[Math.floor(k/6)][k%6]=1;let col=apply(B);col.forEach((x,i)=>A[i][k]=x)}
  for(const b of rhsList){
   const phi=Array.from({length:6},(_,j)=>j%2===0?b[j/2]:0), rhs=phi.flatMap(x=>[x,0,0,0,0,0]);let dense=rref(A,rhs);
   if(dense.rank!==36-nullity)throw Error("rank mismatch "+name);
   let h=[[]];for(let j=0;j<6;j++)h.push(add(U(h[j]),[phi[j]]));let c=[];for(let j=0;j<=6;j++)c=sub(c,scale(h[j],g[j]));
   let compatible=mod(c,d).length===0;if(compatible!==dense.consistent)throw Error("consistency mismatch "+name);
   let unique=false;if(nullity===0){let v=mod(mul(bez,c),g),B=[v];for(let j=0;j<5;j++)B.push(add(U(B[j]),[phi[j]]));let x=B.flatMap(pad);if(!eq(x,dense.x)||!eq(apply(B),rhs))throw Error("solution mismatch "+name);unique=true}
   rows.push({case:name,g,b,gcd:d,rank:dense.rank,compatible,unique_checked:unique});
  }
 }
 return {field:p,fixture_scope:"independent synthetic linear-operator diagnostics, not author population or image-membership tests",rows,summary:{cases:cases.length,tests:rows.length,unique:rows.filter(r=>r.unique_checked).length,singular:rows.filter(r=>r.rank<36).length,consistent_singular:rows.filter(r=>r.rank<36&&r.compatible).length,inconsistent_singular:rows.filter(r=>r.rank<36&&!r.compatible).length}};
};
console.log(JSON.stringify(reconstruct(),null,2));
