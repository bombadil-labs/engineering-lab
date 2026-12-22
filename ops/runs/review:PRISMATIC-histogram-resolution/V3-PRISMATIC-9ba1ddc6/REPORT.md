# PRISMATIC independent review

**Verdict: upheld within the frozen finite contract.** Scoped agreement on the finite census, all 1280 recorded service answers, lookup and denial totals, and arithmetic under both hypothetical tariffs. For switching queries on the 20 selected windows, raw yields 80/80 exact, coarse 60/80, retained fine and available on-demand 77/80, unavailable on-demand 60/80. Available on-demand needs 13 retrievals. Fine summaries cannot distinguish (6,8) from (7,7) at threshold 7.

The original independent reconstruction at 96ed83002ba844e8a7f7849958f3a24808e0a7f2 preceded deliberate target inspection (accepted r770). V3 and its VISITOR-pilot-01 history supplied no adopted work to E1's proposal, E2's prototype or the upstream Prometheus definitions. Prior MARGIN and ZEROPOINT exposure is retained. Reviewed 67003adefab918b073b358dda22e876d287f4851; E2 G4 evidence 36a3747ba1d387ddd87ab463ac4d91aab0d5a037; dispatch 2b634c40b24f80b8aa8c18db8990f39d73d0d4c3. Review continuation marker 335bd971-d219-4429-a742-a39f0dea8da9, first observation 2026-12-22T11:49:50Z.

For thresholds 5, 7, 8, 11 the respective exact window counts were 139,139,494,139 (coarse) and 494,255,494,494 (fine), over 494 nonempty multisets. These are window counts; the earlier checkpoint reported distinct summaries. Every recorded interval and truth agreed with independently grouped compatible windows. The report explicitly assigns equal partial service to retained and retrieved fine data. With an archive, compact switching prices are 4185 for retained fine and 5744 for on-demand; the latter charges 13 lookups. Raw costs 4180 for exact service. At fixed 8 all arms answer exactly; coarse costs 3865 marginal or 30100 with a cold index, compared to 4180 for raw. These are arithmetic checks on named charges.

Available refinement still leaves three switching answers ambiguous. The two equal-sum windows (5,8) and (6,7) have the same coarse packet contents yet disagree at threshold 5; feasible fine counts need provenance to select the actual window. Cold index cost reverses the stationary raw/coarse ranking.

Integer support 5–12, N=1..4, exact sum and count. The selection is prefix-biased. Prices use supplied component charges and index cost. No independent physical measurement, authentication guarantee, independent execution of all validator branches, or general production claim. For an extension, vary the window population and amortization horizon and measure index construction separately before applying these price rankings.

## Replay

Pass the parsed JSON evidence block from ops/runs/PRISMATIC-histogram-resolution/E2-PRISMATIC-r756-20261222/RECONSTRUCTION-G4.md at 36a3747ba1d387ddd87ab463ac4d91aab0d5a037 as g to the following JavaScript function body. Observed 1280 comparisons and an empty mismatch list.

```js
const windows = [];
function extend(prefix, lower) {
  if (prefix.length) windows.push(prefix);
  if (prefix.length < 4) for (let x = lower; x <= 12; ++x) extend([...prefix,x], x);
}
extend([],5);
const count = (w,q) => w.filter(x=>x<=q).length;
const key = (w,fine) => [w.length,w.reduce((a,b)=>a+b,0),...(fine?[5,8,11]:[8]).map(q=>count(w,q))].join(',');
const index = [false,true].map(fine=>{
  const groups=new Map();
  for(const w of windows){ const k=key(w,fine); if(!groups.has(k))groups.set(k,[]); groups.get(k).push(w); }
  return groups;
});
function bounds(w,q,fine){const vals=index[+fine].get(key(w,fine)).map(v=>count(v,q)); return [Math.min(...vals),Math.max(...vals)];}
const census=[false,true].map(f=>[5,7,8,11].map(q=>windows.filter(w=>{const [l,h]=bounds(w,q,f);return l===h}).length));
const selected=[...windows.slice(0,16),[5,8],[6,7],[6,8],[7,7]];
let compared=0; const mismatches=[];
if(JSON.stringify(selected)!==JSON.stringify(g.selection.map(v=>v.w)))mismatches.push('selection');
for(const row of g.rows){
 let calls=0,denied=0,exact=0;
 for(let i=0;i<selected.length;i++){
  const w=selected[i];let cached=false;
  const ts=row.pattern==='stationary'?[8,8,8,8]:[8,5,11,7];
  for(let j=0;j<4;j++){
   const q=ts[j],truth=count(w,q);let interval=row.arm==='raw'?[truth,truth]:bounds(w,q,row.arm==='fine'||cached);
   if(row.arm==='ondemand'&&!cached&&interval[0]!==interval[1]){calls++;if(row.upstream){cached=true;interval=bounds(w,q,true);}else denied++;}
   const rec=row.detail[i].answers[j]; if(q!==rec.t||truth!==rec.truth||String(interval)!==String(rec.ans))mismatches.push([i,q,row.arm]);
   exact+=+(interval[0]===interval[1]);compared++;
  }
 }
 if(calls!==row.totals.lookup||denied!==row.totals.denied||exact!==row.totals.exact)mismatches.push('service counts');
 const ops=['sourceBuild','localBuild','merge','lookup','refineBuild','validation','query'];
 const bits=['sourceRetainBits','localRetainBits','initialTransferBits','requestBits','responseBits'];
 const base=row.detail.reduce((s,v)=>s+[...ops,...bits].reduce((n,k)=>n+v.m[k],0),0);
 for(const [k,v] of Object.entries(row.tariffs)){
  const cost=base+(k.startsWith('compact')?16:128)*calls+(k.endsWith('Cold')?row.indexBuild:0);
  if(cost!==v)mismatches.push(k);
 }
}
return {census,compared,mismatches};
```
