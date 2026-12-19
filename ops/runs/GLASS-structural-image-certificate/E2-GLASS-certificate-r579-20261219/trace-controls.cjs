"use strict";
function synthetic(){
 const n=6,p=11,cap=100000,rows=[],cost={add:0,mul:0,inverse:0,inverseMul:0,visit:0};let spent=0;
 const tick=k=>{if(spent>=cap)throw Error("guard");spent++;cost[k]++},mod=x=>(x%p+p)%p,add=(x,y)=>{tick("add");return mod(x+y)},mul=(x,y)=>{tick("mul");return mod(x*y)},inv=x=>{if(!x)throw Error("zero");tick("inverse");let v=1;for(let j=0;j<9;j++){tick("inverseMul");v=mod(v*x)}return v};
 const arr=f=>Array.from({length:n},(_,i)=>f(i)),mat=f=>arr(i=>arr(j=>f(i,j))),lambda=arr(i=>i),phi=lambda.slice(),B=mat((i,j)=>i===j?lambda[i]:0),dot=(a,b)=>a.reduce((s,v,i)=>{tick("visit");return add(s,mul(v,b[i]))},0),mm=(a,b)=>mat((i,j)=>dot(a[i],arr(k=>b[k][j]))),mv=(a,v)=>a.map(row=>dot(row,v)),trace=a=>a.reduce((s,row,i)=>{tick("visit");return add(s,row[i])},0),eye=mat((i,j)=>+(i===j)),zero=a=>a.every(row=>row.every(v=>{tick("visit");return v===0}));
 function rank(A){A=A.map(row=>row.slice());let k=0;for(let j=0;j<n;j++){let i=k;while(i<n){tick("visit");if(A[i][j])break;i++}if(i===n)continue;[A[k],A[i]]=[A[i],A[k]];let d=inv(A[k][j]);for(let h=j;h<n;h++){tick("visit");A[k][h]=mul(A[k][h],d)}for(let t=k+1;t<n;t++){let a=A[t][j];for(let h=j;h<n;h++){tick("visit");A[t][h]=add(A[t][h],-mul(a,A[k][h]))}}k++}return k}
 function make(e){return mat((i,j)=>i===j?0:mul(mul(e[i],phi[j]),inv(mod(lambda[i]-lambda[j]))))}
 function inspect(e,T){let bt=mm(B,T),tb=mm(T,B),R=mat((i,j)=>add(add(add(bt[i][j],-tb[i][j]),B[i][j]),-mul(e[i],phi[j]))),power=eye,moments=[];for(let k=0;k<n;k++){moments.push(trace(mm(power,T)));if(k+1<n)power=mm(power,B)}let C=[e];for(let k=1;k<n;k++)C.push(mv(B,C[k-1]));return {residualZero:zero(R),moments,cyclicRank:rank(mat((i,j)=>C[j][i])),diagonal:arr(i=>T[i][i])}}
 const ones=arr(()=>1),T=make(ones),delta=[1,-5,10,-10,5,-1].map(mod),bad=T.map(row=>row.slice());bad[0][1]=add(bad[0][1],1);
 const noncyclic=arr(i=>+(i!==0));
 for(const [name,e,A,expect] of [["source-form",ones,T,{residualZero:true,moments:[0,0,0,0,0,0],cyclicRank:6}],["commuting-diagonal",ones,mat((i,j)=>i===j?delta[i]:T[i][j]),{residualZero:true,moments:[0,0,0,0,0,1],cyclicRank:6}],["noncyclic-zero-eigenvalue",noncyclic,make(noncyclic),{residualZero:true,moments:[0,0,0,0,0,0],cyclicRank:5}],["bad-residual",ones,bad,{residualZero:false,moments:[0,0,0,0,0,0],cyclicRank:6}]]){
 let before=spent,actual=inspect(e,A),pass=Object.entries(expect).every(([k,v])=>JSON.stringify(v)===JSON.stringify(actual[k]));rows.push({name,e,T:A,expected:expect,actual,pass,inspectionCost:spent-before});if(!pass)break}
 return {schema:"glass-certificate-synthetic-v1",B,phi,delta,cap,spent,cost,rows};
}
if(require.main===module) console.log(JSON.stringify(synthetic(),null,2));
module.exports=synthetic;
