function audit(small,suffix,large){
 const span=vs=>{let s=new Set([0]);for(const v of vs)for(const w of [...s])s.add(w^v);return [...s].sort((a,b)=>a-b)};
 const rank=s=>Math.log2(s.length), add=(a,b)=>{for(const k of Object.keys(b))a[k]=(a[k]||0)+b[k];return a};
 let discrepancies=[],comparisons=0,queryChecks=0;
 function ck(a,b,where){comparisons++;if(a!==b)discrepancies.push({where,a,b})}
 function pair(L,M,d,h,records){
  const mask=(1<<d)-1,U=L.filter(v=>(v&mask)===0).map(v=>v>>d),W=M.filter(v=>(v&mask)===0).map(v=>v>>d),K=span([...U,...W]),q=h-rank(K),n=d+h;
  let r={queries:0,naivePositive:0,actualPositive:0,falsePositive:0,choicePairs:0,syndromeDim:q,Csetup:h*(rank(U)+rank(W)),Dsetup:h*(rank(U)+rank(W))+2*h*rank(K),Esetup:n*(rank(L)+rank(M)),Bsetup:n*(rank(L)+rank(M)),Adecision:0,Bdecision:0,Cdecision:0,Ddecision:0,Edecision:0,Cwitness:0,Dwitness:0,Ewitness:0,Bwitness:0,certificateReplay:0};
  for(let x=0;x<=mask;x++){
   const a=L.filter(v=>(v&mask)===x).map(v=>v>>d),b=M.filter(v=>(v&mask)===x).map(v=>v>>d),common=a.filter(y=>b.includes(y)),cnt=Number(a.length>0)+Number(b.length>0);
   r.queries++;r.Adecision+=2*d+2;r.Bdecision+=d+1;r.Edecision+=d+1;r.Cdecision+=2*d+2+h*cnt;r.Ddecision+=2*d+2+q*cnt;
   if(cnt===2){r.naivePositive++;r.choicePairs+=a.length*b.length;if(!common.length)r.falsePositive++}
   if(common.length){r.actualPositive++;r.Cwitness+=2*h;r.Dwitness+=4*h;r.Ewitness+=2*h;r.Bwitness+=2*h;r.certificateReplay+=3}
   if(records){const z=records[x];queryChecks++;ck(z.x,x,"x");ck(JSON.stringify(z.oracle),JSON.stringify(common),"oracle");ck(z.a===null?!a.length:a.includes(z.a),true,"local a");ck(z.b===null?!b.length:b.includes(z.b),true,"local b");ck(z.commonWitness===null?!common.length:common.includes(z.commonWitness),true,"common witness");ck(z.centralWitness===null?!common.length:common.includes(z.centralWitness),true,"central witness");if(cnt===2)ck(z.sa===z.sb,common.length>0,"syndrome decision")}
  }
  r.discrepancyDim=Math.log2(r.naivePositive/r.actualPositive);return r;
 }
 let ss=[[0]],seen=new Set(["0"]);for(let i=0;i<ss.length;i++)for(let v=1;v<16;v++){let s=span([...ss[i],v]),key=s.join(",");if(!seen.has(key)){seen.add(key);ss.push(s)}}
 ss.sort((a,b)=>a.length-b.length||(()=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0})());
 let smallAgg={},largeAgg={},signs=[0,0,0],allSigns=[0,0,0],seeds={};
 for(const row of [...small.rows,...suffix.suffix.rows]){let a={};for(const M of ss)add(a,pair(ss[row.left],M,2,2));for(const k of Object.keys(a))ck(a[k],row.counts[k],`small ${row.left} ${k}`);add(smallAgg,a)}
 for(let seed=1;seed<=64;seed++){let state=seed;const next=()=>{state=(state^(state<<13))>>>0;state=(state^(state>>>17))>>>0;state=(state^(state<<5))>>>0;return state&255};let a=Array.from({length:1+seed%8},next),b=Array.from({length:1+(seed+3)%8},next),z=large.rows[seed-1];ck(JSON.stringify(a),JSON.stringify(z.gL),"gL");ck(JSON.stringify(b),JSON.stringify(z.gM),"gM");let r=pair(span(a),span(b),4,4,z.records);for(const k of Object.keys(r))ck(r[k],z[k],`seed ${seed} ${k}`);add(largeAgg,r);let save=r.Csetup+r.Cdecision-r.Dsetup-r.Ddecision,all=save+r.Cwitness-r.Dwitness;signs[save>0?0:save===0?1:2]++;allSigns[all>0?0:all===0?1:2]++;if([14,52].includes(seed))seeds[seed]={save,all,q:r.syndromeDim,defect:r.discrepancyDim}}
 const totals=r=>({C:r.Csetup+r.Cdecision,D:r.Dsetup+r.Ddecision,E:r.Esetup+r.Edecision,Cw:r.Cwitness,Dw:r.Dwitness,Ew:r.Ewitness});
 return {comparisons,queryChecks,discrepancies:discrepancies.slice(0,30),discrepancyCount:discrepancies.length,smallRows:small.rows.length+suffix.suffix.rows.length,small:totals(smallAgg),large:totals(largeAgg),signs,allSigns,seeds,smallAgg,largeAgg,authorCost:{small:small.total,suffix:suffix.suffix.total,large:large.total,largeSum:Object.values(large.cost).reduce((a,b)=>a+b,0),cumulative:large.cumulative}};
}
const fs=require('fs'); console.log(JSON.stringify(audit(...process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')))),null,2));
