function reconstruct(){
 const charges={affine:0,observer:0,cocycle:0,commutativity:0,query:0,partition:0,decision:0,replay:0}; 
 const cap=10000000;
 function charge(key,n=1){charges[key]+=n;if(Object.values(charges).reduce((a,b)=>a+b,0)>cap)throw Error("review operation cap");}
 function enumerate(n){
  const mod=(a)=>((a%n)+n)%n;
  // Independent finite closure, not the two generator congruences.
  function close(gs){
   let map=new Int32Array(n).fill(-1);map[0]=1;let list=[0];
   for(let i=0;i<list.length;i++){let a=list[i],u=map[a];
    for(let [b,v] of gs){charge("affine");let x=mod(a+u*b),y=mod(u*v);
      if(map[x]===-1){map[x]=y;list.push(x)}else if(map[x]!==y)return null;
    }
   }
   return list.length===n?Array.from(map):null;
  }
  let laws=new Map();
  for(let u=1;u<n;u+=2){
   if(u%4===1){let l=close([[1,u]]);if(l)laws.set(l.join(","),l);}
   else for(let v=1;v<n;v+=4){let l=close([[1,u],[2,v]]);if(l)laws.set(l.join(","),l);}
  }
  return Array.from(laws.values()).map(l=>{
   let comm=true,firstNoncomm=null;
   for(let a=0;a<n;a++)for(let b=0;b<n;b++){
    charge("cocycle");let q=mod(a+l[a]*b);if(l[q]!==mod(l[a]*l[b]))throw Error("bad cocycle");
    charge("commutativity");let r=mod(b+l[b]*a);if(q!==r){comm=false;if(!firstNoncomm)firstNoncomm=[a,b,q,r]}
   }
   return {l,comm,firstNoncomm};
  });
 }
 function analyze(n,laws,bs){
  let qs=[],reps=new Map(),L=laws.length;
  for(let a=0;a<n;a++)for(let b of bs){
   let values=laws.map(({l})=>{charge("query");return (a+l[a]*b)%n});
   let seen=new Map(),labels=values.map(v=>{charge("partition");if(!seen.has(v))seen.set(v,seen.size);return seen.get(v)}),sig=labels.join(",");
   if(!reps.has(sig)){let q={a,b,values,labels};reps.set(sig,q);qs.push(q)}
   else {let r=reps.get(sig);for(let i=0;i<L;i++){charge("partition");if(r.labels[i]!==labels[i])throw Error("partition collision");}}
  }
  let universe=Array.from({length:L},(_,i)=>i);
  const bucket=(indices,q)=>{let m=new Map();for(let i of indices){charge("decision");let x=q.values[i];if(!m.has(x))m.set(x,[]);m.get(x).push(i)}return m};
  const pure=(indices,ys)=>indices.every(i=>{charge("decision");return ys[i]===ys[indices[0]]});
  const solves=(indices,q,ys)=>Array.from(bucket(indices,q).values()).every(g=>pure(g,ys));
  function target(ys){
   let fullGroups=new Map();for(let i of universe){let key=qs.map(q=>{charge("decision");return q.labels[i]}).join(",");if(!fullGroups.has(key))fullGroups.set(key,[]);fullGroups.get(key).push(i)}
   let conflict=null;
   for(let g of fullGroups.values())if(!pure(g,ys)){conflict=[g[0],g.find(i=>ys[i]!==ys[g[0]])];break}
   if(pure(universe,ys))return {fixed:0,adaptive:0,fullConflict:null,fixedWitness:[],tree:null};
   let one=qs.find(q=>solves(universe,q,ys));
   if(one){for(let g of bucket(universe,one).values()){charge("replay",g.length);if(!pure(g,ys))throw Error("one replay")}return {fixed:1,adaptive:1,fullConflict:null,fixedWitness:[[one.a,one.b]],tree:{first:[one.a,one.b]}}}
   if(conflict)return {fixed:"impossible",adaptive:"impossible",fullConflict:conflict,fixedWitness:null,tree:null};
   let fp=null;outer:for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++){let p=qs[i],q=qs[j];if(Array.from(bucket(universe,p).values()).every(g=>solves(g,q,ys))){fp=[p,q];break outer}}
   let tree=null;
   for(let p of qs){let children=[],ok=true;for(let [response,g] of bucket(universe,p)){
    if(pure(g,ys)){children.push({response,query:null});continue}
    let q=qs.find(q=>solves(g,q,ys));if(!q){ok=false;break}children.push({response,query:[q.a,q.b]})
   }if(ok){tree={first:[p.a,p.b],children};break}}
   if(fp){for(let g of bucket(universe,fp[0]).values())for(let h of bucket(g,fp[1]).values()){charge("replay",h.length);if(!pure(h,ys))throw Error("fixed replay")}}
   if(tree){let p=qs.find(q=>q.a===tree.first[0]&&q.b===tree.first[1]);for(let [v,g] of bucket(universe,p)){let child=tree.children.find(x=>x.response===v);if(child.query){let q=qs.find(q=>q.a===child.query[0]&&q.b===child.query[1]);for(let h of bucket(g,q).values()){charge("replay",h.length);if(!pure(h,ys))throw Error("adaptive replay")}}else{charge("replay",g.length);if(!pure(g,ys))throw Error("terminal replay")}}}
   return {fixed:fp?2:">2",adaptive:tree?2:">2",fullConflict:null,fixedWitness:fp?.map(q=>[q.a,q.b])??null,tree};
  }
  return {raw:n*bs.length,representatives:qs.length,property:target(laws.map(l=>l.comm)),law:target(universe)};
 }
 let rows=[],controls=[],lawCensus=[];
 for(let k=3;k<=6;k++){
  let n=2**k,all=enumerate(n);lawCensus.push({n,regularLaws:all.length});
  for(let s=0;s<k;s++)for(let m=3;m<n;m+=2){
   let z=2**s;
   let laws=all.filter(({l})=>l.every((v,a)=>{charge("observer");return ((v-1)*z-(m-1)*a)%n===0}));
   if(s===0||laws.length<=1){controls.push({n,s,m,laws:laws.length});continue}
   let unit=analyze(n,laws,[1,2,4]),even=analyze(n,laws,[2,4]);
   rows.push({n,s,m,laws:laws.map(l=>({u:l.l[1],v:l.l[2],comm:l.comm})),unit,even});
  }
 }
 let totals={fibers:rows.length,laws:rows.reduce((a,r)=>a+r.laws.length,0),empty:controls.filter(r=>r.s>0&&!r.laws).length,unitControls:controls.filter(r=>r.s===0&&r.laws===1).length,nonunitSingletons:controls.filter(r=>r.s>0&&r.laws===1).length,unitPropertyCheaper:rows.filter(r=>typeof r.unit.property.fixed==="number"&&r.unit.property.fixed<r.unit.law.fixed).length,unitLawWithinTwo:rows.filter(r=>typeof r.unit.law.fixed==="number"&&r.unit.law.fixed<=2).length,evenLawImpossible:rows.filter(r=>r.even.law.fixed==="impossible").length,evenPropertyImpossible:rows.filter(r=>r.even.property.fixed==="impossible").length,adaptiveGaps:rows.filter(r=>[r.unit,r.even].some(x=>x.law.fixed!==x.law.adaptive||x.property.fixed!==x.property.adaptive)).length,rawUnit:rows.reduce((a,r)=>a+r.unit.raw,0),rawEven:rows.reduce((a,r)=>a+r.even.raw,0),repsUnit:rows.reduce((a,r)=>a+r.unit.representatives,0),repsEven:rows.reduce((a,r)=>a+r.even.representatives,0)};
 return {totals,charges,lawCensus,rows,controls};
}
console.log(JSON.stringify(reconstruct(),null,2));
