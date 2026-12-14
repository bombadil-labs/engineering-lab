// Independent V1 reconstruction from E3 frozen packet; no target implementation used.
// node verify.js [profile limit=1396] [order=weight|lex]
const limit=Number(process.argv[2]||1396), order=process.argv[3]||'weight';
const pc=Array.from({length:32},(_,x)=>x.toString(2).replace(/0/g,'').length);
const committees=Array.from({length:32},(_,x)=>x).filter(x=>pc[x]===2);
const alternatives=Array.from({length:32},(_,x)=>x).filter(x=>pc[x]>0&&pc[x]<=2);
const d=(a,b)=>2-pc[a&b];
const profiles=[];function gen(p,last){if(p.length===6){profiles.push(p);return}for(let b=last;b<8;b++)gen([...p,b],b)}gen([],0);
const lex=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]-b[i]}return 0};
const total=p=>p.reduce((s,b)=>s+pc[b],0);
if(order==='weight')profiles.sort((a,b)=>total(a)-total(b)||lex(a,b));
const edit=(p,e)=>p.map((v,i)=>i===Math.floor(e/3)?v^(1<<(e%3)):v);
const cache=new Map();function feasible(p){const key=p.slice().sort((a,b)=>a-b).join(',');if(cache.has(key))return cache.get(key);const scores=Object.fromEntries(committees.map(c=>[c,p.reduce((s,v)=>s+pc[v&c],0)]));const L=committees.filter(c=>!alternatives.some(t=>p.filter(v=>pc[v&t]>pc[v&c]).length>=3*pc[t]));const best=Math.max(...L.map(c=>scores[c]));const S=L.filter(c=>scores[c]===best);const z={L,S,scores};cache.set(key,z);return z;}
// Separate coalition-first witness audit: enumerate all nonempty coalitions and affordable alternatives.
function explicitCore(p,c){for(let coal=1;coal<64;coal++){const members=p.filter((_,i)=>coal&(1<<i));for(const t of alternatives)if(6*pc[t]<=2*members.length&&members.every(v=>pc[v&t]>pc[v&c]))return false;}return true;}
function fullCore(p){return committees.filter(c=>explicitCore(p,c))}
const stats=Object.fromEntries(['L','S'].map(r=>[r,{prefixes:0,paths:0,emptyF1:0,emptyF2:0,nonfeasible:0,Gpositive:0,Rgpositive:0,Rpositive:0,emptyIntersection:0,improveTie:0,improveUnrestricted:0,firstWitness:null,firstTie:null,firstUnrestricted:null}]));
function argmin(xs,cmp){return xs.reduce((a,b)=>cmp(a,b)<=0?a:b)}
for(const p of profiles.slice(0,limit)){
 const pre=feasible(p);
 for(let e1=0;e1<18;e1++){
 const p1=edit(p,e1), f1=feasible(p1), p2=Array.from({length:18},(_,e)=>edit(p1,e)), f2=p2.map(feasible);
 for(const r of ['L','S']){
 const s=stats[r], A=f1[r], B=f2.map(x=>x[r]), E=B.map((b,e)=>b.length?e:-1).filter(e=>e>=0);
 const nearest=A.map(a=>B.map(bs=>Math.min(...bs.map(b=>d(a,b)))));
 for(const c0 of pre.L){s.prefixes++;s.paths+=18;if(!A.length){s.emptyF1++;continue;}s.emptyF2+=18-E.length;if(E.length!==18)s.nonfeasible++;if(!E.length)continue;
 const costs=A.map((a,i)=>nearest[i].map(v=>d(c0,a)+v));
 const opt=E.map(e=>Math.min(...costs.map(c=>c[e])));
 const regrets=A.map((a,i)=>Math.max(...E.map((e,j)=>costs[i][e]-opt[j])));
 const inds=A.map((_,i)=>i), dist=i=>d(c0,A[i]), score=i=>f1.scores[A[i]];
 const G=argmin(inds,(i,j)=>dist(i)-dist(j)||score(j)-score(i)||A[i]-A[j]);
 const Rg=argmin(inds.filter(i=>dist(i)===dist(G)),(i,j)=>regrets[i]-regrets[j]||score(j)-score(i)||A[i]-A[j]);
 const R=argmin(inds,(i,j)=>regrets[i]-regrets[j]||dist(i)-dist(j)||score(j)-score(i)||A[i]-A[j]);
 const O=E.map((e,j)=>A.filter((a,i)=>costs[i][e]===opt[j]));
 const intersection=A.filter(a=>O.every(o=>o.includes(a)));
 if((regrets[R]===0)!==!!intersection.length)throw Error('intersection equivalence');
 if(regrets[G]>0)s.Gpositive++;if(regrets[Rg]>0)s.Rgpositive++;if(regrets[R]>0)s.Rpositive++;if(!intersection.length)s.emptyIntersection++;
 if(regrets[G]>regrets[Rg])s.improveTie++;if(regrets[Rg]>regrets[R])s.improveUnrestricted++;
 const witness=()=>({p,e1,p1,c0,first:A,policy:{G:A[G],Rg:A[Rg],R:A[R]},worst:{G:regrets[G],Rg:regrets[Rg],R:regrets[R]},intersection,continuations:E.map((e,j)=>({e,p2:p2[e],F2:B[e],O:O[j],opt:opt[j],costs:costs.map(c=>c[e])}))});
 if(!intersection.length&&!s.firstWitness)s.firstWitness=witness();if(regrets[G]>regrets[Rg]&&!s.firstTie)s.firstTie=witness();if(regrets[Rg]>regrets[R]&&!s.firstUnrestricted)s.firstUnrestricted=witness();
 }
 }
 }
}
let witnessCoreChecks=0, witnessPathChecks=0;for(const r of ['L','S'])for(const w of [stats[r].firstWitness,stats[r].firstTie,stats[r].firstUnrestricted]){if(!w)continue;for(const p of [w.p,w.p1,...w.continuations.map(x=>x.p2)]){if(JSON.stringify(fullCore(p))!==JSON.stringify(feasible(p).L))throw Error('coalition discrepancy');witnessCoreChecks+=10;}for(const c of w.continuations){const min=Math.min(...w.first.flatMap(a=>c.F2.map(b=>d(w.c0,a)+d(a,b))));if(min!==c.opt)throw Error('path discrepancy');witnessPathChecks++;}}
console.log(JSON.stringify({limit,order,cache:cache.size,firstProfile:profiles[0],lastProfile:profiles[limit-1],witnessCoreChecks,witnessPathChecks,stats},null,2));
