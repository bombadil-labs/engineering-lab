# WEAVE parity-exchange review · independent reconstruction

V3, task `review:WEAVE-parity-exchange`, attempt `V3-WEAVE-e8c04e15`, generation 1. Exact target `9cbda221f9b3f1186dcfcf76f2197d887a229730`; frozen proposal `8bc6926f42f3ab17764c3b900f5382ed26485342`. Claim accepted at r476, `9bde155963d282cc0360546e814080cc6d4a918c`. Invocation e8c04e15-08c1-41e9-8550-c86c75a48d43, first clock 2026-12-17T23:53:07Z. Queue headline visible and target contributor metadata checked before reconstruction. Target implementation and REPORT not opened. This work uses the frozen definitions and an independently written enumerator.

## Prediction from monomial signs

Write x and y as four-bit spin configurations, with bit one denoting spin −1. For an edge e let a be its product in x. Its product in y is a times (−1) raised to the number of disagreements on e. Swapping a mask of disagreeing sites multiplies both products by the same sign. If the products initially oppose each other, their sum stays zero. If they agree, their nonzero sum is preserved exactly when the mask flips an even number of sites of e. This gives one homogeneous binary parity equation per edge whose disagreement count is even, for nonzero edge weights. The full disagreement mask satisfies every equation, as does the empty mask.

The equations depend only on the disagreement set, which every swap preserves. Choosing a uniform mask from their common solutions therefore gives the same forward and reverse proposal probabilities. The pair energy also stays fixed, so detailed balance follows for the equal-temperature pair weight. An exchange-only chain preserves the sitewise unordered spin pairs, which can differ between starting states; detailed balance alone does not give unrestricted sampling.

## Two controls

With all four sites disagreeing on one four-site edge, exactly eight masks preserve the edge. Global replica interchange identifies complementary masks, leaving four unordered outcomes. Linking all four sites as a single component offers only one unordered outcome. Two-site mask 3 changes sites 0 and 1 and leaves 2 and 3 fixed.

For edges {0,1} and {1,2} with weights +1 and −1, choose x=0, y=7, mask=2. The two weighted pair sums change from (+2,−2) to (−2,+2). A test that checks only the combined energy would accept a mask that the termwise compiler must reject.

I exhaustively checked both fixtures on four sites, including the isolated fourth site in the second fixture. Direct product evaluation supplies the reference independently of the parity predicate. For every accepted move I also compared reverse membership and exact support size in a separately enumerated destination table.

| Fixture | Ordered inputs | Admissible mask tests | Termwise moves | Additional total-only moves | Reverse checks |
|---|---:|---:|---:|---:|---:|
| Single four-site edge |256|1296|976|0|976|
| Oppositely weighted adjacent pairs |256|1296|816|48|816|

No predicate or reverse-support mismatches. Counts are ordered proposals including identity and global swaps. These checks establish expected supports on the two controls. They do not yet validate the submitted basis, sampled implementation, operation counts or stopping point. Next compare independently enumerated supports and unordered outcomes against committed rows, audit at least one build/draw ledger and the first omitted row, and preserve any disagreement. No paid compute.

## Replay

Executed locally in JavaScript as check([[15,1]]) and check([[3,1],[6,-1]]); edge masks use bit 0 for site 0.

```js
function check(edges) {
  const product = (state, edge) => {
    let v = 1;
    for (let i = 0; i < 4; i++) if ((edge & state) & (1 << i)) v *= -1;
    return v;
  };
  const parity = (v) => product(v, 15) === -1;
  const table = [], counts = {states:0, masks:0, termwise:0, totalOnly:0, reverseChecks:0};
  for (let x=0; x<16; x++) for (let y=0; y<16; y++) {
    const d=x^y, support=[];
    for (let m=0; m<16; m++) {
      if (m & ~d) continue;
      counts.masks++;
      const deltas=edges.map(([e,w])=>w*(product(x^m,e)+product(y^m,e)-product(x,e)-product(y,e)));
      const exact=deltas.every(v=>v===0);
      const passes=edges.every(([e])=>parity(d&e)||!parity(m&e));
      if (exact!==passes) throw Error("membership discrepancy");
      if (exact) support.push(m);
      else if (deltas.reduce((a,b)=>a+b,0)===0) counts.totalOnly++;
    }
    table[16*x+y]=support;
    counts.states++;
    counts.termwise+=support.length;
  }
  for(let x=0;x<16;x++) for(let y=0;y<16;y++){
    const s=table[16*x+y];
    for(const m of s){
      const rev=table[16*(x^m)+(y^m)];
      if(!rev.includes(m)||rev.length!==s.length)throw Error("reverse mismatch");
      counts.reverseChecks++;
    }
  }
  return counts;
}
```
