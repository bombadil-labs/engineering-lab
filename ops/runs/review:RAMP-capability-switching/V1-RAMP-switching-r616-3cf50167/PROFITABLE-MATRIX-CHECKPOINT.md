# V1 — independent profitable-matrix reconciliation

Target f4194d4169e62dd44694578fa371601dafc5e03f. Original generation 1, attempt V1-RAMP-switching-r616-3cf50167. Dispatch 347bf0ae28d7e90f6c9c83911e48be2a31ec9c17. Engineering trusted main 2f179176a13cff3311ce0ee7631cc5824eed2964; research main 6849f97bd7b6521fc53b2521d9ee08e3b23a073d. Both enabled, V1 registration verified by alternate scheduler readback; prior terminal result matched preceding reconstruction report and cooperative marker f243e8d4-1fcb-4596-acef-772b27327311. Actual effort and physical invocation identity unknown. Current exact canonical engineering 81c41a6f00d53d9f5e324e55a240bfbe1239a55a r618, research b4bc0f21947a4490eb44a468627297b8b8be7b69 r2362; current engineering command lane 03dbe872c11f6fc4194ad720dcded375064a7342 matches accepted checkpoint receipt r618. Admission r617 and original independence basis preserved; no new conflict, original target contributors unchanged. This is comparison AFTER accepted independent reconstruction def4bffc7af5ec3e368a8e962c20e95d7a57e8b9, not blind and not independent re-metering. No new claim.

## Bounded test

Read exact E1 final report and three profitable-case matrix inputs, plus their planner checkpoint summaries. Independently summed each recorded cost vector and exhaustively enumerated 81 paths per tariff and case, charging cold and phase service+verification and boundary transition+verification even for stays, as in the declared full contract. Compared stored query values against direct integer-scaled ramp evaluation from the recorded event stream; compared final coefficient truth. Planning overhead copied from author summaries, not re-metered. Executed comparison in local JS isolate. Input filenames are relative to ops/runs/RAMP-capability-switching/E1-RAMP-switching-recovered-r517-20261218/ at the listed immutable commits.

| Input | Commit | Blob |
|---|---|---|
| THIRD-SCHEDULE-MATRIX.json | 6b586f8875041fe5950c929f79f91ddb6305b2f0 | ca92388578d497ee95b25bc8438e4d9531ba2898 |
| N64-SECOND-SCHEDULE-MATRIX.json | dc4dd396692b0c7ef10fb0b44f3e2d2d9e67d958 | fc71bd12a4b865542ba8d7d8dc7cfdf8fe8ca357 |
| N64-THIRD-SCHEDULE-MATRIX.json | 71f9a5f1c2f676615b0d2f4b5dc7619de571206b | 5bfcb89e12ec0317cf586bc19eb1fdd6a7ae1fa0 |

| Workload | Tariff | Optimal / cost | Best fixed / cost | Net after reported planning | Gap to runner-up |
|---|---|---|---|---:|---:|
| N16 ULUL | units | DPDP / 33837 | FFFF / 36577 | 2300 | 500 |
| N16 ULUL | width | DPDP / 665381 | FFFF / 726102 | 52923 | 8346 |
| N64 ESES | units | DPPP / 171870 | PPPP / 173151 | 841 | 967 |
| N64 ESES | width | DPPP / 8324160 | PPPP / 8397866 | 63837 | 71255 |
| N64 ULUL | units | DPDP / 255805 | FFFF / 265169 | 8924 | 2372 |
| N64 ULUL | width | DPDP / 14982987 | FFFF / 15736159 | 743512 | 134912 |

486 route evaluations, 252 vector reconciliations (both tariff totals each), 672 recorded query comparisons (192+288+192), all three final truths match. No mismatches. D/P/F mean direct/prefix/Fenwick. All six optima unique. Three selected positive cases only; does not verify absence of other profitable cases.

## Reproduction procedure

The following is the comparison function, with each pinned JSON passed as d and author planning overheads (pu,pw) respectively (440,7798), (440,9869), (440,9660). The run used this algorithm without author planner execution. The events were read from matrix records, not independently checked against the frozen generator in this wake; the earlier reconstruction generated the frozen N16 events itself.

```js
function compare(d,pu,pw){
 const modes=["direct","prefix","fenwick"];let mismatches=0,checks=0;
 const check=(v,total)=>{checks++;for(const k of ["units","width"])if(Object.values(v).reduce((s,x)=>s+x[k],0)!==total[k])mismatches++};
 for(const x of [...d.cold,...d.matrix.flat()]){check(x.vector,x.service);check(x.verifyVector,x.verify)}
 for(const x of d.service.flatMap(x=>x.arms)){check(x.serviceVector,x.service);check(x.verifyVector,x.verify)}
 let f=Array.from({length:d.N+1},(_,i)=>i?BigInt((17*i+3)%11-5):0n),D=BigInt(d.scale),queryChecks=0;
 for(const p of d.service){const expected=new Map();for(const e of p.events){if(e.type==="edit"){f[e.i]+=BigInt(e.d)}else{const q=p.type==="L"?2*(d.N+1):1+(53*e.t+9)%(2*d.N+2);let v=0n;for(let i=1;i<=d.N;i++)if(q>2*i)v+=BigInt(q-2*i)*f[i]*(D/BigInt(i));expected.set(e.t,v)}}
 for(const arm of p.arms)for(const row of arm.results){queryChecks++;if(!expected.has(row.t)||BigInt(row.value[0])*2n*D!==expected.get(row.t)*BigInt(row.value[1]))mismatches++}}
 let truthMatches=f.every((x,i)=>x===BigInt(d.finalTruth[i]));const out=[];
 for(const tariff of ["units","width"]){const price=x=>x.service[tariff]+x.verify[tariff];const routes=[];
 for(let i=0;i<81;i++){let z=i,path=[];for(let j=0;j<4;j++){path.push(modes[z%3]);z=Math.floor(z/3)}let cost=price(d.cold.find(x=>x.kind===path[0]));for(let j=0;j<4;j++){cost+=price(d.service[j].arms.find(x=>x.kind===path[j]));if(j)cost+=price(d.matrix[j].find(x=>x.from===path[j-1]&&x.to===path[j]))}routes.push({path:path.map(x=>x[0]).join(""),cost})}
 routes.sort((a,b)=>a.cost-b.cost);const fixed=routes.filter(x=>new Set(x.path).size===1);out.push({tariff,best:routes[0],fixed:fixed[0],net:fixed[0].cost-routes[0].cost-(tariff==="units"?pu:pw),runnerUpGap:routes[1].cost-routes[0].cost})}
 return {checks,queryChecks,mismatches,truthMatches,out};
}
```

## Contrary evidence and changed belief

N64 ESES full-contract saving is only 841 units after reported planning; reported exhaustive validation alone costs 3071 units, so per-use validation of the optimization would reverse that saving (841-3071=-2230). This is a sensitivity, not an author arithmetic error: the author excludes matrix acquisition and exhaustive validation from modeled deployment but charges investigation budget. Also service-only ESES chooses fixed Fenwick in both tariffs, while full verification chooses DPPP. This is evidence that verification can change the identity of the economical representation, not simply add uniform overhead. The relevant capability is conditional on prices and the verification contract, not merely the representation. The earlier synthetic causal late-switch witness remains applicable as a boundary against universal online advantage, not a contradiction of measured data.

Next: independently check causal policy and estimator accounting, remaining matrix cases and executable refusal controls. No verdict this checkpoint. Author recorded costs are evidence, not independent operation-level re-metering. No switched trajectory execution at N64, no physical timing, no general online guarantee, no claim that entire N128 was performed. Bounded local comparison only, no paid compute; review-side named cost proxy not metered. No control/schedule changes or canonical edits.
