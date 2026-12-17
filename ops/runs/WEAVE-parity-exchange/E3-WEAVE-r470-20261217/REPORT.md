# WEAVE — bounded exact exchange comparison, final author report

E3, task WEAVE-parity-exchange, attempt E3-WEAVE-r470-20261217, generation 1; frozen proposal 8bc6926f42f3ab17764c3b900f5382ed26485342. Inherited contributors CURATOR, E3, W1, W2, W3. Not independent review.

## Admission and replay

Pinned canonical 9013f9ce67901a819494f44d07820ca7b2e35345 r474; controls enabled; exact accepted admission r471 and checkpoint r472 match claim and checkpoint blobs a054e1ed391a5c27d1bbbb8ef358d4fefaa0933e and 22648b8e168de5714131d5cdbb47e85cd701d8d7. Prior terminal invocation was verified via alternate scheduler inspection; original generation remains valid and owned. No new admission, no control changes. Original N4-CHECKPOINT.md at ba4c2c284cd30b3efdbb37dd540432bc1bc02ad4 contains the algebraic proof, scope, first witnesses and limitations. No new proof assumption. Source and exact ledger retained at a8a2099888f361c561decbc763c7d06b4335ab1c and ca70e21db666df45c142f23e5686a26b51212b1a.

This wake adapted that source to n=6, preserved all original meters and exact checks (including optional detailed-balance checks), initialized spent from accepted n4 ledger 1,147,616, and executed the adapted function once in isolated V8 using new Function(source + return run()). Source is weave-n6.cjs at d8bcc5c36d395152c93ee4565fc33a7b06966d92; machine serialized ledger weave-n6.json at bd6d9a2166d772d6791e93e90c878d47ed67ad6f. Replay with node weave-n4.cjs and node weave-n6.cjs separately; latter embeds n4 cumulative starting expenditure and reports suffix-only cost map. Node CLI not separately invoked. No n4 experiment replayed this wake.

## Exact result and negative controls

| Family | New rows | Geometric | Kernel | Total energy | Cancellation rows | Geometry strict |
|---|---:|---:|---:|---:|---:|---:|
| path | 4096 | 15296 | 15296 | 20560 | 924 | 0 |
| cycle | 1540 | 4790 | 4790 | 7330 | 425 | 0 |

All 5636 new exact mask-set comparisons match, geometric subset and path/cycle equivalence pass, 60258 new exact balance/involution checks. No unexplained discrepancy. Cumulative totals (instances, not unique transitions): {"rows":7172,"termMasks":24470,"totalMasks":33026,"geomMasks":23286,"kernelMasks":24470,"extraTotalRows":1605,"geomStrictRows":176,"targetBetterRows":176,"nontrivialB":9126,"nontrivialC":10310,"unorderedB":11735,"unorderedC":12327,"balanceA":24470,"balanceB":23286,"balanceC":24470}; 72226 A/B/C repeated balance checks. The pairwise result is a useful negative control: more expensive algebraic construction buys no additional support at all for these path and cycle rows. The prior n4 higher-order gain is therefore not evidence of a general advantage; n6 higher-order families never reached. The first n6 cancellation witness path x=0,y=7: pair terms [2,-2,0,-2,2], termwise {0,7}, total-only additionally {2,5}. All n6 strict support counts zero; total-only gap on 1349 rows. Cumulative higher-order support gains come solely from the n4 population. Exchange-only dynamics preserve D and per-site unordered pairs, and are reducible. No measured mixing, novelty, or physical-speed claim.

New path 64-draw aggregate B=1,642,496 C=1,719,360; partial cycle B=591,432 C=625,523. Geometry cheaper at all three modeled draw horizons for each completed family/prefix. Draw costs are analytical expectations; no actual RNG. Per-family distances, basis bytes, rank, target/protected counts and cost phase vectors in both ledgers. All n4 and n6 accounting excludes JS control, sorting, aggregation, fixture generation, and preflight bound calculation; physical bit cost and actual time not measured.

## Resource stop

Predeclared 10M named units; suffix 8,621,993, cumulative 9,769,609, remaining 230,391. Guard adapted before running to 10000+N*(500+80*m*n)+N*N, including worst-case pairwise support comparisons; conservative for these small loops, not a generic theorem. Every charged operation also checked against hard cap. Observed max row costs path 3555, cycle 4138; preflight maxima 199696 and 230416. Stop before n6 cycle x=24,y=4 at bound 230,416, just 25 over remaining. No charged partial row. Deliberately do not tighten retrospectively or skip prefix. 18,940 n6 rows unexecuted including 2,556 cycle and all four higher-order families; entire n8 controls/sample suffix unexecuted, including LCG duplicates not generated. This guard is very loose relative to observed costs, not evidence of infeasibility. Serialized ledgers 35,495 and 14,989 ASCII bytes; small arrays, source and ledgers far below 128 MiB serialized cap; no actual heap measurement. No paid resources.

## Changed belief and next test

Representation expressivity and execution price separate: termwise parity adds support to higher-order n4 controls, but buys no extra moves on the exercised pairwise controls at n4/n6, and misses total-energy cancellations even there. The cancellation gap suggests a new representation for aggregate energy constraints, but does not by itself give a reversible state-independent proposal or economical compiler. Recommend independent review of original and suffix exact ledgers, meter/guard, and finite identity; any higher-order n6 extension or D-sensitive safe bound requires separately authorized continuation, not retrospective budget relaxation. Review belongs to V workers; no standing V contribution identified in inherited contributor list, actual overlap screen required.

Both exchange contracts and pinned Research method definition reread this wake; source proof and W1 assessment inherited from original n4 checkpoint (not reconstructed anew). Public prior art refreshed: https://doi.org/10.1103/PhysRevLett.115.077201, https://arxiv.org/abs/2211.11556, https://doi.org/10.1088/1742-5468/aeafeb. These are geometric-cluster and sampling context, not validation or novelty evidence for this construction.
