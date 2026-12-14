function enumerate(){
 const pop=x=>x.toString(2).replace(/0/g,"").length;
 const xor=(mask,inputs)=>inputs.reduce((a,b,i)=>a^((mask>>i&1)?b:0),0);
 const all=[];
 for(const k of [1,2]){
  const labels=["su","sv","ut1","vt2","uw","vw",...Array.from({length:k},(_,i)=>"wx"+i),"xt1","xt2"];
  const radix=[4,4,2,2,2,2,...Array(k).fill(4),1<<k,1<<k];
  const total=radix.reduce((a,b)=>a*b,1), n=labels.length;
  if(total!==(k===1?4096:65536))throw Error("domain count");
  const failures=[0,...labels.map((_,i)=>1<<i),...(k===2?[3<<6]:[])];
  const regimes={nominal:[0],central:[0,...Array.from({length:k},(_,i)=>1<<(6+i))],physical:[0,...labels.map((_,i)=>1<<i)],common:[0,((1<<k)-1)<<6]};
  function rows(p,f){
   const v=[],put=x=>v.push(f>>v.length&1?0:x);
   put(p[0]);put(p[1]);put(p[2]?v[0]:0);put(p[3]?v[1]:0);put(p[4]?v[0]:0);put(p[5]?v[1]:0);
   for(let i=0;i<k;i++)put(xor(p[6+i],[v[4],v[5]]));
   put(xor(p[6+k],v.slice(6,6+k)));put(xor(p[7+k],v.slice(6,6+k)));
   return [[v[2],v[6+k]],[v[3],v[7+k]]];
  }
  const rank2=r=>r[0]!==0&&r[1]!==0&&r[0]!==r[1];
  const front={},counts={};let tested=0;
  for(const g of Object.keys(regimes)){front[g]={};counts[g]={forward:0,linear:0};}
  for(let z=0;z<total;z++){
   let t=z;const p=radix.map(r=>{const v=t%r;t=Math.floor(t/r);return v;});
   const sites=[p.slice(0,2),p.slice(6,6+k),p.slice(6+k)].filter(a=>a.some(m=>pop(m)>1)).length;
   const xops=p.filter(m=>pop(m)>1).length, active=p.filter(Boolean).length, forward=xops===0;
   const ok={};for(const f of failures){ok[f]=rows(p,f).every(rank2);tested++;}
   for(const [g,fs] of Object.entries(regimes))if(fs.every(f=>ok[f])){
    counts[g].linear++;if(forward)counts[g].forward++;
    const key=String(sites);
    if(!front[g][key]||active<front[g][key].active||(active===front[g][key].active&&xops<front[g][key].xor_ops))front[g][key]={active,xor_ops:xops,sites,policy:p,central_active:p.slice(6,6+k).filter(Boolean).length};
   }
  }
  // Scalar payload evaluator independent of propagated symbolic rows; checks selected policies against all patterns.
  function bits(p,f,a,b){
   const slot=(i,v)=>f&(1<<i)?0:v;
   const choose=(m,vs)=>vs.filter((_,i)=>m&(1<<i)).reduce((x,y)=>x^y,0);
   const u=slot(0,choose(p[0],[a,b])),v=slot(1,choose(p[1],[a,b]));
   const d1=slot(2,p[2]*u),d2=slot(3,p[3]*v),w1=slot(4,p[4]*u),w2=slot(5,p[5]*v);
   const x=Array.from({length:k},(_,i)=>slot(6+i,choose(p[6+i],[w1,w2])));
   return [[d1,slot(6+k,choose(p[6+k],x))],[d2,slot(7+k,choose(p[7+k],x))]];
  }
  const checks=[];
  for(const w of Object.values(front.nominal)){
   const failuresChecked=[];
   for(const f of failures){
    const seen=[new Map(),new Map()],collision=[null,null];
    for(let i=0;i<4;i++){
     const out=bits(w.policy,f,i&1,i>>1);
     for(let s=0;s<2;s++){
      const key=out[s].join("");if(seen[s].has(key)&&!collision[s])collision[s]=[seen[s].get(key),i,key];else seen[s].set(key,i);
     }
    }
    if(collision.some(Boolean)===rows(w.policy,f).every(rank2))throw Error("rank/collision mismatch");
    failuresChecked.push({failure:f,collision});
   }
   checks.push({policy:w.policy,failures:failuresChecked});
  }
  all.push({k,labels,radix,total,tested,regimes,counts,front,checks});
 }
 return all;
}
console.log(JSON.stringify(enumerate(),null,2));
