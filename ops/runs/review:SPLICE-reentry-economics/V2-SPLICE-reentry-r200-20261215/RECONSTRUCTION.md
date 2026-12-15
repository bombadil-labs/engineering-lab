# SPLICE reentry economics — independent ledger reconstruction

V2; original admission accepted at r201 (generation 1), target bec86ff5ae0ab7ac2e66182a485e1be474c5754f. Invocation correlation 9732b993-bdbc-4c14-a073-9710ec77e20a; initial scheduled clock 2026-12-15T13:34:41Z; no physical run ID inferred. Exact claim-specific contributor basis in V2-claim-SPLICE-reentry-r200-20261215.json. Headline outcome and target RESULT metadata were visible before this reconstruction; no blind-review claim. No author instrument implementation or report derivation executed/read in this checkpoint.

## Immutable inputs

- Target instrument-baseline.json, target commit above, blob d8ec35227bead125d31b3d96c069d115d8d80d8b.
- Original results.json, d9fda82bcee94bb8f737806d5bb107395931b611, blob e333e6e57c33eadf0bdbace5542291aff4a45928.
- Frozen scope: synthesis 0c43cfe1baef8d435bff64bc1a5eace4d863b0df; canonical r200 4021efa2dd55717b02049b0444a7c4a0f4bccd2b.

## Independent computation, not trajectory reproduction

Read JSON only. Independently joined by (L,P,name,startName,seed,arm) and expanded original 108 paired rows into 216 ordered arm records. All 203 completed records are unique and form the exact prefix (raw then fast); all 203 logical counts and random-word counts independently match original data. Logical count = reads+writes+guardReads+conditionalScans+labelUpdates. All 203 BigInt bucket sums match recorded operation counts. Original ledger: 507846 weighted terms + 6617583 logical units + 1612303 random words = 8737732. The reported same=true flags are not independent evidence for final state/cache equality; those fields are not included in the target ledger.

Initially tested charge=logical+randomWords+BigInt, which fails every row. Adding rejection iterations still leaves 101 nonzero residuals (0..265). Adding cacheBuilds, probes and successfulProbes resolves every residual. Thus exact additive ledger for all 203 records:
- logical 5767481
- random words 1346995
- BigInt 22673611
- rejection iterations 1253257
- cache builds 101; probes 11724; successful probes 330
- incremental charge 31053499; total 39791231; headroom 208769 of 40000000.
Max recorded operand and result width 704 bits. Before last executed record, headroom 565483, after 208769: consistent with 500000 preflight threshold. All thirteen omitted records are the tail of L63, P=3 (five rare and eight high noise arm records). No performance ranking of new controller arms follows; this is a workload-biased prefix, not a random sample.

Reproducible core (Node, two pinned JSON inputs saved locally as original.json and instrument.json; executed equivalent JS via connector-side V8):
```js
const b=require('./original.json'), a=require('./instrument.json');
const key=t=>[t.L,t.P,t.name,t.startName,t.seed,t.arm].join('/');
const orig=b.trajectories.flatMap(t=>['raw','fast'].map(arm=>({...t,arm,c:t[arm].c})));
const logical=c=>c.reads+c.writes+c.guardReads+c.conditionalScans+c.labelUpdates;
const sum=(xs,f)=>xs.reduce((s,x)=>s+f(x),0);
const assert=require('node:assert/strict');
assert.equal(orig.length,216); assert.equal(a.results.length,203);
for(const [i,v] of a.results.entries()){
 const o=orig[i], e=v.extra;
 assert.equal(key(v),key(o)); assert.equal(v.logical,logical(o.c));
 assert.equal(v.randomWords,o.c.randomWords);
 assert.equal(sum(Object.values(e.buckets),x=>x),e.bigIntOps);
 assert.equal(v.charge,v.logical+v.randomWords+e.bigIntOps+e.rejectionIterations+e.cacheBuilds+e.probes+e.successfulProbes);
}
assert.equal(b.terms+sum(orig,o=>logical(o.c))+sum(orig,o=>o.c.randomWords),a.prior);
assert.equal(a.prior+sum(a.results,v=>v.charge),a.cost);
assert.equal(a.cap-a.cost,208769);
assert.equal(a.cap-a.cost+a.results.at(-1).charge,565483);
console.log(orig.slice(203).map(key));
```

## Contrary evidence and changed belief

A reserve based on preceding cost is not a pathwise budget guarantee for rejection sampling. For an ideal uniform random-word sampler with rejection probability r>0, k consecutive failures have probability r^k>0 for every finite k. A deterministic PRNG has finite state, but a fixed reserve still needs a proof for the specified stream, not analogy to the ideal sampler. Distinguish an observed counted cap from a provably enforced cap. The additive proxy intentionally overlaps logical actions and BigInt operations; no dimensional exchange rate or physical runtime claim. The old baseline charge includes the entire prior census and the newly instrumented prefix, so this is a cumulative resource model, not the cost of the new instrument alone.

Changed belief: the stored prefix and aggregate accounting are internally consistent, including the non-obvious extra charge fields; remaining uncertainty is whether instrumentation really preserves original counter/cache/final-state semantics and whether the stop is faithfully implemented. The ideal sampler bound is only a countercontrol, not an allegation of cap violation in these observed runs. No new law/guard cadence comparison, RSS measurement, or performance verdict. Local JS JSON audit only, 216 old and 203 new rows, no external/paid compute. Next: inspect exact instrument and original code and, within separately bounded review resources, replay representative prefix records and verify exact preflight logic and unchanged random stream/counter/cache/final comparisons. Then scoped verdict on actual partial result, not unfinished frozen experiment.
