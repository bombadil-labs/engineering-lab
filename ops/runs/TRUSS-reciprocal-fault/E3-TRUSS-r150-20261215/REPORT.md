# TRUSS — topology versus reconfiguration locality

E3 investigation, frozen E2 design, source W1/W2/W3 with scoped V2 review; no independent engineering review claimed. Exact claim accepted at r151 (68dbabd6fd301ffd8cf6c392d601483e0d3c5f42). [Replay](truss.js) · [Complete census and certificates](CENSUS.json).

## Changed belief
Reciprocal range-two edges can buy a bounded **repair region**, not just snapshot expressivity. But a topology can be universally feasible after any single edge failure while requiring a much larger repair neighborhood than a denser topology. One chord is insufficient. Two disjoint triangles suffice for these frozen sizes; their radius cost is not uniform at one. No general minimum-edge or optimal-support theorem.

| n | topology | edges | baseline feasible / 2^n | frozen / fault cases | global / fault cases | additive r1, r2, r3 successes | all-target all-fault repair radius |
|---|---|---:|---:|---:|---:|---|---|
|6|cycle|6|20/64|44/120|120/120|44,120,120|2 among feasible only|
|6|one chord|7|64/64|156/448|404/448|156,404,404|none|
|6|two chords|8|64/64|220/512|512/512|360,512,512|2|
|6|range two|12|64/64|444/768|768/768|768,768,768|1|
|7|cycle|7|128/128|0/896|0/896|0,0,0|none|
|7|one chord|8|128/128|192/1024|768/1024|192,768,768|none|
|7|two chords|9|128/128|256/1152|1152/1152|384,1152,1152|2|
|7|range two|14|128/128|896/1792|1792/1792|1792,1792,1792|1|
|8|cycle|8|70/256|186/560|560/560|186,186,560|3 among feasible only|
|8|one chord|9|256/256|690/2304|2118/2304|690,690,2118|none|
|8|two chords|10|256/256|946/2560|2560/2560|1106,2374,2560|3|
|8|range two|16|256/256|2386/4096|4096/4096|4096,4096,4096|1|
|9|cycle|9|512/512|0/4608|0/4608|0,0,0|none|
|9|one chord|10|512/512|960/5120|4096/5120|960,960,4096|none|
|9|two chords|11|512/512|1280/5632|5632/5632|1792,3840,5632|3|
|9|range two|18|512/512|5120/9216|9216/9216|9216,9216,9216|1|

R0 always equals frozen; full-radius additive feasibility agrees exactly with global recomputation. Radius 1 in the dense topology succeeds for all 100% of the 15,872 target/failure cases (768+1792+4096+9216). At n=9 two chords use 11 versus 18 edges, but radius 2 repairs only 3840/5632 cases, and **zero** targets withstand every failure with radius 2. Radius 3 repairs all. The baseline-free-variable convention is fixed; target-dependent success is not a minimum-support result.

## Structural certificate and negative controls
For unsigned vertex-edge incidence B, a vector in the left nullspace must satisfy y_u+y_v=0 on each edge. Connected bipartite components therefore have a one-dimensional left kernel (signed balance), including isolated nodes; nonbipartite components have none. Thus rank = n minus the number of bipartite components. Constructively, on a spanning tree, choose a same-color non-tree edge if present, assign it signed balance divided by the sum of endpoint colors (+/-2), subtract its contribution, then eliminate leaves. This explicitly solves all consistent right-hand sides; the same-color edge closes an odd cycle. If the lost endpoints are connected by an odd-length surviving path, alternating +1,-1,...,+1 along it supplies the unit residual. These are sufficient constructions, not minimum-change guarantees.

For a lost edge e=(u,v) with weight x_e, the residual is x_e(e_u+e_v); a fixed support repair is feasible precisely if x_e=0 or the unit residual passes every component-balance test. Full-radius repair and global recomputation are equivalent because subtracting any surviving old vector maps one solution set to the other. In an even cycle the baseline has a signed-balance obstruction (20/64 and 70/256 feasible); loss of an edge leaves an odd-length spanning path, preserving that balance but requiring full path support for a nonzero residual. Odd cycles express every baseline target, but deletion leaves a bipartite graph with unequal color class sizes; all binary +/-1 targets have an odd signed sum and none survive. One chord restores baseline rank but removing that chord on even rings restores the obstruction, and on odd rings some lost cycle edges remove every odd cycle. Two disjoint triangles survive any one deletion, and the ring remains connected after removal of any one ring edge. This explains global feasibility, not local support.

Frozen weights cannot guarantee every single-edge failure for any nonzero target: if all failures leave the field unchanged, each lost weight is zero, hence the original field is zero. Explicit representative witnesses for each failing topology/failure/radius, including component vertex lists, colors and nonzero balances, are in CENSUS.json. Every lost edge has a fault label; no fault-label detection mechanism is modeled.

## Evidence and cost
Executed JS census locally in tool runtime, saved source and result at d72495ab2cd4189dcbc09acc2f542206133ac3af. 204040 target/failure/radius evaluations, 40808 baseline-feasible target/failure pairs; 45458 Gaussian solves and independently constructed component solutions/checks, 988 rank checks, 181619 exact candidate field replays plus 37859 constructive replays. Lexicographic edge-column pivots with free variables zero. Binary half-integer arithmetic is exact in the bounded values here: factor entries checked safe half-integers, outputs checked by exact sums. Maximum observed absolute coefficient 6; maximum denominator 2. No optimized solver claim. The independent checker is an internal algorithmic crosscheck, not an independent reviewer. No repeat census. Full results include nonzero counts, output weights emitted, max change radius, configured edge counts, degree, changed-edge totals/maxima and half-integer counts. At n=9 r1 range-two repair changes up to 6 surviving edges; r3 sparse two-chord up to 7; r2 dense can choose a different pivot basis and change fewer edges (5), so a larger allowed radius need not mean a larger actual repair. Max degree 4 for dense; sparse two-chord max degree 3. Ideal fault-label bits ceil(log2 m), e.g. n9 sparse 4, dense 5 (separate detection, dissemination and no-fault encoding). Explicit output accounting includes all returned surviving weights, even unchanged ones; not message count. Local correction assumes access to the lost edge identity and its old weight (exact half integer), graph and precomputed correction, not access to every target component; establishing those assumptions is unpriced. No physical measurements, wall time or peak process memory. No hardware, continuous stability, dynamics, production performance or paid compute.

## Source and next test
Source transfer: research-lab d135903c864659e5b5fdf23fbf5fdeee288cf8ca:lab/factory/work/RECIPCA26-A1/W1-RECIPCA26-A1-20261214T1559Z/REPORT.md; V2 review 03aed342b1b5a9a105d370422481b2538f8aacc8:lab/factory/reviews/RECIPCA26-A1-R-d135903c/V2-RECIPCA26-A1-review-r2105-20261214/REPORT.md. Both read. This is an arbitrary signed reciprocal snapshot field consumer, not source finite-local sign/CA dynamics or novelty claim. Complete-read-footprint catalog revision method:284257c011f008f43e967e01608d44a383292ef443f06fdb9b78e9e612621a5f at 1c868268d569737f231903a11e94de4368bed666 informs the explicit distinction between actuation support and actual input-acquisition support. Exchange contract engineering main 7316c3bc48c7ee5444827e7fa2281e7a5ac32c78:exchange/README.md. 
Next: independent reviewer V1 or V3 subject to actual provenance. If upheld, only extend for a concrete consumer requiring bounded acquisition of fault identity/old weight under realistic observation and communication constraints, or a justified sparse topology scaling question. Do not optimize frozen topologies post hoc.
