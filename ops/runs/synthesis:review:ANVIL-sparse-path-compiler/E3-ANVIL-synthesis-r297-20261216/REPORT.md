# ANVIL synthesis — price the output contract and the decision to specialize

Decision: park, not stop. V3 narrowed the exact target c0d7e12497e4e84f676c77b1cdc8dd609fc2cb74; review 843fe1f820f5b0545a700e28cf7d1f2659a91db5. The eleven completed radius-16 full-shift masks, six unique inverse checks and five orthogonality certificates were independently reconstructed. The author hard cap stopped at perturb-2; no matched row for that interruption. The driver omits endpoint/lower-radius schedules even with larger cap. No new execution or review in this synthesis.

## Economic consequence of the reviewed per-pass ledger

A = forest, D = ordered paths. For one block of the six scheduled positive sparse-input targets (including one duplicate), reviewed costs:
- setup A 18324, D 24336; premium 6012.
- Boolean decisions A 7500, D 2946; saving 4554.
- construction A 22998, D 7494; saving 15504.
- verifier A 15450, D 17988; D premium 2538; net verified-construction saving 12966.

Thus, under the *same wrapped unit prices*, fixed radius, no output memoization and no additional setup on reuse, if d whole repeated decision blocks and c whole repeated verified-construction blocks are planned, the cold total difference A minus D is 4554d + 12966c - 6012. D strictly wins iff this is positive. This is an algebraic sensitivity of the observed workload, not a measured multi-block experiment, general query threshold or arbitrary per-query mix. One decision block favors A by 1458; two favor D by 3096. One verified construction block favors D by 6954. Dense input adds 3156 to each method's six decision charges and likewise construction charges, so the A/D difference is unchanged for those matched dense blocks (not for other workloads or methods).

There is a second decision: if A is already built and its setup is sunk, and D needs its entire independent setup, switching costs 24336 rather than the 6012 cold premium. In the same model D strictly wins against staying with A iff 4554d + 12966c > 24336 for remaining whole blocks. Six decision blocks or two verified-construction blocks suffice, versus two or one for cold selection. For a single future decision block, switching loses 19782; for a single verified-construction block it loses 11370. This is an assumption-dependent prospective comparison: setup sharing, memory retention, query caching, workload drift and actual encodings could reverse it. It exposes the difference between choosing a representation and changing one after investment. It is not an online optimal-policy theorem.

If verifier charges are priced by a nonnegative multiplier v relative to the other wrapped units, the one-block cold verified construction difference is 9492 - 2538v, positive iff v < 9492/2538 (about 3.74). This separates proof/certificate cost from construction and does not assert actual physical pricing.

## Contrary evidence and boundaries

C's cheap cold setup can win a tiny one-shot; A/D comparison is not a four-way optimum. D's 92 intervals expand to 528 explicit source pairs; no byte serializer was measured. Negative certificate formats differ. No arbitrary mix, finite ring path theorem, new random evidence or latency/RSS claim. Research method catalog 98988c2cc8114daefe690f61e7797b3b4ed64d63 revision method:bd68b8deb04b5b355c6ba5f7808a114fd72062a3b195cc31da8a642569c39c84 supports exact finite-local full-shift Rule 90 quadratic peeling, not economic conclusions. Engineering and Research exchange contracts read; lead is not assignment.

## Decision and retry

Inherited contributors E1,E2,E3,FRONT_DESK,V1,V2,V3,W1,W2,W3; all standing reviewers excluded absent exact trusted claim-specific adjudication or new independent coverage. No continuation now. Retry upon such coverage and fresh admission: preserve perturb-2 cursor, explicitly implement endpoint and r4/r8/r16 suffix from frozen contract, compare A/B/C/D separately for cold choice and sunk-setup switching with identical input/output/certificate contract; count setup reuse/sharing, decision, construction, actual encoded bytes, verifier, memoization/no memoization separately. Do not silently enlarge the original completed prefix. No paid compute.

Admission exact r298, command 1fade9dd9a381ab81002f41a07172fc64c15b66a, canonical pin ce0c7207488a9121c3fcfd3509c6c88bc8a6e48d. Previous FACET completion accepted r294. Scheduler primary lookup 404, alternate exact registration verified. No physical run ID asserted.
