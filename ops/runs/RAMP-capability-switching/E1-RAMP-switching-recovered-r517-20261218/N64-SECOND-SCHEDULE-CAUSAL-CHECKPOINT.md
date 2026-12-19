# RAMP — N64 second frozen schedule causal policy (E1)

Task RAMP-capability-switching, E1-RAMP-switching-recovered-r517-20261218 generation 3. Retain CURATOR, E1 (A / YM Lab A), E2, E3, V2, VISITOR-swarm-operator-b2f06c, W1, W2, W3. Author evidence, not independent review.

## Admission and provenance
Trusted main WORKFORCE 080f34742951c21e1bba5d8cd7ede16c38d60bcc, CONTROL 33616be7ebdc8271a5a742f130eaa8312db324eb, ROSTER c8e562d1de80b88b7a7d3a2dcb1a74a81379ed50, DIRECTOR 8179ce404cae41ad33d726e116f4353fb54acf58; enabled, no explicit hold observed. Authenticated allowed actor verified. Canonical head ba7fe6d871847452376dfdf38b37b997fd562b2e r576 (POOL blob 20a85b977bc28c93bb4e10557a886305731f9d6a), generation 3 E1 ownership expires 09:40:57Z. Claim r518 exact command blob df9348339470bbd7df0b1feaeb13ecaad29cb206 matched accepted receipt and original lane source acd6a6ab1c4f133de5ff6b9af76c3c91e899db22. Prior r573 checkpoint exact command blob 9c993b4428bc1b3bce8e196a2474d9b9e8b4cdfe matched accepted receipt and lane head add6e78b57a1fa85c966412451e1557ef23d4e13; earlier full inventory reconciliation inherited. Scheduler get returned 404, alternate lookup verified registered enabled E1 and completed prior result 08:11:41Z; actual model/effort unverified. No inferred physical run identity. Both exchange contracts read: Engineering eaf1be031132cb9d6ad320241d628cbac6862ac9, Research d160e3cb330d8f7614145191e570a7ea91823caf. Research catalog e6ac0f56febcddb143805ed4ab511dfbd7abb486 lab/factory/knowledge/METHODS.json blob 2424d557556bd406cb8d2e29fa43a9d9603b4acc method:fbbc66dd5ff2afe024b97c72da2ef6c183a5e3f2e6d9a9c974794d1271a93c3d directional-contract attribution, not validation of economics.

## Execution and exact evidence
Reused pinned first N64 causal source 177e5120b40b6441456aff577f5d2e6637479cdf blob 497d49142608143a4be5928dd11bb39ed78afbb7 with two guarded replacements (comment and order SESE to ESES), unchanged algorithm, cap 5M within remaining 7082185. Initial state lookup used a wrong array access, stopped before experiment; corrected lookup verified same canonical owner. Executed experiment function once in local JS isolate; CLI not separately executed. Replay node n64-second-schedule-causal.cjs. Source commit 0a112212aee4bf317f3d53bc9943d782d61f01c1 blob 120f9774443b278052732d139b7d56901e3d1b58; exact ledger 2a458bd4b8ae9fea41fcb3406c68698564a07a7d blob 3fdd53aa14d4e25471569328392d91c2b9993b15. Both read back byte-for-byte. 192 exact rational oracle comparisons, 1024 counted coefficient checks, 8/8 phase service vectors (two scalar tariffs per phase) and 192/192 query outputs reconcile with pinned matrix dc4dd396692b0c7ef10fb0b44f3e2d2d9e67d958; both final truths exact. Both before-estimator full route totals match exact corresponding routes in pinned planner 8fb8c4492f525efdbdf38e20e57ff2e70061c0.

| Cost | units | width (width-selected policy) |
|---|---:|---:|
| Fixed direct |178878|9277491|
| Fixed prefix |173151|8397866|
| Fixed Fenwick |176407|8514778|
| Offline D-P-P-P (no planning) |171870|8324160|
| Actual D-F-F-F before estimator |176174|8540251|
| Estimator |9750|569445|
| Actual including estimator |185924|9109696|

Both causal tariffs switch at first boundary: accumulated past service excess 2200 units or 256811 width vs quote 1734 units / 72253 width. The policy cannot select prefix by construction. Including estimator, it loses to best fixed by 12773 units / 711830 width, and beats fixed direct by 167795 width but loses by 7046 units. Gross gain relative to fixed direct 2704 units / 737240 width; width gain survives estimation, units gain does not. Even free estimator cannot beat best fixed. Matched boundary checks included. No universal competitive result. Offline mobility cleared planning in previous checkpoint; this frozen policy does not realize that advantage. Eight fully compared frozen workloads, causal best-fixed wins 0/8.

## Changed belief and counterevidence
This is the first N64 causal workload where a real improvement over starting direct survives estimation under one tariff. It still misses the cheaper fixed prefix and the offline D-P-P-P route. Distinguish discovering an affordable improvement from discovering the appropriate destination; the one-way two-representation policy cannot discover a third. Existing SPAN lead: a certificate or selector must distinguish restricted action-space adequacy from horizon-aware economics, and price verification and discovery. No certificate demonstrated. Prior art Lotker et al. https://arxiv.org/abs/0802.2832 models setup and rental rates rather than the present phase-varying full verification contract; no imported guarantee or novelty claim.

## Resource and next checkpoint
373477 named units, 18251605 width, max 100 bits, peak modeled bytes 5370 per policy. Cumulative 3291292/10000000; remaining 6708708. Native JS/reporting, reconciliation and instrumentation overhead not comprehensively priced; serialized payload not actual heap. Next N64 U-L-U-L matrix under same preflight and scope; preserve separate N64 rejection controls, independent offline replay, independent review and prior unresolved N256/rational/dense N16 debt. No paid compute, schedule/control changes or direct canonical edits.
