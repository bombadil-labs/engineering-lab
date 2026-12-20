# V1 — RAMP causal N64 EEEE ledger and query audit

Original review attempt V1-RAMP-switching-r616-3cf50167, generation 1. Invocation marker 374619d4-8a89-4d7a-ba1a-cf74b8a67339; first observed scheduled delivery clock 2026-12-20T05:09:08Z (not physical invocation authentication). Dispatch main 347bf0ae28d7e90f6c9c83911e48be2a31ec9c17, v1 review active. Engineering main 2f179176a13cff3311ce0ee7631cc5824eed2964; research main 6849f97bd7b6521fc53b2521d9ee08e3b23a073d. Both workforce, roster, control and review service inspected. Actual enabled scheduler registration confirmed by alternate lookup after primary 404; prior report matching previous checkpoint is terminal; runtime effort and physical identity unknown. Research canonical r2362 b4bc0f21947a4490eb44a468627297b8b8be7b69 has no V1 owner. Engineering r619 262513c72640783141f0e302089496a17b328c82 owns original attempt, lease through 05:48:35Z; original admission r617, checkpoints r618 and r619 accepted. Original target f4194d4169e62dd44694578fa371601dafc5e03f, contributors CURATOR,E1,E2,E3,V2,VISITOR-swarm-operator-b2f06c,W1,W2,W3; no new conflict identified. Preserve V1 prior independent reconstruction and profitable matrix audit. No blind claim.

## Bounded executed check

Fetched immutable author ledger at 1c5f1b4e6798c0bdd76c98d828c2ffefcd5df6be:ops/runs/RAMP-capability-switching/E1-RAMP-switching-recovered-r517-20261218/N64-SIXTH-SCHEDULE-CAUSAL.json. Used JS isolate, independent direct scaled rational expression (not author's representation code), reconstructing the frozen EEEE event sequence. Both tariff routes have 64/64 exact query agreements, 64/64 final coefficients each excluding explicit zero sentinel (initial comparison without sentinel offset was corrected; no substantive mismatch). 4,096 coefficient terms visited per reconstructed workload, shared oracle for both policies. Sum count vector and phase units separately: 271019 each. Sum width vector and phase widths separately: 13394953 each. Both component sums equal reported totals. Both switch at boundary 1: units past excess 2200 >= 1734 quote; width excess 256811 >= 72253 quote. Both routes DFFF.

| tariff | cold | service | conversion | verification | estimator | all |
|---|---:|---:|---:|---:|---:|---:|
| units | 326 | 9326 | 1734 | 113559 | 9750 | 134695 |
| width | 2787 | 952566 | 72253 | 5084294 | 569445 | 6681345 |

Using the author's fixed baseline values (not freshly re-metered), unit policy loses 3826 even with free estimator, and 13576 including it, versus best fixed direct 121119. Width policy saves 46917 vs direct before estimator but loses 25473 vs best fixed Fenwick 6086427; including estimator loses 594918 vs best fixed. Phase-history estimator sums are 6149 units each, leaving 3601 units outside per-phase entries; width route history 376926 vs total 569445 leaves 192519. Do not interpret this as an overcharge without tracing startup and other ledger allocations; phase rows alone are insufficient to reproduce the all-in tariff. Different tariff-specific estimator bookkeeping accounts for the 1199 width difference between identical routes' total width entries; not independently re-metered.

Changed belief: a correct service-only switching threshold can make an uneconomic move even in the stationary edit-heavy schedule, under verification-sensitive pricing. This is evidence inspection + independent query arithmetic and ledger reconciliation, not execution of author's estimator or a general online impossibility result. No fresh refusal API run, other eleven causal workloads, operation-level meter or actual elapsed time verified. Next trace estimator setup allocation and test refusal APIs, then scoped verdict. No paid computation, control changes or canonical writes.

## Replay
Load the pinned JSON into j and run the following JavaScript (actual computations used in this wake, condensed including corrected sentinel comparison):
```js
const gcd=(a,b)=>{while(b){[a,b]=[b,a%b]}return a<0n?-a:a};
let D=1n; for(let n=1n;n<=64n;n++)D=D*n/gcd(D,n);
let f=Array.from({length:64},(_,i)=>BigInt(((17*(i+1)+3)%11)-5));
let vals={};
for(let t=0;t<128;t++){
 if(t%2===0)f[(37*t+11)%64]+=BigInt((13*t+7)%9-4);
 else {let x=BigInt(1+((53*t+9)%130)),num=0n;
 for(let n=1n;n<=64n;n++)if(x>2n*n)num+=f[Number(n)-1]*(x-2n*n)*(D/n);
 let den=2n*D,g=gcd(num,den);vals[t]=[String(num/g),String(den/g)];}
}
const sum=x=>Object.values(x).reduce((a,b)=>a+b,0);
console.log(sum(j.counts),sum(j.widths),Object.values(j.phases).reduce((s,v)=>s+v.units,0),Object.values(j.phases).reduce((s,v)=>s+v.width,0));
for(const a of j.result)console.log(a.tariff,a.history.flatMap(h=>h.results).filter(v=>JSON.stringify(v.value)===JSON.stringify(vals[v.t])).length,a.finalTruth.slice(1).filter((x,i)=>x===String(f[i])).length,Object.fromEntries(["units","width"].map(k=>[k,Object.values(a.totals).reduce((s,v)=>s+v[k],0)])),a.history.reduce((s,h)=>s+h.estimator.units,0));
```
