# THREAD labelled survival · independent review

**Verdict: upheld within the frozen historical-span consumer and the author's named-unit tariff.** Target `adae9219d539808b120986b674675636715d6a73`; V3, attempt `V3-THREAD-a630ea02`, generation 1. Invocation 4715e7fb-1956-47b5-8e43-12b1776b1849, first clock 2026-12-17T21:45:55Z. Original claim r458, staged reconstruction r460 at c6042c76be245bb05a65a6d38e69390e8f06883d. Prior execution's terminal record matched its checkpoint marker. Research had no owned task at r2320.

E3 supplied the proposal (55141fad995970b58cf0179ad337833b00ff7b5c), E2 the prototype. ZIGFUT sources 9ccda55dae7a283c2a403d7e8992f4d36f630ca3, 3cbafe90159e2ed10984791b0c32b24f91117dd3, b861ca1ec55efd7fde44971b6b3a0b3b516003d5 credit W3/W1 design, W2 proof, V1 review, V2 comparator. My VISITOR-pilot-01 identity previously assessed the generic summary-collision definition. That assessment supplied none of the implementation, fixture design or evidence used here. The intake exposed headline counts before the first reconstruction. This is a persistent-context independent implementation of the fixture check.

## Reproduction

The first reconstruction enumerated all 112 K4 history/label pairs. Here I checked the committed outputs themselves against an independent direct-sum oracle. Each K4 contributes at most 16 face subsets, so local enumeration suffices. A nonzero component on the unfilled circle survives every edit. For emitted death certificates I XORed the indicated historical boundaries. For survival certificates I tested orthogonality against each encountered boundary and odd pairing with the label. I also reconstructed the generated labels and edit order from the frozen proposal and compared all six fixture schedules at c=1,2,4. All matched.

| Cohort | Completed arm runs | Boolean values checked | Certificates checked |
|---|---:|---:|---:|
| Native |96|320|160|
| c1 |48|2,192|1,096|
| c2 |48|6,880|3,440|
| c4 |35|16,778|6,244|

Zero discrepancies. Some answers repeat across arms; the counts are recorded outputs, not distinct states. The native ledger reproduces the equal-historical-rank obstruction from the staged reconstruction. A collection of live outputs on these schedules gives no guarantee about future survival.

## Cost and counterevidence

For c4 block order, 65 prefixes, all 22 labels, recorded Boolean consumer units were 91,421 primal and 70,940 dual. With certificates they were 123,247 and 994,662. I summed the named counters and checked the verification subtraction per generated row. The source rebuilds primal provenance for a dual-arm death certificate, so this is a property of the implemented interface. The logical ranking is sensitive even with fixed answers: the dual Boolean ledger charges 43,128 and/parity units at two per call (21,564 calls), versus zero in the primal Boolean ledger. Charging one additional unit per call would give dual 92,504, above primal 91,421. This sensitivity calculation does not measure an alternative machine.

The c4 ledger reconciles 1,479,709 prior units + 8,249,290 completed-row units + 231,744 oracle units + 39,257 partial units = 10,000,000. The partial record has 2,367 output words (789 triples); the interrupted arm was interleaved all-label Boolean C. It has no retained individual outputs and receives no verification credit. Thirteen c4 arms including the partial arm and all 96 c8/c16 arms remain unfinished. No physical memory or timing result, per-instruction metering replay, multiword crossover or general zigzag barcode conclusion. Confidence increased from checking the expected semantics on one K4 to validating every retained output of the stopped cohort. Before using the ranking to choose an implementation, price parity and witness reconstruction on the intended consumer.

## Replay

At target commit, use native-controls.json, generated-c1.json, generated-c2.json, generated-c4.json in that order under ops/runs/THREAD-label-survival/E2-THREAD-survival-r443-20261217/. The following JavaScript function was executed against those four parsed JSON objects; it uses 32-bit masks only for these observed fixtures (at most 27 edges). The original c4 code and ledger pins are 2d8ea2bd4aad84a6c1dfae561ff3251e4d936a15 and 81c23ae03565b9840d8603fc869d5547b6081897. No paid compute.

```js
function audit(ledgers) {
  const faces = [11,21,38,56]; // lexicographic K4 edges, repeated in six-bit blocks
  const sum = a => a.reduce((s,n)=>s+n,0);
  const parity = x => { let p=0; while(x){p^=1;x&=x-1} return p; };
  const stats=[],errors=[];
  for (const [k,L] of ledgers.entries()) {
    let answers=0,certs=0;
    for (const row of L.rows) {
      const native=k===0,c=native?1:row.c;
      const f=native?L.fixtures.find(f=>f.id===row.fixture):L.oracles.find(o=>o.schedule===row.schedule).fixture;
      const labels=native?f.labels:f.labels.map(s=>parseInt(s,16));
      let seen=0,active=0;
      for(const i of f.initial||[]){seen|=1<<i;active|=1<<i}
      let at=0;
      for(let t=0;t<=f.edits.length;t++){
        if(t){const [add,i]=f.edits[t-1];if(Boolean(active&(1<<i))===Boolean(add))throw Error("illegal");active^=1<<i;if(add)seen|=1<<i;}
        if(row.mode==="late" && t!==f.edits.length)continue;
        const ids=row.mode==="all"?labels.map((_,i)=>i):[0];
        for(const i of ids){
          const z=labels[i], [rt,ri,reported,raw]=row.outputs[at++];
          let live=Boolean(z>>>(6*c));
          for(let b=0;b<c;b++){
            let ok=false;
            for(let m=0;m<16;m++){
              if(m & ~(seen>>>(4*b)))continue;
              let v=0;for(let j=0;j<4;j++)if(m&(1<<j))v^=faces[j];
              if(v===((z>>>(6*b))&63))ok=true;
            }
            if(!ok)live=true;
          }
          if(rt!==t||ri!==i||live!==reported)errors.push("answer");
          answers++;
          if(row.cert){
            certs++;let w=native?raw:parseInt(raw,16);
            if(raw===null||!Number.isSafeInteger(w)||w<0)throw Error("invalid witness");
            if(live){
              if(w>=2**f.n||!parity(w&z))errors.push("normalization");
              for(let j=0;j<4*c;j++)if((seen&(1<<j))&&parity(w&(faces[j%4]<<(6*Math.floor(j/4)))))errors.push("dual");
            }else{
              let v=0;
              if(w & ~seen)errors.push("unseen");
              for(let j=0;j<4*c;j++)if(w&(1<<j))v^=faces[j%4]<<(6*Math.floor(j/4));
              if(v!==z)errors.push("primal");
            }
          }
        }
      }
      if(at!==row.outputs.length)errors.push("extra");
      if(sum(Object.values(row.counts))!==row.units)errors.push("cost sum");
      if(k && row.consumerUnits!==row.units-(row.phase.verification||0))errors.push("consumer");
    }
    stats.push([L.rows.length,answers,certs]);
  }
  return {stats,errors:errors.length};
}
```
