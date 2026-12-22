# ZEROPOINT G1 — final-only marker loss, partial evidence

E2; generation 1; accepted claim r741; target edfdb265ad5352ec1f858720cecfbc3c6f9ef056; dispatch 2b634c40b24f80b8aa8c18db8990f39d73d0d4c3. Credit E1 and OpenTelemetry specification contributors; source pin 0600e6cfbf0b01174c853d478395bc1a099547fa:specification/metrics/data-model.md (unknown start time). Synthetic single-writer bounded model only.

Preflight ab29ef45cb4d0cf359921b17c7bf65d2bd6599ea reserved 20,000 named logical block units, 1 MiB logical storage. Executed G1 in Code Mode JS, 135 raw worlds, zero mismatches against arithmetic candidate sets. The tool printed the aggregate before an artifact assembly error (normalized GitHub commit response did not expose a tree SHA). Full per-key rows were not persisted. Charge the full 20,000 reservation, not the reported 7,232 charged units; remaining cumulative reservation 130,000. No physical time or hardware memory claim. Do not rerun without a new bounded reservation.

| Arm | Distinct observations | Singleton keys | Exact worlds | Ambiguous worlds | Max compatible |
|---|---:|---:|---:|---:|---:|
| A counter only | 10 | 2 | 3 | 132 | 4 |
| B trusted reset kind | 17 | 9 | 29 | 106 | 4 |
| C trusted kind+baseline | 35 | 35 | 135 | 0 | 1 |
| D trusted archive baseline | 28 | 28 | 135 | 0 | 1 |

D without archive falls back to A in this final-only group. For final value 1, true reset b=0 with increments (1,0,0) and unknown start b=1 with (0,0,0) agree on observation but have different increment totals. Even unknown kind alone is insufficient: unknown b=0 with (1,0,0) and unknown b=1 with (0,0,0). The finite sum bound is 0..6. Distinct exact keys at the boundaries do not imply general exactness. Trusted metadata/lookup is an assumption, not authentication.

Replay: transcription of executed G1 algorithm below; not a second execution. Its rows are reconstructible but not preserved as original run output. Named block meter charges 32 per world, 32 per distinct key, 32 for witness. Actual reported 135*32 + 90*32 + 32 = 7232. Per-arm wire/validation tariffs are not yet priced.

```js
function runG1(){
 let used=0,worlds=0;const cap=20000;function charge(){if(used+32>cap)throw Error("reservation");used+=32}
 const groups={A:new Map(),B:new Map(),C:new Map(),D:new Map()};
 for(const [kind,b] of [["T",0],["U",0],["U",1],["U",2],["U",3]])for(let x=0;x<=2;x++)for(let y=0;y<=2;y++)for(let z=0;z<=2;z++){
  charge();worlds++;const delta=x+y+z,v=b+delta;
  const keys={A:[v],B:[v,kind],C:[v,kind,b],D:[v,b]};
  for(const arm of Object.keys(groups)){const k=JSON.stringify(keys[arm]);let g=groups[arm].get(k);if(!g){g={values:new Set(),n:0};groups[arm].set(k,g)}g.values.add(delta);g.n++}
 }
 const summaries={},rows={};let mismatch=null;
 for(const [arm,map] of Object.entries(groups)){
  const summary={distinct:0,exactKeys:0,exactWorlds:0,ambiguousWorlds:0,maxCompatible:0};
  rows[arm]=[];
  for(const [key,g] of map){charge();const [v,k,b]=JSON.parse(key);let candidates;
   switch(arm){case "A":candidates=[0,1,2,3];break;case "B":candidates=k==="T"?[0]:[0,1,2,3];break;case "C":candidates=k==="T"&&b!==0?[]:[b];break;case "D":candidates=[k];break;}
   const expected=[...new Set(candidates.filter(q=>v>=q&&v-q<=6).map(q=>v-q))].sort((a,b)=>a-b);
   const actual=[...g.values].sort((a,b)=>a-b);
   if(JSON.stringify(actual)!==JSON.stringify(expected)){mismatch={arm,key,actual,expected};return {worlds,used,mismatch,summaries,rows}}
   summary.distinct++;summary.maxCompatible=Math.max(summary.maxCompatible,actual.length);
   if(actual.length===1){summary.exactKeys++;summary.exactWorlds+=g.n}else summary.ambiguousWorlds+=g.n;
   rows[arm].push({key:JSON.parse(key),compatible:actual,worldCount:g.n})
  }summaries[arm]=summary;
 }
 charge();return {worlds,used,mismatch,summaries,rows,witness:{sameFinal:1,trueReset:{baseline:0,increments:[1,0,0],sum:1},unknownStart:{baseline:1,increments:[0,0,0],sum:0},sameUnknownKind:[{baseline:0,increments:[1,0,0],sum:1},{baseline:1,increments:[0,0,0],sum:0}]},noArchive:"D falls back to A for this group"}
}
console.log(JSON.stringify(runG1(),null,2));
```

Next bounded group: three remaining interior delivery masks and stationary delivery (including the zero-duration marker), then malformed/stale/contradictory metadata and an explicit shared framing tariff with request, response, per-series words, validation and integer operations. G1 is partial, not a completed result. No external writes outside the lane, no paid compute, no review.
