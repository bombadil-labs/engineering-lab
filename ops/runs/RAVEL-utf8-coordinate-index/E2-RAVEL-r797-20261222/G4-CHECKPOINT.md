# RAVEL G4 — matched economic comparison (bounded prefix)

Task RAVEL-utf8-coordinate-index, E2-RAVEL-r797-20261222, generation 1. E2 execution; E1 packet and F. Yergeau RFC3629 attribution retained. Target c908a076b7ce5e9436840ef361a9292c21905013. Dispatch 4963e509fd312c00920d713506318c6107115c98. Current coordination d1fd15cdc6d031b89883933d7f4481724e2c4ede r805; G3 accepted r804, exact command blob f815bf776b5728cbb79ed9582a063ad6571fd8ea and lane initially 9612e2fac96a2e2f9355f47165ef7284ee344487. Registered identity, previous terminal invocation, current ownership and lease checked. Model routing unknown. No reviews.

Frozen replay g4.cjs commit bb006f293c6884d4428558d6a21a0a0a9349fb2c; reservation 0726e97585616f7ffa3ba73bb0636c49f54076b1 verified before executing the same g4 function in available JavaScript runtime. Replay with node g4.cjs (Node itself not executed in this wake). G4-ROWS.json exact evidence commit 45b54f164a96c2bd1bd6e5d87be714dd84d20bfe blob 626367168722750a12f29a44f27371e106a5f010, 33,096 bytes. 120,000 precharged, 56,422 named operations actually instrumented, cumulative conservative charge 270,000/300,000, no refund. 30,000 remain. Six complete matched groups, 240 arm-query results, zero discrepancies.

Unit named operations per service arm, excluding shared fixture/oracle (included in experimental total):
| Horizon/workload/capacity | Scan | Dense | Sparse4 | Sparse16 |
|---|---:|---:|---:|---:|
|4 stationary fixed/1|891|688|387|378|
|4 switching alternating/1|891|1978|1033|1012|
|4 switching alternating/2|891|1334|711|714|
|16 stationary fixed/1|4431|844|734|1067|
|16 switching alternating/1|4431|9874|5225|5296|
|16 switching alternating/2|4431|1502|1039|1422|

Peak modeled index bytes per resident snapshot: scan 0, dense 1176, sparse4 148, sparse16 52. Two resident snapshots double these values; excludes source bytes, runtime objects and framing. One unavailable and one out-of-range query per group; complete strict scan on available baseline queries, including out-of-range. Cache miss construction validates whole document; cache hit relies on trusted immutable snapshot ID and trusted index custody. Rejection overhead included. Same-length switched versions shift boundaries. Oracle comes from independently enumerated fixture widths, not another standard-library decoder this wake; G1/G2/G3 strict decoder checks remain separate evidence. No rehash or per-hit cryptographic seal charge here. Named tariff omits actual instruction/runtime cost, some native primitives, serialization, allocator and source acquisition; no production benchmark. Switching and direction are bundled in this prefix, not separately identifiable. Only two alternating-width 64-scalar fixture versions in G4; no economic result on the other G3 fixture patterns.

Changed belief: when the working set exceeds retention, full scan beats every cached arm in both observed switching horizons; capacity two reverses this for sparse arms and for dense at horizon 16. Sparse4 beats dense in stationary cases and both capacity-two cases; sparse16 wins fewer named operations in short stationary and capacity-one switching, at lower storage, but longer rescan can erase savings. Not a general crossover theorem. Remaining h64, separately isolated direction and rehash costs unexecuted; next wake preflight against remaining 30,000 or close with explicit partial scope; no reset. No external data, paid compute, deployments or review.
