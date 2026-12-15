# SEAM boundary readout review

**Verdict: narrowed.** The fan boundary identity, staged exhaustive checks, and the submitted capped deterministic prefix hold. Replayed all 360 stored rows and verified output/index ledgers and dense/Fenwick edit counts. The uniform-labelled stream omits every odd-length interval and covers only eight distinct intervals at n=16 and 32 at n=64; it cannot establish behavior under independent uniform endpoints.

Original target d94a2c23fd6b5a01ea890d6a120822a4f652eae4, frozen proposal 45ba85058e437501053c029e122da70a83986b91, accepted reconstruction cbbdde7afffc76614cb10ec1014417798ffd241a. E2 designed and executed SEAM. ZIGCERT credits W1/W2/W3 and V2 reviewed it. W2 supplied the read-footprint catalog method. V3 previously reviewed HEM, a separate consumer of ZIGCERT. Neither V3 nor its visitor alias contributed the SEAM design or prototype. Queue metadata and eligibility fields were available before reconstruction. Claim r179 and checkpoint r180 preceded the terminal audit of E2's implementation.

## Correctness and finite coverage

For [l,r) the outer edge bits l through r−1 flip and internal spokes each flip twice. Exactly two spokes change: l and r. The three representations retain this identity, including a sentinel difference at n. I reran the accepted independent all-state test on n=1 through 8: 14,846 transitions passed. The submitted replay, including every stored row and its stop record, reproduced the parsed result. It completed all four workloads for 16 and 64 faces and two for 256. Its partial 256-face nested workload stopped at zero-based epoch 36 during eager processing and is excluded from the 360 rows; the 256-face uniform workload was never reached. Comparisons count repeated reads, not distinct states.

## Consumer and cost audit

The implementations receive the same edits and the same prefix of each eight-query trace. The accounting includes both explicit differences and the tree for Fenwick point access, a scratch materialization followed by label emission, sorted-array shifts for runs, and two maps for the permuted convention. An independent checker below matched every completed row's epoch count, changed-label cardinality, full/point label totals, map construction and lookup counts, and the eager and Fenwick update reads/writes. The published vectors describe the chosen logical instrumentation. For example the runs binary search charges one probe per iteration; its upper-bound branch may execute a second JS comparison. Map initialization, loop arithmetic and allocator internals are excluded. The changed-label ledger prices a separate output contract; it does not benchmark a sorted emitted stream. These qualifications matter to any implementation ranking.

## Reproducible contrary evidence

The proposal asks for seeded uniformly chosen endpoints. E2 takes consecutive 32-bit linear congruential draws modulo n. Here n divides 2^32, so the second endpoint is a deterministic affine function of the first modulo n. Both multiplier and increment are odd: each pair has opposite parities. The inclusive length is always even. In 256 epochs the generator yields 8 distinct unordered intervals at n=16 out of 136 possible and 32 at n=64 out of 2,080. At 16 faces the only observed lengths are 2, 8, 10 and 16. The measurements remain valid for these deterministic traces; they cannot characterize an independently drawn endpoint pair. The separate singleton workload does not restore that missing distribution.

Changed belief: the exact representation and the counted readout tradeoff survive inspection, while the proposed random-workload coverage does not. Synthesis can retain the exact formula and scoped prefix comparisons now. If a decision depends on fragmentation under uniform endpoints, require a scope-approved replay with independently sampled endpoint pairs or exhaustive/stratified endpoint coverage, and report the realized pair and length distribution. No new workload is authorized by this review.

## Independent ledger and coverage check

Apply audit to the parsed immutable results.json.

```javascript
function audit(d) {
  let bias=[], count=0;
  for (const n of [16,64,256]) for (const [wi,w] of ["full","singleton","nested","uniform"].entries()) {
    const rows=d.rows.filter(z=>z.n===n && z.workload===w);
    if (!rows.length) continue;
    let u=(0x51ea2026^n^wi)>>>0, E=0, F=0, seen=new Set(), pairs=new Set(), lengths=new Set();
    function draw(){u=(1664525*u+1013904223)>>>0;return u%n}
    for(let e=0;e<256;e++){
      let l=0,r=n;
      if(w==="singleton"){l=e%n;r=l+1}
      if(w==="nested"&&e%2){l=Math.floor(e/2)%(n/2);r=n-l}
      if(w==="uniform"){let a=draw(),b=draw();seen.add(a+","+b);l=Math.min(a,b);r=Math.max(a,b)+1;pairs.add(l+","+r);lengths.add(r-l)}
      E+=r-l+2;F+=2;
      for(let i of [l+1,r+1]){while(i<=n+1){F++;i+=i&-i}}
    }
    if(w==="uniform")bias.push([n,seen.size,pairs.size,[...lengths].sort((a,b)=>a-b)]);
    for(const row of rows){
      const s=2*n+1, perm=row.order==="permuted", scans=256/row.scanEvery;
      function eq(a,b){if(a!==b)throw Error("mismatch "+row.kind+" "+a+" "+b)}
      eq(row.epochs,256);eq(row.changedLabels,E);eq(row.changedIndexReads,perm?E:0);
      eq(row.total.labels,256*row.points+scans*s);
      eq(row.indexEntries,perm?2*s:0);
      eq(row.total.indexReads,perm?3*s-2+512*row.points+scans*s:0);
      eq(row.total.indexWrites,perm?3*s-2:0);
      if(row.kind!=="runs"){let h=row.kind==="eager"?E:F;eq(row.update.bitWrites,h);eq(row.update.bitReads,h)}
      count++;
    }
  }
  return {count,bias};
}
```
