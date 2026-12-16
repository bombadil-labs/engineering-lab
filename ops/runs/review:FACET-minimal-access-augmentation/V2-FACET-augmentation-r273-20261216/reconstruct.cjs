'use strict';
function reconstruct(rows){
 let units=0;const charge=(k=1)=>{if(units+k>10000000)throw Error("logical limit");units+=k};
 const same=(a,b)=>{charge();return a===b};
 const report=[];let parityChecks=0,commChecks=0;
 for(const row of rows){const {n,F}=row,L=F.length; if(n>64||L>40)throw Error("payload bound");
 const prod=(i,a,b)=>{charge();return (a+F[i][a]*b)%n};
 const comm=F.map((_,i)=>{for(let a=0;a<n;a++)for(let b=0;b<n;b++){commChecks++;if(!same(prod(i,a,b),prod(i,b,a)))return false}return true});
 if(comm.some((v,i)=>v!==row.comm[i]))throw Error("comm control");
 const even=F.map((_,i)=>Array.from({length:n},(_,a)=>prod(i,a,2)).join(","));
 const gen=F.map((_,i)=>[prod(i,1,2),prod(i,2,2)].join(","));
 for(let i=0;i<L;i++)for(let j=i+1;j<L;j++){
   const eq=even[i]===even[j];if(eq!==(gen[i]===gen[j]))throw Error("generator partition");
   for(let a=0;a<n;a++){charge();if((F[i][a]===F[j][a])!==(prod(i,a,3)===prod(j,a,3)))throw Error("odd partition");parityChecks++;}
 }
 const queries=[];for(let a=0;a<n;a++)for(let b of [1,2,4])queries.push({a,b,v:F.map((_,i)=>prod(i,a,b))});
 const rec={n,s:row.s,m:row.m,L,targets:{}};
 for(let kind of ["comm","law"]){
  const label=F.map((_,i)=>kind==="law"?i:Number(comm[i]));
  let pairs=[];for(let i=0;i<L;i++)for(let j=i+1;j<L;j++){charge();if(label[i]!==label[j]&&even[i]===even[j])pairs.push([i,j]);}
  const cov=Array.from({length:n},(_,a)=>{let bits=0n;pairs.forEach(([i,j],k)=>{charge();if(F[i][a]!==F[j][a])bits|=1n<<BigInt(k)});return bits});
  const full=(1n<<BigInt(pairs.length))-1n;
  let mins=full===0n?[[]]:[];if(!mins.length){for(let a=0;a<n;a++){charge();if(cov[a]===full)mins.push([a]);}}if(!mins.length){for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){charge();if((cov[a]|cov[b])===full)mins.push([a,b]);}}
  if(!mins.length)throw Error("generator bound");
  function rawGood(A){let seen=new Map();for(let i=0;i<L;i++){charge();let k=even[i]+";"+A.map(a=>F[i][a]).join(",");if(seen.has(k)&&seen.get(k)!==label[i])return false;seen.set(k,label[i]);}return true}
  let raw=[];if(rawGood([]))raw=[[]];else{for(let a=0;a<n;a++)if(rawGood([a]))raw.push([a]);if(!raw.length)for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if(rawGood([a,b]))raw.push([a,b]);}
  if(JSON.stringify(raw)!==JSON.stringify(mins))throw Error("raw vs cover");
  const start=Array.from({length:L},(_,i)=>i);
  const solve=(A,budget,initial=[start])=>{
    const q=queries.filter(q=>q.b!==1||A===null||A.includes(q.a));const memo=new Map();
    function depth(S,k){charge();if(S.every(i=>label[i]===label[S[0]]))return 0;let key=S.join(",")+"/"+k;if(memo.has(key))return memo.get(key);let best=Infinity;let used=new Set();
      for(let query of q){charge();const odd=query.b===1?1:0;if(k<odd)continue;let buckets=new Map();for(let i of S){charge();let v=query.v[i];if(!buckets.has(v))buckets.set(v,[]);buckets.get(v).push(i)}if(buckets.size===1)continue;let groups=[...buckets.values()].sort((x,y)=>x[0]-y[0]);let sig=odd+":"+groups.map(g=>g.join(",")).join(";");if(used.has(sig))continue;used.add(sig);let worst=0;for(let g of groups){worst=Math.max(worst,depth(g,k-odd));if(worst+1>=best)break}best=Math.min(best,worst+1);if(best===1)break;}
      memo.set(key,best);return best;}
    return Math.max(...initial.map(S=>depth(S,budget)));
  };
  const asVal=x=>Number.isFinite(x)?x:null;
  const all=[0,1,2].map(b=>asVal(solve(null,b)));
  const fixed=[0,1,2].map(b=>asVal(solve(mins[0],b)));
  const byGen=new Map();gen.forEach((g,i)=>{if(!byGen.has(g))byGen.set(g,[]);byGen.get(g).push(i)});
  const prepaid=[0,1,2].map(b=>{let x=solve(null,b,[...byGen.values()]);return asVal(2+x)});
  rec.targets[kind]={pairs:pairs.length,min:mins[0],ties:mins.length,all,fixed,prepaid,commonCandidates:mins};
 }
 report.push(rec);
 }
 const agg={fibers:report.length,laws:report.reduce((s,r)=>s+r.L,0),pairs:0,matchedFronts:0,commMixed:0,lawTwoOdd:0,common:{},units,parityChecks,commChecks};
 for(let r of report){for(let k of ["comm","law"]){let t=r.targets[k];agg.pairs+=t.pairs;agg.matchedFronts+=Number(JSON.stringify(t.all)===JSON.stringify(t.fixed));}
 let c=r.targets.comm,l=r.targets.law;if(c.min.length===1&&c.all[1]===2)agg.commMixed++;if(l.all[1]===null&&l.all[2]!==null)agg.lawTwoOdd++;}
 for(let k of ["comm","law"]){let eligible=[];for(let a=0;a<8;a++){if(report.every(r=>r.targets[k].commonCandidates.some(x=>x.every(v=>v===a))))eligible.push([a])}if(!eligible.length){for(let a=0;a<8;a++)for(let b=a+1;b<8;b++){if(report.every(r=>r.targets[k].commonCandidates.some(x=>x.every(v=>v===a||v===b))))eligible.push([a,b])}}agg.common[k]=eligible;}
 return {agg,report};
}
if(require.main===module){const fs=require('fs');const rows=process.argv.slice(2).flatMap(p=>JSON.parse(fs.readFileSync(p,'utf8')).rows);console.log(JSON.stringify(reconstruct(rows),null,2));}
module.exports={reconstruct};
