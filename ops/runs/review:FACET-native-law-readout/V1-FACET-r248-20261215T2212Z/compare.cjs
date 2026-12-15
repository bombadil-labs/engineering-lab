function compare(s,l,r){
let checks=0,failures=[],treeCount=0,treeVisits=0,collisions=0,fullPairs=0,unitPairs=0,genPairs=0,agg={},generatorEvenProperty=0;function ck(b,msg){checks++;if(!b)failures.push(msg);}
for(let row of [...s.rows,...l.rows]){
let {n,F,comm}=row,key=[n,row.s,row.m].join("/"),q=r.rows.find(x=>x.n===n&&x.s===row.s&&x.m===row.m);
ck(!!q,key+" fixture");let canon=a=>a.sort().join(";");ck(canon(F.map((f,i)=>[f[1],f[2],comm[i]].join(",")))===canon(q.laws.map(x=>[x.u,x.v,x.comm].join(","))),key+" generators");
for(let i=0;i<F.length;i++){let f=F[i],c=true;for(let a=0;a<n;a++){ck(((f[a]-1)*2**row.s-(row.m-1)*a)%n===0,key+" observer");for(let b=0;b<n;b++){let x=(a+f[a]*b)%n;ck(f[x]===f[a]*f[b]%n,key+" cocycle");if(x!==(b+f[b]*a)%n)c=false;fullPairs++;}}ck(c===comm[i],key+" comm");}
ck(new Set(F.map(f=>[f[1],f[2]].join())).size===F.length,key+" fixed unit generator separation");genPairs++;
for(let d of row.diagnostics){
let id=d.bs.join(",")+":"+d.target,rr=d.bs.length===3?q.unit:q.even,t=d.target==="comm"?rr.property:rr.law;
let label=i=>d.target==="comm"?Number(comm[i]):i,val=(i,a,b)=>(a+F[i][a]*b)%n;
let reps=new Set(),cells=0,bits=0,hist={},sig=F.map(()=>[]);
for(let a=0;a<n;a++)for(let b of d.bs){let vals=F.map((_,i)=>val(i,a,b)),m=new Map();let part=vals.map(v=>{if(!m.has(v))m.set(v,m.size);return m.get(v)});reps.add(part.join(","));cells+=F.length;bits+=Math.ceil(Math.log2(m.size));hist[m.size]=(hist[m.size]||0)+1;vals.forEach((v,i)=>sig[i].push(v));}
ck((d.minimum===null?"impossible":d.minimum)===t.fixed&&t.fixed===t.adaptive,key+id+" optimum");
if(d.rawQueries!==undefined){ck(d.rawQueries===n*d.bs.length&&d.distinctPartitions===reps.size&&d.rawResponseCells===cells&&d.compiledPartitionCells===reps.size*F.length&&d.idealAlphabetBits===bits,key+id+" ledger");ck(Object.keys(hist).length===Object.keys(d.alphabetHistogram).length&&Object.keys(hist).every(k=>hist[k]===d.alphabetHistogram[k]),key+id+" histogram");let a=agg[id]??={raw:0,reps:0,cells:0,compiled:0,bits:0,rawBits:0,maxAlphabet:0};a.raw+=n*d.bs.length;a.reps+=reps.size;a.cells+=cells;a.compiled+=reps.size*F.length;a.bits+=bits;a.rawBits+=n*d.bs.length*Math.log2(n);a.maxAlphabet=Math.max(a.maxAlphabet,...Object.keys(hist).map(Number));}
else{ck(d.queryCount===n*d.bs.length,key+id+" query count");ck(d.responseAlphabets.length===n*d.bs.length&&d.responseAlphabets.every(x=>new Set(F.map((_,i)=>val(i,x.a,x.b))).size===x.size),key+id+" alphabet");}
if(d.witness){let {i,j}=d.witness;ck(label(i)!==label(j)&&sig[i].join()===sig[j].join(),key+id+" collision");collisions++;}
let ts=[...Object.entries(d.trees).filter(([k])=>k!=="generators"),...d.trees.generators.map(x=>["gen"+x.b,x.tree])];
for(let [k,tree] of ts){let cost=k.startsWith("gen")?d.costs.generators.find(x=>x.b===+k.slice(3)).cost:d.costs[k];if(k.startsWith("gen")){let b=+k.slice(3),groups=new Map(),ok=true;for(let i=0;i<F.length;i++){let sig=[val(i,1,b),val(i,2,b)].join();if(groups.has(sig)&&groups.get(sig)!==label(i))ok=false;groups.set(sig,label(i));}ck(ok===(tree!==null),key+id+k+" generator availability");if(b!==1&&d.target==="comm"&&ok)generatorEvenProperty++;}
if(tree===null){ck(cost===null,key+id+k+" null");continue;}treeCount++;let max=0,sum=0;for(let i=0;i<F.length;i++){let cur=tree,depth=0;while(cur&&cur.probe){let [a,b]=cur.probe;ck(d.bs.includes(b)&&a>=0&&a<n,key+id+k+" probe");cur=cur.branches[String(val(i,a,b))];depth++;if(depth>3)break;}ck(cur?.label===label(i),key+id+k+" leaf");treeVisits++;max=Math.max(max,depth);sum+=depth;}ck((typeof cost==="object"?cost.worst:cost)===max,key+id+k+" depth");if(typeof cost==="object")ck(cost.visits===sum,key+id+k+" visits");}
}}
for(let {n,m,lawCount,minimum} of l.unit){ck(lawCount===1&&minimum===0,"unit metadata");let f=Array.from({length:n},(_,a)=>(1+(m-1)*a)%n);for(let a=0;a<n;a++)for(let b=0;b<n;b++){ck(f[(a+f[a]*b)%n]===f[a]*f[b]%n&&(a+f[a]*b)%n===(b+f[b]*a)%n,"unit law");unitPairs++;}}
let p=s.perturbation;ck(p.law.every((v,a)=>((v-1)*p.z-(p.m-1)*a)%p.n===0),"perturbation observer");let [a,b]=p.cocyclePair;ck(p.law[(a+p.law[a]*b)%p.n]===p.actual&&p.law[a]*p.law[b]%p.n===p.required&&p.actual!==p.required,"perturbation failure");let small=Object.values(s.counts).reduce((a,b)=>a+b,0),large=Object.values(l.counts).reduce((a,b)=>a+b,0);ck(small===s.charged&&small+large===l.charged,"charge sums only");
return {checks,failures,treeCount,treeVisits,collisions,fullPairs,unitPairs,genPairs,generatorEvenProperty,agg,small,large,total:small+large};
}
const fs=require('node:fs'); const [s,l,r]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8'))); console.log(JSON.stringify(compare(s,l,r),null,2));
