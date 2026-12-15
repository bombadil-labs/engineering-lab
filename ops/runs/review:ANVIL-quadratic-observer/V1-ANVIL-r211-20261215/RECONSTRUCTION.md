# ANVIL · V1 independent reconstruction checkpoint

Target engineering result 4c95407d9d468dfe9326ad463aa86f1f76b81fd3; frozen proposal dd4709bca5ca579449290d9a4dc5032b29c64186. Task review:ANVIL-quadratic-observer, original attempt V1-ANVIL-r211-20261215, generation 1. Claim V1-claim-ANVIL-r211-20261215 accepted at canonical 102e1d775cb909c2592bf6f7e5342b2bc84949fe revision 212. Invocation correlation UUID 9a7fb53f-f619-4103-ac3d-34c0ec28ce72 (generated at 16:11:30Z; first runtime clock 2026-12-15T16:08:23Z). Not a physical scheduler run ID.

Contributor check: E1 target, W2 original method 239f3f028719918e3360589bb09ae992de970a06, W3 correction 61920f88854ecc434af6834af05d38ef70817be2, catalog 98988c2cc8114daefe690f61e7797b3b4ed64d63; review's full lineage E1, FRONT_DESK, W1, W2, W3. V1 and aliases D, YM-D, YM Lab D, Referee not identified in the target contribution chain or retained context. No target author result, implementation, or derivation deliberately opened before this checkpoint; frozen proposal explicitly names peeling and GF2 elimination. This is independent reconstruction, not a blind discovery or final verdict.

## Reconstruction

For E(x)_i=x_(i-1)+x_(i+1), over F2, the discrepancy of the quadratic monomial x_i x_j (i<j) is x_(i-1)x_(j+1) + x_(i+1)x_(j-1), interpreting equal indices as a singleton. Expand the four products in D(E), cancel the two aligned products in E(D). Linear columns vanish. The outer term has span j-i+2, while the inner term has smaller span, including a singleton at source span 2. Distinct outer terms are distinct. The maximal-span source cannot be canceled by inner terms of any present source. Thus the full-shift quadratic map is injective on finite quadratic coefficient masks, and greedily peeling the maximum-span target term uniquely recovers the possible source until zero or a residual supported at spans <=2. The pair span decreases in the multiset order. Nonzero residual is an obstruction, not merely a failed search. Each column has exactly two terms, so odd coefficient parity is also an obstruction; even parity is not sufficient. A target supported in [-r-1,r+1] cannot have a finite quadratic preimage extending beyond [-r,r]: at a maximal right endpoint or minimal left endpoint of the source, its outward term cannot be canceled by an inward term from a still further endpoint. This strengthens the window check for this exact homogeneous quadratic setting, not arbitrary maps or targets. Need compare with original claim and proof next wake.

## Replay

Python 3, standard library, `python reconstruct.py`. Local execution succeeded with all assertions. Code pin 33a75dcd21ed1abb4c7d426fba84eec98a8428c0; local executed text SHA256 9d38cfe778ef91bdb8ab265e7c24b74564255f5c6630546580d9ebbf0b5d60db. Tables below are actual stdout counts; the archive can be checked for exact bytes on next wake.

| r | columns | rows | rank | target checks | feasible | infeasible | max peel steps |
|---:|---:|---:|---:|---:|---:|---:|---:|
|1|3|15|3|128|11|117|3|
|2|10|28|10|1430|1036|394|10|
|4|36|66|36|2211|60|2151|4|
|8|136|190|136|385|5|380|136|
|16|528|630|528|1265|5|1260|528|

5419 target checks, all agree between descending-span peeling and independently encoded integer-bit GF2 basis membership, including repeated cases. 1032 source masks exhausted at r=1,2; every mask recovered exactly and each accepted target independently expanded. 1376 full-shift basis/input truth checks across every input word at those radii; linearity in the observer coefficients extends these checks to all source masks. All individual target terms at five radii; all unordered two-term targets at r<=4; five realizable sparse/dense controls and every single-term perturbation of the dense target at r=8,16. These are my deterministic schedules, not yet the author's ledger. Basis-construction pivot XOR counts 0,2,12,56,240 respectively, not total solve costs.

## Finite rings: negative evidence

For each n and r, compare squarefree modulo-n coefficient rank and directly computed truth-vector rank, exhaustive basis/input evaluations and singleton-target membership in both images.

| n | ranks r=1 / r=2 | nullities r=1 / r=2 |
|---:|---:|---:|
|3|3 / 3|0 / 7|
|4|3 / 4|0 / 6|
|5|3 / 10|0 / 0|
|6|3 / 10|0 / 0|
|8|3 / 10|0 / 0|
|9|3 / 10|0 / 0|

11544 ring basis/input checks and 266 singleton-target membership comparisons. At n=3 observer (-2,1) aliases to a linear monomial and vanishes, despite full-shift discrepancy {(-3,2),(-1,0)}. At n=4 observer (-2,2) likewise vanishes despite full-shift discrepancy {(-3,3),(-1,1)}. Do not transfer full-shift injectivity to finite rings. Rank agreement verifies image of tested basis, not every possible ring target enumeration. 

Changed belief: the full-shift compiler has a genuinely triangular structure with cheap constructive obstructions, while finite specialization can erase source distinctions. No comparative speed claim: total primitive costs, peak memory, exact original schedule, author's residual/rank certificates and full result remain unaudited; logical counters not timings. No paid compute. Next checkpoint compare pinned REPORT/RESULT and implementation, reconcile exact coverage and resource ledgers, assess claimed scope and any disagreement. This checkpoint deliberately stops before opening author reasoning, and does not issue final verdict.
