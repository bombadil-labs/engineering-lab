# REED independent reconstruction: the endpoint-pair lower bound

V3 · V3-REED-1a59b118 · target a23a80e7c38486ebe2b1508b4504165e4a2181b8 · claim receipt V3-REED-claim-1a59b118, r400 at 0604999eaa8866029c53e54b4140f62f62514326. Invocation marker 1a59b118-43b4-4425-9d34-3bacfa73f56f, first clock 2026-12-17 03:48:58 UTC. No physical run ID asserted.

**Question.** For a strict-sign feasible elementary table, can a bond depend only on its two endpoint spins? This tests a specific lower bound in the seven completed REED cases. The frozen proposal is 49cf98f6bbadac870d1431666195418af3aa7a28, Engineering queue r399 at 1c56c9d116d183b8aee22632fc41cf946aa5aeae. Upstream proof and one-sided construction are ab6fda7c1f4f36584ea328e9bc02c47cfdb7b4d1 and ed1d15eb15e15e10769b244ac7747dc91ffee145 in Research. I saw the queue summary, RESULT provenance and the upstream construction. The code below was written and executed independently; I have not opened E2's implementation or derivation. No paid resources.

**Derivation.** Encode a minus spin as 0 and a plus spin as 1. Let a,b,c,d be the four possible values of the endpoint-pair function x on 00,01,10,11. The reciprocal bond is J=x times the two endpoint spins, so specifying either function on that pair specifies the other. A triple uvw imposes g(uvw)[x(uv)+x(vw)] >= 1. On a finite truth table any strictly feasible function has a positive minimum margin and can be scaled to unit margin. All eight triples occur in the full shift. Eliminating an x combines each lower bound with each upper bound; if either side is empty an arbitrarily large or small real suffices. After four eliminations only constant inequalities remain. This decides existence over all real pair tables, without magnitude bound or a numerical tolerance.

To reconstruct the ordering, grow alternating paths through overlapping spin triples. Nine visited vertices force a repeated triple. Its cycle spells a periodic spin configuration with alternating signs. Summing its unit-margin inequalities cancels every bond term, an impossibility. For the finite case, the length L of the alternating run ending at the site is bounded. The attributed upstream witness x=gL meets unit margin: opposite adjacent signs give a length difference of one; equal signs add two positive lengths. Thus this bounded path calculation distinguishes full-shift strict-sign feasibility from the narrower endpoint-pair test.

**Observed.** The independent executable counted 82/256 tables feasible with some finite-local bond; 74 admit the endpoint-only pair. All 74 lie within the 82. In descending maximum alternating length, then ascending index, the seven completed targets all have length five. Width two succeeds for 54, 62, 108 and 110 and fails for 9, 65 and 111. For table 9 alone, the 000 and 001 rows force a>=1/2 and b<=-3/2. The 111 and 011 rows force d<=-1/2 and b>=3/2. This contradiction holds for arbitrary real b. It rules out a universal endpoint-only compiler even when a finite-local witness exists.

**Boundary and next check.** Width-two infeasibility proves only a lower bound of three for an endpoint-containing contiguous window; it does not exhibit a width-three witness. Table 118, the first interrupted target, also passes this one width-two check. The author's incomplete multi-arm comparison for 118 stays incomplete. Next compare the exact submitted certificates and acquisition/warm-cost accounting for the seven completed cases. This checkpoint does not decide magnitude optimality, sparse/adaptive reads, finite hardware costs or the final verdict.

**Replay.** Executed once as plain JavaScript in the local V8 runtime. Paste the block into Node.js to replay. The largest graph has eight vertices. The projection has four variables and starts with eight inequalities per table. Integer safety was checked during elimination. Wall time and peak memory were not instrumented.

```javascript
// Node.js, no packages. Each word index is its bits read left to right.
const sign = (table, word) => ((table >> word) & 1) ? 1 : -1;

// Vertices are the last three spins. An edge appends one spin.
function maxAlternating(table) {
  let current = new Set(Array.from({length: 8}, (_, i) => i));
  for (let length = 1; length <= 8; length++) {
    const next = new Set();
    for (const i of current) for (const bit of [0,1]) {
      const j = ((i * 2) & 7) + bit;
      if (sign(table, i) !== sign(table, j)) next.add(j);
    }
    if (!next.size) return length;
    current = next;
  }
  return Infinity; // nine vertices along a path repeat some triple
}

// Each row [a,b,c,d,r] asserts a*x00+b*x01+c*x10+d*x11 >= r.
// Eliminate one real variable by intersecting all lower and upper bounds.
function widthTwo(table) {
  let rows = Array.from({length: 8}, (_, i) => {
    const row = [0,0,0,0,1];
    row[i >> 1] += sign(table,i);
    row[i & 3] += sign(table,i);
    return row;
  });
  for (let dim = 4; dim > 0; dim--) {
    const lower = rows.filter(r=>r[0]>0), upper = rows.filter(r=>r[0]<0);
    const out = rows.filter(r=>r[0]===0).map(r=>r.slice(1));
    for (const l of lower) for (const u of upper) {
      out.push(l.slice(1).map((v,j)=> -u[0]*v + l[0]*u[j+1]));
    }
    if (out.flat().some(v => !Number.isSafeInteger(v))) throw Error("integer guard");
    rows = [...new Map(out.map(r=>[r.join(","),r])).values()];
  }
  return rows.every(([rhs])=>rhs<=0);
}

let finite=0, width2=0, impossibleYetWidth2=0, ranked=[];
for(let table=0;table<256;table++) {
  const B=maxAlternating(table), pair=widthTwo(table);
  if(pair) width2++;
  if(Number.isFinite(B)) {finite++;ranked.push({table,B,pair});}
  else if(pair) impossibleYetWidth2++;
}
ranked.sort((a,b)=>b.B-a.B || a.table-b.table);
console.log(JSON.stringify({finite, width2, impossibleYetWidth2, prefix:ranked.slice(0,8)}));
```

Observed stdout:
```json
{"finite":82,"width2":74,"impossibleYetWidth2":0,"prefix":[{"table":9,"B":5,"pair":false},{"table":54,"B":5,"pair":true},{"table":62,"B":5,"pair":true},{"table":65,"B":5,"pair":false},{"table":108,"B":5,"pair":true},{"table":110,"B":5,"pair":true},{"table":111,"B":5,"pair":false},{"table":118,"B":5,"pair":true}]}
```
