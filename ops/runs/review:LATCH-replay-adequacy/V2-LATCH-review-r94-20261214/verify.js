function verify(){
 const N=8, Ws=[1,2,3,4,8], Ks=[1,2,4];
 const h=m=>{let i=0;while(i<N&&(m&(1<<i)))i++;return i};
 const count=m=>m.toString(2).replace(/0/g,"").length;
 const max=m=>m===0?0:32-Math.clz32(m);
 const step=(m,i,W)=>m&(1<<(i-1))?["DUPLICATE",m]:i>h(m)+W?["DEFER",m]:["NEW",m|(1<<(i-1))];
 const summary=(m,kind,W)=>kind==="raw"?m:kind==="count"?count(m):kind==="max"?max(m):kind==="h"?h(m):[h(m),Array.from({length:W-1},(_,j)=>(m>>(h(m)+j+1))&1)];
 let results=[];
 for(const W of Ws){
  const seen=new Map([[0,[]]]),q=[0];
  for(let a=0;a<q.length;a++){let m=q[a];for(let i=1;i<=N;i++){let [o,n]=step(m,i,W);if(!seen.has(n)){seen.set(n,[...seen.get(m),i]);q.push(n)}}}
  const formula=1+Array.from({length:N},(_,a)=>2**Math.min(W-1,N-a-1)).reduce((a,b)=>a+b,0);
  if(formula!==q.length)throw Error("count");
  // Direct bitmap transition, independent of mask oracle: set relative bit, advance while consecutive set.
  let directChecks=0;for(const m of q)for(let i=1;i<=N;i++){
   let [a,b]=summary(m,"bitmap",W),o;
   if(i<=a)o="DUPLICATE";
   else if(i>a+W)o="DEFER";
   else if(i>a+1&&b[i-a-2])o="DUPLICATE";
   else{ o="NEW";let window=[0,...b];window[i-a-1]=1;while(window.length&&window[0]){a++;window.shift();window.push(0)}b=window.slice(1); }
   let [o2,m2]=step(m,i,W);if(o!==o2||JSON.stringify([a,b])!==JSON.stringify(summary(m2,"bitmap",W)))throw Error("bitmap");directChecks++;
  }
  let reps={};
  for(const kind of ["raw","count","max","h","bitmap"]){
   let groups=new Map(), witness=null, outputs=new Set();
   for(const m of q){let s=JSON.stringify(summary(m,kind,W)),v=Array.from({length:N},(_,j)=>{let [o,n]=step(m,j+1,W);return [o,summary(n,kind,W)]}),key=JSON.stringify(v);
    outputs.add(JSON.stringify(v.map(x=>x[0])));
    if(groups.has(s)&&groups.get(s).key!==key&&!witness){let x=groups.get(s);let i=v.findIndex((a,j)=>JSON.stringify(a)!==JSON.stringify(x.v[j]));witness={summary:JSON.parse(s),histories:[seen.get(x.m),seen.get(m)],masks:[x.m,m],input:i+1,transitions:[x.v[i],v[i]]}}
    if(!groups.has(s))groups.set(s,{m,key,v});
   }
   reps[kind]={states:groups.size,adequate:!witness,witness,outputVectors:outputs.size};
  }
  let caches={};
  for(const K of Ks){
   const key=(m,c)=>JSON.stringify([m,c]), states=[[0,[]]], paths=new Map([[key(0,[]),[]]]), groups=new Map();let witness=null;
   const next=(m,c,i)=>{let [o,n]=step(m,i,W);return [o,n,o==="NEW"?[...c,i].slice(-K):c]};
   for(let j=0;j<states.length;j++){
    let [m,c]=states[j],s=JSON.stringify([h(m),c]),p=paths.get(key(m,c)),v=[];
    for(let i=1;i<=N;i++){let [o,n,d]=next(m,c,i);v.push([o,h(n),d]);let k=key(n,d);if(!paths.has(k)){paths.set(k,[...p,i]);states.push([n,d])}}
    let vk=JSON.stringify(v);
    if(groups.has(s)&&groups.get(s).vk!==vk&&!witness){let z=groups.get(s),i=v.findIndex((a,j)=>JSON.stringify(a)!==JSON.stringify(z.v[j]));witness={summary:JSON.parse(s),histories:[z.p,p],masks:[z.m,m],input:i+1,transitions:[z.v[i],v[i]]}}
    if(!groups.has(s))groups.set(s,{vk,v,p,m});
   }
   caches[K]={reachablePairs:states.length,states:groups.size,transitions:states.length*N,adequate:!witness,witness};
  }
  results.push({W,reachable:q.length,informationBits:Math.ceil(Math.log2(q.length)),bitmapFixedBits:4+W-1,directChecks,reps,caches});
 }
 return results;
}
console.log(JSON.stringify(verify(),null,2));
