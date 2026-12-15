function compare(p){
 const assert=(b,s)=>{if(!b)throw Error(s)};
 const totals={graphs:0,rows:0,fullRank:0,rankButLocal:0,gap:0,bareGap:0,sparseGap:0,dense:0,positive:0,negative:0,halfCases:0,maxAbs2:0,maxSupport:0,bruteCalls:0,componentCalls:0};
 const expected=[]; const seen=new Set(); const edgeKey=(a,b)=>[Math.min(a,b),Math.max(a,b)].join(",");
 for(const n of [12,24,48,96]){
  const base=Array.from({length:n},(_,i)=>[i,(i+1)%n]);let specs=[["cycle",0,[]],["dense",n,Array.from({length:n},(_,i)=>[i,(i+2)%n])]];
  for(const k of [2,4,8])if(3*k<=n)for(const m of ["cluster","spread"])specs.push([m,k,Array.from({length:k},(_,j)=>{const a=m==="cluster"?3*j:Math.floor(j*n/k);return [a,(a+2)%n]})]);
  for(const [m,k,c] of specs){const e=base.concat(c),sig=n+":"+e.map(v=>edgeKey(...v)).sort().join(";");if(!seen.has(sig)){seen.add(sig);expected.push({n,m,k,e,c})}}
 }
 assert(p.summaries.length===expected.length,"architecture count");
 let rowIndex=0;
 for(const [si,{n,m,k,e,c}] of expected.entries()){
  const s=p.summaries[si], eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  assert(s.n===n&&s.mode===m&&s.k===k&&eq(s.edgeList,e),"graph identity "+si);
  const adj=Array.from({length:n},()=>[]);e.forEach(([a,b],i)=>{adj[a].push([b,i]);adj[b].push([a,i])});
  const idx=new Map(e.map(([a,b],i)=>[edgeKey(a,b),i]));const ends=[...new Set(c.flat())];
  let hist={},fr=0,rl=0,lc=0,lm=0,hs=0,ma=0,ms=0;
  for(let f=0;f<e.length;f++){
   const row=p.rows[rowIndex++],[u,v]=e[f];
   assert(row.n===n&&row.mode===m&&row.k===k&&row.f===f&&row.u===u&&row.v===v,"row identity");
   const d=Array(n).fill(Infinity),q=[u,v];d[u]=d[v]=0;
   for(let j=0;j<q.length;j++)for(const [b] of adj[q[j]])if(d[b]===Infinity){d[b]=d[q[j]]+1;q.push(b)}
   const R=Math.max(...d),active=(i,r)=>i!==f&&e[i].every(a=>d[a]<=r);
   // Parity double cover reachability, not author's sign/tree solver.
   function reach(start,r){const vis=new Set([2*start]),queue=[2*start];for(let j=0;j<queue.length;j++){const a=queue[j]>>1,par=queue[j]&1;for(const [b,i] of adj[a])if(active(i,r)){const z=2*b+(1-par);if(!vis.has(z)){vis.add(z);queue.push(z)}}}return vis}
   const feasible=r=>{const U=reach(u,r);return U.has(2*v+1)||(U.has(2*u+1)&&reach(v,r).has(2*v+1))};
   let min=0;while(min<=R&&!feasible(min))min++;
   assert(min<=R&&min===row.r,"radius mismatch "+rowIndex);
   let unvisited=new Set(Array.from({length:n},(_,i)=>i)),rank=n;
   while(unvisited.size){const a=unvisited.values().next().value,V=reach(a,R);if(!V.has(2*a+1))rank--;for(const z of V)unvisited.delete(z>>1)}
   assert(rank===row.globalRank,"rank mismatch");
   if(rank===n){fr++;if(min>1)rl++}hist[min]=(hist[min]??0)+1;
   if(n===12)totals.bruteCalls+=min+1;
   const z=Array(n).fill(0),used=new Set();
   for(const [i,w] of row.positive){assert(!used.has(i)&&active(i,min)&&Number.isSafeInteger(w)&&w!==0,"primal support");used.add(i);for(const a of e[i])z[a]+=w;ma=Math.max(ma,Math.abs(w))}
   assert(z.every((w,a)=>w===2*Number(a===u||a===v)),"primal equation");
   hs+=Number(row.positive.some(([,w])=>w%2!==0));ms=Math.max(ms,row.positive.length);totals.positive++;
   assert(row.negativeRadius===min-1,"dual radius");
   const y=Array(n).fill(0),vseen=new Set();for(const [a,w] of row.negative){assert(a>=0&&a<n&&!vseen.has(a)&&Math.abs(w)===1,"dual entry");vseen.add(a);y[a]=w}
   assert(y[u]+y[v]!==0&&e.every(([a,b],i)=>!active(i,min-1)||y[a]+y[b]===0),"dual equation");totals.negative++;
   let lower=null;
   if(f<n){const near=ends.length?Math.min(...ends.map(a=>d[a])):R+1;const bound=Math.min(near-1,R-1);if(bound>=0){assert(!feasible(bound)&&min>=bound+1,"gap lower");lower=bound+1;lc++;lm=Math.max(lm,lower);if(m==="cycle")totals.bareGap++;else totals.sparseGap++}}
   assert(row.lower===lower,"gap field");
   if(m==="dense"){const path=((v-u+n)%n===1?[u,u+2,u+3,u+1]:[u,u-1,u+1,u+2]).map(a=>(a+n)%n),balance=Array(n).fill(0);for(let j=0;j<3;j++){const i=idx.get(edgeKey(path[j],path[j+1]));assert(i!==undefined&&active(i,1),"dense path support");balance[path[j]]+=j===1?-1:1;balance[path[j+1]]+=j===1?-1:1}assert(min===1&&balance.every((w,a)=>w===Number(a===u||a===v)),"dense path balance");totals.dense++}
  }
  const endsSorted=ends.sort((a,b)=>a-b),maxGap=ends.length?Math.max(...endsSorted.map((a,j)=>(endsSorted[(j+1)%ends.length]-a+n)%n)):n;
  assert(s.edges===e.length&&s.maxDegree===Math.max(...adj.map(a=>a.length))&&s.maxGap===maxGap&&s.globalOK===e.length&&s.fullRank===fr&&s.rankButLocal===rl&&s.rankButUnitFail===0&&eq(s.radiusHistogram,hist)&&s.maxRadius===Math.max(...Object.keys(hist).map(Number))&&s.minRadius===Math.min(...Object.keys(hist).map(Number))&&s.lowerCount===lc&&s.lowerMax===lm&&s.maxSupport===ms&&s.halfCases===hs&&s.maxAbs2===ma,"summary mismatch "+si);
  totals.graphs++;totals.fullRank+=fr;totals.rankButLocal+=rl;totals.gap+=lc;totals.halfCases+=hs;totals.maxAbs2=Math.max(totals.maxAbs2,ma);totals.maxSupport=Math.max(totals.maxSupport,ms);
 }
 totals.rows=rowIndex;delete totals.componentCalls;assert(rowIndex===p.rows.length,"extra rows");
 assert(totals.gap===p.counters.lowerChecks&&totals.dense===p.counters.denseChecks&&totals.bruteCalls===p.counters.bruteCalls,"published control counters");
 return totals;
}
console.log(JSON.stringify(compare(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
