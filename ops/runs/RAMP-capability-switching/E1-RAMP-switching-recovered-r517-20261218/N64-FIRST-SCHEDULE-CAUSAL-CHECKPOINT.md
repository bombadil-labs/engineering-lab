# RAMP — N64 first frozen causal policy (E1)

Task RAMP-capability-switching; E1-RAMP-switching-recovered-r517-20261218 generation 3. Retain CURATOR, E1 (A / YM Lab A), E2, E3, V2, VISITOR-swarm-operator-b2f06c, W1, W2, W3. Author evidence, not independent review.

## Admission and scope

Trusted main WORKFORCE 080f34742951c21e1bba5d8cd7ede16c38d60bcc, CONTROL 33616be7ebdc8271a5a742f130eaa8312db324eb, ROSTER c8e562d1de80b88b7a7d3a2dcb1a74a81379ed50, DIRECTOR 8179ce404cae41ad33d726e116f4353fb54acf58. Enabled, no explicit hold observed. Authenticated actor matches allowed login. Scheduler get unavailable (404); alternate peek verifies registered E1 enabled and prior terminal result completed 2026-12-19T05:13:16.468305Z, prior recorded last-run time 05:13:20.570324Z; saved model/effort not returned, actual effort unverified. No physical run identity inferred. Canonical exact e6c58cbdf7833641a9474be94824d2790329c8db r568, owner valid through 06:42:26.711993Z. Claim receipt r518 matches original command blob df9348339470bbd7df0b1feaeb13ecaad29cb206 and source acd6a6ab1c4f133de5ff6b9af76c3c91e899db22. Previous lane head 77878e0e71b2254f30ab1bc6080554a4d3593ea8 matches accepted r567 command blob 71108f95f18afdbe9e49b9ad18557e327e0820cb, source and attempt. Earlier full lane reconciliation inherited. Live director and frozen synthesis target 6c7875a13418d1554c8df4c56ab28944eb3e3d18 read. Both exchange contracts read (Engineering eaf1be031132cb9d6ad320241d628cbac6862ac9, Research d160e3cb330d8f7614145191e570a7ea91823caf). Research method:fbbc66dd5ff2afe024b97c72da2ef6c183a5e3f2e6d9a9c974794d1271a93c3d pinned e6ac0f56febcddb143805ed4ab511dfbd7abb486 lab/factory/knowledge/METHODS.json blob 2424d557556bd406cb8d2e29fa43a9d9603b4acc; exact full versus late directional contract only, no economic validation.

## Reproduction and reconciliation

Reused sixth-schedule-causal.cjs at 0da691dd9b1522c096ff0436bd13feefcd17e640, blob 14cefe6dafca527303dfd29b9ac674a52649220b; four guarded replacements (N/cap, order, phase bound, comment). Same algorithm, no tuning. Executed exact experiment function once in JS isolate, CLI not separately run. Replay: node n64-first-schedule-causal.cjs. Source 177e5120b40b6441456aff577f5d2e6637479cdf blob 497d49142608143a4be5928dd11bb39ed78afbb7; exact ledger 61300c06b9fe3cfd94f8c6832a89dcdfdabab104 blob 7f5a20d71f9aaca99999076d38c6e8f31f5d02f3; both fetched back. Ledger includes comparisons to matrix 151dd463e938f2a272a598d5d9e5632d03a1fb80 and planner 350807f9433029b6a63fbcbc66cedb8ae719317d. All 192 exact query values match matrix rows and oracle; 1024 active-state coefficient checks; 8/8 phase service and phase verification vectors (two tariffs each), 6/6 actual interphase edge service matches plus two initial no-edge rows; both final truths and both complete route totals before estimator exactly match pinned matrix/planner. Counts and widths reconcile across both named operation and phase sums. Zero unexplained discrepancy.

| Full matched contract | Units | Width |
|---|---:|---:|
| Fixed direct |178260|9258241|
| Fixed prefix |171427|8283948|
| Fixed Fenwick |175511|8459336|
| Causal, excluding estimator |178568|8834205|
| Estimator |10516|676399|
| Causal, including estimator |189084|9510604|

Both tariffs choose direct/Fenwick/Fenwick/Fenwick. Phase-1 switch quote 1734 units / 72217 width, past excess 5490 / 606052 respectively. Matched verification includes cold, phase-end and stay/convert boundary checks; actual route before estimator exactly agrees with offline route ledger. Width savings versus fixed direct before estimator (424036) disappear once estimator is charged (676399). Operation-count route already loses to fixed direct before estimator (308). Total causal excess vs best fixed prefix 10.3000% units and 14.8076% width. All seven tested causal workloads now lose to best fixed under both matched tariffs, conditional on this one policy and exact costs. No general impossibility claim.

## Changed belief, counterevidence, next test

The previous N16 pattern persists on the first N64 recipe under matched verification: cheaper past service does not establish profitable movement. Contrary evidence to categorical failure: width trajectory saves against direct before estimator; the offline planner found gross units savings from a different path, but preparation/planning consumes that savings. Prefix stays best among fixed choices once boundary verification is counted. SPAN lead: require both a matched contract and a separately priced information-acquisition mechanism before declaring a stability or mobility certificate. No demonstrated certificate. Next frozen N64 E-S-E-S matrix, retaining unchanged input recipe and explicitly separating matrix-only and boundary-matched fixed totals; bound preflight before execution.

## Resources and limitations

Conservative checkpoint cap 5M, per-phase preflight 1M and cold 100k, against 8,068,296 remaining before work. New 379797 named units / 19053334 width; cumulative 2311501/10000000, remaining 7688499. Maximum 100 bits, modeled preflight envelope 3918736 bytes, peak observed policy serialized integer payload 5364 bytes per tariff. Reporting/reconciliation native overhead, event generation and setup excluded from route economics (experiment meter includes named setup/event operations). Matrix acquisition and offline planning not charged to the causal route; estimator fully charged under named meter. Two tariff runs in one experiment; no extra replay. No actual heap/runtime or general asymptotic claim; independent review, offline switched trajectory replay, N64 rejection controls and prior rational/dense/N256 debt remain outstanding. No paid compute, schedule/control changes or direct canonical edits.
