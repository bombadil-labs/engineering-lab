// Independent saved-output audit; run node AUDIT.js /path/to/E2-RAMP-r478-20261218
const fs=require("fs"), path=require("path");
const get=p=>JSON.parse(fs.readFileSync(path.join(process.argv[2],p),"utf8"));
const gcd=(a,b)=>{a=a<0n?-a:a;while(b){[a,b]=[b,a%b]}return a};
const frac=(a,b)=>{let g=gcd(a,b);return[a/g,b/g]};
const direct=(f,q)=>{let a=0n,b=1n;for(let n=1;n<f.length;n++)if(q>2*n){let d=BigInt(2*n);[a,b]=frac(a*d+b*f[n]*BigInt(q-2*n),b*d)}return a+"/"+b};
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const out=[];
for(const p of ["dense-n16.json","remaining-n16.json","static-sparse-n64.json","dense-n64.json","edits-n64.json"]){
let j=get(p),N=j.N,initial=Array.from({length:N+1},(_,n)=>n?BigInt((17*n+3)%11-5):0n),f=initial.slice(),dense=[],stat=[],edits=[];
for(let n=1;n<=N;n++)for(let q of [2*n,2*n+1])dense.push(direct(initial,q));
for(let q=0;q<=2*N+2;q++)stat.push(direct(initial,q));
for(let t=0;t<2*N;t++){f[1+(37*t+11)%N]+=BigInt((13*t+7)%9-4);for(let q of [1+(53*t+9)%(2*N+2),2*N+2])edits.push(direct(f,q))}
let expected={dense,static:stat,edits,sparse:[direct(initial,2*N+2)]};
let rows=j.rows.map(r=>{let work=r.work??"dense",v=r.outputs??[], e=expected[work],final=work==="edits"?f:initial;let recovered=r.recovered??[],slopes=r.slopeJumps??[];if(v.length&& (v.length!==e.length||v.some((x,i)=>x!==e[i])))throw Error("query mismatch "+p);if(recovered.length&&(recovered.length!==N||recovered.some((x,i)=>x!==final[i+1]+"/1")))throw Error("inverse mismatch "+p);if(slopes.length&&(slopes.length!==N||slopes.some((x,i)=>x!==frac(final[i+1],BigInt(i+1)).join("/"))))throw Error("slope mismatch "+p);return {work,kind:r.kind,mode:r.mode,outputs:v.length,inverse:recovered.length,slope:slopes.length,consumer:r.phases?r.phases.build.operations+r.queryOps+r.updateOps:null,phaseTotal:r.phases?Object.values(r.phases).reduce((a,p)=>a+p.operations,0):null,phaseMismatches:r.phases?Object.entries(r.phases).filter(([k,p])=>sum(p.counts)!==p.operations).map(([k])=>k):[]};});
if(sum(j.counts)!==j.total)throw Error("ledger count mismatch "+p);
if(p==="edits-n64.json"&&j.setup.operations+rows.reduce((a,r)=>a+r.phaseTotal,0)+j.error.partial.operations!==j.total)throw Error("phase reconciliation mismatch");
out.push({p,N,rows,total:j.total,prior:j.prior??0,cumulative:j.cumulative??j.total,partial:j.error??null});
}
console.log(JSON.stringify(out,null,2));
