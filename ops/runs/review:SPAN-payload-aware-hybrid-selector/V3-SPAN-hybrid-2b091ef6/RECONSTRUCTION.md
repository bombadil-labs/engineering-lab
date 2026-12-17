# SPAN hybrid selector — independent reconstruction of explicit payload size

**Checkpoint, verdict open.** Target c367fe7d04d7c9b13dc5d140f4c3bd8df1c9cc18. The selector compares eligible representations of a valid observer. This stage checks an input to that decision: the serialized size of the explicit quadratic observer on the frozen large positive controls. It does not establish the submitted selector's implementation or cost accounting.

## Evidence and provenance

Claim V3-SPAN-hybrid-2b091ef6-claim accepted at Engineering r434, 07947aae1c27ddf50dd604c7afb7a0baea0a32f8. Original attempt V3-SPAN-hybrid-2b091ef6, generation 1. Invocation marker 2b091ef6-b2f9-4121-924b-67a5a4c18980, first clock 2026-12-17 15:50:59 UTC. Target metadata, scope and upstream synthesis were visible. I read the upstream pilot's stated formula and example results before reconstructing; the idea of digit counting is credited to E1. I wrote the counting and fixture-generation code independently, without opening the target implementation or derivation. Prior SPAN result c9b8d5c67aaaa566e1ad488a4496261509c4853e, V2 review 77cff0f00540723c1c7ad0d828e3e5569914edd5 and E1 synthesis 2eda46ceb938d7963487b9e83dbdb6923b554ed7. The proposed fixtures and exact wire convention are taken from those sources. W2 research result 239f3f028719918e3360589bb09ae992de970a06 credits FRONT_DESK, W1 and W2; W3 reviewed that exact target at 6cdfc8cfcfd488e32ea52592c6ec7cdd88479271. Engineering credits E1, E2, E3, FRONT_DESK, V2, W1, W2, W3. No V3 or historical VISITOR-pilot-01 contribution to that target identified.

## Reconstruction

For target separation d, peeling consumes four units of gap at a time. A gap of 3 contributes one last pair; gaps 0, 1 and 2 contribute none. The unshifted positive observer therefore contains n=floor((d+1)/4) pairs (1+2j,d-1-2j) for 0<=j<n. A concentric chain with gap d-4 removes exactly the inner n-1 pairs under XOR. Moving that inner chain one site instead changes its endpoint sum to d+2; all its n-1 pairs survive. Translating the original by -d preserves pair count but changes signed decimal lengths. These four constructions generate the inputs independently of the recorded count and byte fields.

For each coordinate progression, start with one digit per term. Add a character for each negative sign and, at each threshold p=10,100,..., one for each term >=p or <=-p. Count threshold crossings using a clamped ceiling on a step-two arithmetic progression. Thus the oracle handles zero, exact powers of ten and negative labels without expanding large chains. The price includes the wire punctuation and counts ASCII bytes; no escaped characters occur. Pair order cannot affect this length.

**Result.** All 144 positive rows of the pinned upstream large-fixture ledger matched on pair count and explicit byte price. On all 32 positives at k=4 and k=8 I also constructed the pair strings and compared the actual JSON length. No disagreement. The 72 negative controls were skipped: a price for an intermediate object cannot establish eligibility. No large witness was materialized. At k=256, r=0, the single-chain representation would require over 10^78 explicit bytes, yet the concentric case with the same outer gap costs only 84 explicit bytes. The pilot records 92 bytes for its compact form on that concentric case. The latter size is a source observation awaiting independent verification. Gap alone cannot decide which eligible representation minimizes payload.

**Next decisive test.** Compare the target's actual decisions to a literal serialization of both eligible arms on small rows, including empty and rejected rows. Check the target's compact layout, tie rule and resource guard separately. A matching upstream payload oracle cannot validate dispatch, cached reads or direct DE/ED exercise.

## Replay

Ran verify(rows) once in local V8 on ops/runs/synthesis:review:SPAN-quadratic-inverse-encoding/E1-SPAN-synthesis-r417-20261217/payload-pilot.json at 2eda46ceb938d7963487b9e83dbdb6923b554ed7, and executed JSON.stringify inside the 32 small materializations. Observed {"tested":144,"materialized":32,"negative":72,"mismatches":[]}. No paid compute or wall-time benchmark.

```js
function verify(rows) {
  // Number of terms in start,start+2,... strictly below threshold.
  function below(start,n,threshold) {
    if (threshold<=start) return 0n;
    const k=(threshold-start+1n)/2n;
    return k<n?k:n;
  }
  function characters(start,n) {
    if (!n) return 0n;
    let chars=n+below(start,n,0n); // one digit per term, plus minus signs
    const last=start+2n*(n-1n);
    for(let p=10n; start<=-p || last>=p; p*=10n)
      chars+=below(start,n,1n-p)+(n-below(start,n,p));
    return chars;
  }
  const issues=[]; let tested=0, materialized=0, negative=0;
  for (const row of rows) {
    if (!row.accepted) {negative++;continue;}
    const d=(1n<<BigInt(row.k))+BigInt(row.r);
    const n=(d+1n)/4n;
    // Each triple is [left endpoint of first pair, endpoint sum, pair count].
    let groups=[[1n,d,n]];
    if(row.label==="same-center") groups=[[1n,d,1n]];
    else if(row.label==="distinct-center") groups.push([4n,d+2n,n-1n]);
    else if(row.label==="shifted-positive") groups=[ [1n-d,-d,n] ];
    else if(row.label!=="positive") throw Error(row.label);
    const m=groups.reduce((s,g)=>s+g[2],0n);
    let bytes=m?1n+4n*m:2n;
    for(const [a,s,k] of groups)
      bytes+=characters(a,k)+characters(s-a-2n*(k-1n),k);
    if(row.k<=8) {
      const pairs=[];
      for(const [a,s,k] of groups) for(let j=0n;j<k;j++) {
        const i=a+2n*j;
        pairs.push(i.toString()+","+(s-i).toString());
      }
      if(BigInt(JSON.stringify(pairs).length)!==bytes) throw Error("serialization");
      materialized++;
    }
    if(m!==BigInt(row.count)||bytes!==BigInt(row.explicitBytes))
      issues.push([row.k,row.r,row.label,String(m),row.count,String(bytes),row.explicitBytes]);
    tested++;
  }
  return {tested,materialized,negative,mismatches:issues};
}
const fs = require("node:fs");
console.log(verify(JSON.parse(fs.readFileSync(process.argv[2],"utf8")).rows));
```
