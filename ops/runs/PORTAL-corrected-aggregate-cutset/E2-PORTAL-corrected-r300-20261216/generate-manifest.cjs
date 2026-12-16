"use strict";
const generateManifest = function generateManifest() {
  const limit=10000000, prior=287748;
  let total=prior, counts={};
  function charge(key,n=1){if(total+n>limit)throw Error("cap before "+key);total+=n;counts[key]=(counts[key]||0)+n;}
  function check(x,msg){charge("validation");if(!x)throw Error(msg);}
  const bases=[],labels=[],keys=new Set();
  for(const n of [4,6,8,10,12])for(let seed=1;seed<=8;seed++){
    charge("fixture");let x=seed;
    function next(){charge("rng",3);x=(x^(x<<13))>>>0;x=(x^(x>>>17))>>>0;x=(x^(x<<5))>>>0;return x;}
    const pairs=[],triples=[];
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      charge("enumerate",2);pairs.push([i,j]);
      for(let k=j+1;k<n;k++){charge("enumerate",3);triples.push([i,j,k]);}
    }
    function choose(a,m){check(m<=a.length,"impossible sample");for(let i=0;i<m;i++){charge("sample",4);let j=i+next()%(a.length-i);[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,m);}
    const p=choose(pairs,Math.min(2*n,pairs.length)),t=choose(triples,Math.min(n,triples.length));
    function priced(v){charge("weight",1+v.length);return {v,w:next()%5,p:false};}
    const unary=Array.from({length:n},(_,i)=>priced([i])),binary=p.map(priced),ternary=t.map(priced);
    const protectedRows=[];if(seed%2===0){charge("protection",2);protectedRows.push({v:[0,1],w:0,p:true});}if(seed===8){charge("protection");protectedRows.push({v:[0],w:0,p:true});}
    for(const group of [binary,ternary]){
      const s=new Set();for(const r of group){charge("validation",r.v.length);check(r.v.every((a,i)=>a>=0&&a<n&&(i===0||a>r.v[i-1])),"support");const key=r.v.join(",");check(!s.has(key),"duplicate support");s.add(key);check(r.w>=0&&r.w<=4,"weight");}
    }
    const id=`n${n}-s${seed}`;
    bases.push({id,n,seed,unary,binary,ternary,protected:protectedRows,final_rng:x});
    [0,1,2,4,Math.min(8,n)].forEach((k,ordinal)=>{charge("label");check(k<=ternary.length,"prefix");labels.push({id:`${id}-o${ordinal}`,base:id,n,seed,t:k,ordinal});keys.add(`${n}/${seed}/${k}`);});
  }
  check(bases.length===40&&labels.length===200&&keys.size===192,"cardinality");
  return {schema:"PORTAL-corrected-fixture-manifest-v1",anchor:{index:0,value:1},row_order:"unary, binary, first t ternary, protected",rng:"xorshift32 unsigned; support draws before all weights; partial Fisher-Yates; modulo sampling",bases,labels,distinct_key_count:keys.size,prior_control_charges:prior,manifest_charges:counts,cumulative_logical_charges:total,limit,accounting:"precharged named logical primitive/visit units; not instruction count; excludes serialization and small metadata"};
};
console.log(JSON.stringify(generateManifest(),null,2));
