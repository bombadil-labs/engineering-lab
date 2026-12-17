function run(large,prices){
  const cap=10000000,prior=217243;let cost=prior;const charge=(n=1)=>{if(cost+n>cap)throw Error("cap");cost+=n};
  const cmp=(a,b)=>{charge();return a<b?-1:a>b?1:0},parse=k=>k.split(",").map(BigInt),key=(a,b)=>a<=b?`${a},${b}`:`${b},${a}`,par=x=>(x%2n+2n)%2n;
  const toggle=(s,k)=>{charge();s.has(k)?s.delete(k):s.add(k)};
  const equal=(a,b)=>{charge();if(a.size!==b.size)return false;for(const k of a){charge();if(!b.has(k))return false}return true};
  const compact=f=>{const groups=new Map,res=new Set;for(const z of f){charge(5);const [a,b]=parse(z),n=(b-a+1n)/4n,l=a+1n,h=l+2n*n,s=a+b;toggle(res,key(a+2n*n,b-2n*n));if(n){const id=`${s},${par(l)}`;if(!groups.has(id))groups.set(id,new Set);toggle(groups.get(id),l);toggle(groups.get(id),h)}}const iv=[];for(const [id,e] of groups){charge();const s=BigInt(id.split(",")[0]),a=[...e].sort(cmp);if(a.length%2)throw Error("endpoint parity");for(let i=0;i<a.length;i+=2){charge();iv.push([s,a[i],a[i+1]])}}iv.sort((a,b)=>cmp(a[0],b[0])||cmp(a[1],b[1]));return {iv,res}};
  const peel=f=>{const res=new Set(f),q=new Set;while(true){let z=null,gap=2n;for(const t of res){charge();const [a,b]=parse(t);if(b-a>gap){gap=b-a;z=t}}charge();if(z===null)break;const [a,b]=parse(z);toggle(q,key(a+1n,b-1n));toggle(res,z);toggle(res,key(a+2n,b-2n))}return {q,res}};
  function price(iv){let n=0n,d=0n;const abs=x=>x<0n?-x:x;function digits(l,h){charge();const m=(h-l)/2n;const below=x=>{charge();return x<=l?0n:x>=h?m:(x-l+1n)/2n};let s=m+below(0n);const max=abs(l)>abs(h-2n)?abs(l):abs(h-2n);for(let p=10n;p<=max;p*=10n){charge();s+=below(1n-p)+m-below(p)}return s}for(const [s,l,h] of iv){charge();n+=(h-l)/2n;d+=digits(l,h)+digits(s-h+2n,s-l+2n)}return n?1n+4n*n+d:2n}
  function* terms(iv){for(const [s,l,h] of iv){charge();for(let i=l;i<h;i+=2n){charge();yield [i,s-i]}}}
  const exp=iv=>{const q=new Set;for(const [a,b] of terms(iv))toggle(q,key(a,b));return q};
  const js=x=>JSON.stringify(x,(_,v)=>typeof v==="bigint"?String(v):v);
  const ids=r=>`${r.k}:${r.r}:${r.label}`,pm=new Map(prices.rows.filter(r=>r.cohort==="large").map(r=>[r.row,r]));
  const rows=[],failures=[],deferred=[];let active=null;
  const mask=(1n<<64n)-1n;
  function hash(i){let x=(i+0x9e3779b97f4a7c15n)&mask;x=((x^(x>>30n))*0xbf58476d1ce4e5b9n)&mask;x=((x^(x>>27n))*0x94d049bb133111ebn)&mask;return Number((x^(x>>31n))&1n)}
  function evaluate(iter,X,cached){const memo=new Map,seen=new Set;let reads=0,lookups=0,v=0;const get=i=>{charge();lookups++;seen.add(i);if(cached&&memo.has(i))return memo.get(i);charge();reads++;const b=X(i);if(cached){charge();memo.set(i,b)}return b};for(const [a,b] of iter()){charge();v^=get(a)&get(b)}return {v,reads,lookups,union:seen.size,occupancy:memo.size}}
  try{
    for(const r of large.rows.filter(r=>r.k===12||(r.k===16&&r.r<=1))){
      active=ids(r);const raw=BigInt(r.raw),guard=500n*raw+10000n,mem=128n*(raw+BigInt(r.target.length))+4096n;
      if(guard>BigInt(cap-cost)||mem>134217728n){deferred.push({row:active,guard:String(guard),mem:String(mem)});break}
      const start=cost, a=peel(r.target),peeling=cost-start;
      let t=cost;const b=compact(r.target),compactUnits=cost-t;
      t=cost;const bytes=price(b.iv),priceUnits=cost-t;
      t=cost;const q=exp(b.iv),expandUnits=cost-t;
      t=cost;const p=pm.get(active),explicitBytes=js([...q].sort()).length,compactBytes=js(b.iv).length;charge(q.size+1);
      if(!equal(a.q,q)||!equal(a.res,b.res)||!equal(b.res,new Set(r.residual))||js(b.iv)!==js(r.iv)||BigInt(q.size)!==BigInt(r.count)||bytes!==BigInt(explicitBytes)||explicitBytes!==Number(p.explicitBytes)||compactBytes!==p.compactBytes||(!b.res.size)!==r.accepted)throw Error("construction/price mismatch");
      // Verify the exact squarefree ANF of DE XOR ED, independently expanding each monomial.
      const defect=new Set;for(const z of q){charge();const [i,j]=parse(z);for(const di of [-1n,1n])for(const dj of [-1n,1n])toggle(defect,key(i+di,j+dj));toggle(defect,key(i-1n,j-1n));toggle(defect,key(i+1n,j+1n))}
      for(const z of b.res)toggle(defect,z);if(!equal(defect,new Set(r.target)))throw Error("ANF mismatch");
      const validation=cost-t,accepted=b.res.size===0,choice=!accepted?"none":explicitBytes<=compactBytes?"explicit":"compact";
      if(choice!==p.choice)throw Error("selector mismatch");
      const row={row:active,k:r.k,label:r.label,accepted,choice,count:q.size,explicitBytes,compactBytes,peeling,compactUnits,priceUnits,expandUnits,validation,guard:String(guard),oldModeledPayload:String(mem),exercises:[]};
      if(accepted){
        const first=parse([...q][0]),explicitIter=function*(){for(const z of a.q){charge();yield parse(z)}},compactIter=()=>terms(b.iv);
        for(const [assignment,X] of [["zero",i=>0],["seeded",hash],["pair-sensitive",i=>Number(i===first[0]||i===first[1])]]){
          const arms={};
          for(const [name,it,cached] of [["explicit-uncached",explicitIter,false],["explicit-cached",explicitIter,true],["compact-uncached",compactIter,false],["compact-cached",compactIter,true]]){
            t=cost;arms[name]=evaluate(it,X,cached);arms[name].units=cost-t;
          }
          t=cost;let want=0,got=0;for(const z of q){charge(9);const [i,j]=parse(z);got^=((X(i-1n)^X(i+1n))&(X(j-1n)^X(j+1n)))^(X(i-1n)&X(j-1n))^(X(i+1n)&X(j+1n))}
          for(const z of r.target){charge(3);const [i,j]=parse(z);want^=X(i)&X(j)}
          if(got!==want||Object.values(arms).some(x=>x.v!==arms["explicit-uncached"].v||x.union!==Number(r.essential))||Object.entries(arms).some(([n,x])=>x.reads!==(n.endsWith("-cached")?x.union:2*q.size)||x.occupancy!==(n.endsWith("-cached")?x.union:0)))throw Error("exercise mismatch");
          if(assignment==="pair-sensitive"&&arms["explicit-uncached"].v!==1)throw Error("pair sensitivity");
          row.exercises.push({assignment,arms,directDefect:got,targetValue:want,directCheckUnits:cost-t});
        }
      }
      row.units=cost-start;if(BigInt(row.units)>guard)throw Error("preflight underestimate");rows.push(row);
    }
  }catch(e){failures.push({row:active,error:String(e)})}
  const pos=rows.filter(x=>x.accepted),ex=pos.flatMap(x=>x.exercises),sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
  const summary={rows:rows.length,positive:pos.length,negative:rows.length-pos.length,explicit:pos.filter(x=>x.choice==="explicit").length,compact:pos.filter(x=>x.choice==="compact").length,assignments:ex.length,armChecks:4*ex.length,directChecks:ex.length,cacheSavingCases:pos.filter(x=>x.exercises[0].arms["explicit-cached"].reads<x.exercises[0].arms["explicit-uncached"].reads).length,uncachedReads:sum(ex,x=>x.arms["explicit-uncached"].reads),cachedReads:sum(ex,x=>x.arms["explicit-cached"].reads),uncachedUnits:sum(ex,x=>x.arms["explicit-uncached"].units),cachedUnits:sum(ex,x=>x.arms["explicit-cached"].units),cacheOccupancyMax:Math.max(0,...ex.map(x=>x.arms["explicit-cached"].occupancy)),peelingUnits:sum(rows,x=>x.peeling),compactUnits:sum(rows,x=>x.compactUnits),priceUnits:sum(rows,x=>x.priceUnits),expandUnits:sum(rows,x=>x.expandUnits),validationUnits:sum(rows,x=>x.validation),payloadSelectorSetupRegret:sum(pos,x=>{const chosen=x.compactUnits+x.priceUnits+(x.choice==="explicit"?x.expandUnits:0);return chosen-Math.min(x.peeling,x.compactUnits)}),compactCheaperSetupCases:pos.filter(x=>x.compactUnits<x.peeling).length,explicitCheaperSetupCases:pos.filter(x=>x.peeling<x.compactUnits).length,selectorExerciseRegret:sum(pos,x=>sum(x.exercises,a=>a.arms[x.choice+"-uncached"].units-Math.min(a.arms["explicit-uncached"].units,a.arms["compact-uncached"].units)))};
  return {schema:"span-hybrid-exercise-checkpoint-v1",prior,cost,increment:cost-prior,cap,summary,failures,deferred,rows,convention:"Precharged named units: scan, toggle, interval step, arithmetic group, price threshold, comparison, explicit term iteration, oracle call, cache lookup and insertion; direct check grouped charges. Excludes JS internal serialization/sort except explicit charge, BigInt bit cost, instrumentation sets, wall time and heap. Setup regret includes selector compact+price+expand when selected, compares measured construction-only best; exercise regret compares uncached paths only. Not physical performance."}
}
if(require.main===module){const fs=require('fs');console.log(JSON.stringify(run(...process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')))),null,2))}
