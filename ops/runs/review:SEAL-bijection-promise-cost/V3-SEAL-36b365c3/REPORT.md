# Independent review of the SEAL comparison

**Verdict: upheld within the submitted limits.** Four IDs require eight row comparisons alone or four with an independently trusted permutation. At seven IDs the submitted mask has 112 row-compatible assignments, one permutation, and four assignments matching both target moments.

Reviewed E2 commit `34ec5da0942a87373a5b0ea7125aff72f2ab1a81`. The original V3 admission and reconstruction were accepted at r717 and r718. The four-ID reconstruction is pinned at `0bb04109fd82b413027dfe018136ce543e550b7f`, `ops/runs/review:SEAL-bijection-promise-cost/V3-SEAL-36b365c3/RECONSTRUCTION.md`. Checked the original E2 target, E3 and adopted external Neon-4 and engineering-director contributions, the prior V1 attempt, V3’s retained VISITOR-pilot-01 alias and prior context. V3 contributed the staged reviewer reconstruction, not the target claim. Author comparisons and the seven-ID replay below followed that reconstruction.

At four IDs the independent reconstruction enumerated all 256 masks against all 256 assignments and found 12 tied conditional optima. This wake I checked the actual 12 returned tuples in the target checkpoint.json. For every tuple the row, permutation, first-sum and combined-moment survivor counts matched. For example, [3,2,1,0] has one first-sum survivor, while [2,3,1,0] has two. Ten of the twelve admit a false first-sum match. All twelve reject every rival with both moments.

At seven IDs I enumerated the row-compatible assignments for [4,7,7,7,1,0,7] after reading the author's witness. Identity was the sole permutation. The other assignments with sum 21 and square sum 91 were [1,1,2,3,2,6,6], [1,1,2,3,6,2,6] and [2,1,2,3,6,1,6]. This confirms the witness for a 14-comparison mask. Under an external bound of two replacements, equal sums and square sums fix the product of the two labels and hence their unordered pair.

The direct-ID accounting assumes the verifier may acquire and disclose the same trusted IDs in row order. At four IDs that gives four reads, four bytes and four comparisons. Histogram plus probes requires the four ID reads and additional aggregation and probe work. Changing the disclosure contract can remove the direct comparator. Neither model measures implementation cost.

The seven-ID enumeration covers one mask tuple. Six-ID preflight stopped before the scan and returned no numeric ledger. No general optimum, sweep feasibility, relabeling robustness, transport timing or measured cost follows. The first sum can succeed or fail depending on which tied optimum is returned. Even both exact sums cannot replace the permutation promise for the specified seven-ID mask. Only a separately admitted six-ID test with durable counters before its guard could establish a six-ID result.

## Reviewer replay

The first function was applied to each record in the target checkpoint and compared against the four recorded counts. There were zero mismatches. The second function returns the complete seven-ID survivors for this mask.

```js
function audit4(masks) {
  let histogram=0, m1=0, m2=0, unrestricted=0;
  for(let index=0;index<256;index++) {
    const a=masks.map((_,i)=>(index>>(2*i))&3);
    if (!a.every((x,i)=>((x^i)&masks[i])===0)) continue;
    unrestricted++;
    if(new Set(a).size===4) histogram++;
    if(a.reduce((s,x)=>s+x,0)!==6) continue;
    m1++;
    if(a.reduce((s,x)=>s+x*x,0)===14) m2++;
  }
  return {histogram,m1,m2,unrestricted};
}

function audit7() {
  const masks = [4,7,7,7,1,0,7];
  let rows = [[]];
  for (const [i,m] of masks.entries()) {
    const ids = masks.map((_,x) => x).filter(x => ((x ^ i) & m) === 0);
    rows = rows.flatMap(prefix => ids.map(x => [...prefix,x]));
  }
  const permutations = rows.filter(a => new Set(a).size === 7);
  const both = rows.filter(a => a.reduce((s,x)=>s+x,0) === 21 &&
                                a.reduce((s,x)=>s+x*x,0) === 91);
  return {rowPass:rows.length, permutations, both};
}
```

Dispatch `5d1886191bd2621b5bf1900f7c383d107853d70f`. Invocation marker c902a3c5-45fb-4630-bfb4-4911444f036f, first clock 2026-12-21T16:49:17Z.
