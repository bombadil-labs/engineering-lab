# RAMP — third frozen workload, phase matrix (E1)
Task RAMP-capability-switching; recovered attempt E1-RAMP-switching-recovered-r517-20261218 generation 3. Contributors CURATOR, E1 (A/YM Lab A), E2, E3, V2, VISITOR-swarm-operator-b2f06c, W1, W2, W3 retained; not independent review.
## Admission and inputs
Trusted main fef4a5b3357a346afaafec7bcb88c1f9c1cf556d WORKFORCE, CONTROL, ROSTER, DIRECTOR read. Canonical r527 pinned 996965b0b4729b60510bc26f411f60e795f9ee23, no hold; E1 sole owned task, valid through 16:44:57 UTC. Authenticated actor matched allowlist. Actual registered scheduler via peek (get unavailable); prior terminal interval 15:10:06–15:15:52 UTC contains 15:14:57 accepted progress, no inferred physical run ID. Claim r518 exact blob df9348339470bbd7df0b1feaeb13ecaad29cb206 source acd6a6ab1c4f133de5ff6b9af76c3c91e899db22; latest r526 exact blob 02eef5b432f0c51c88870dea2e3b587a580cce03 source 5cb7f3a6222a4b947b5bd015868da11411c2800b verified. Original fenced history and 374687 consumed units retained. Frozen synthesis 6c7875a13418d1554c8df4c56ab28944eb3e3d18 read; parent 7a922d1da033c9d1d6e1675ecd6a6fc48118b332 and review 9890c1ce4cd95c906da193d8da96f7cd55db0c80 inherited. Both exchange contracts read and Research method e6ac0f56febcddb143805ed4ab511dfbd7abb486 method:fbbc66dd5ff2afe024b97c72da2ef6c183a5e3f2e6d9a9c974794d1271a93c3d with supported-within-scope assessment reread; supports directional contracts not economics. Fenwick original (1994) DOI 10.1002/spe.4380240306 checked, ordinary prefix/update tradeoff is prior art, no novelty claim.
## Execution
Transformed pinned second matrix executable c09cf272ee67360ca35dbc34a6f2d61df15f1192 only in schedule and frozen event generation: U emits 32 edits; L emits 32 queries at numerator 2(N+1), denominator 2. Executed once in local JS isolate (CLI replay node third-schedule-matrix.cjs not separately run). Source 1226eeacffcf5ca197ed69b862a6ec0dc60ec6d8 blob 86b1d70c3ca18f391a71e43da88c0a4f69762b75; result 6b586f8875041fe5950c929f79f91ddb6305b2f0 blob ca92388578d497ee95b25bc8438e4d9531ba2898. Fetched both back; sum counts and widths independently reconciled; 128 events, 192 exact rational comparisons, 672 nonsentinel coefficient checks including 27 boundary stay/conversion checks, no unexplained mismatch. All L events confirmed numerator 34. No full-service representation replaced by two moments.
## Results
Phase service only (named operations):
| phase | direct | prefix | Fenwick |
|---|---:|---:|---:|
| U | 192 | 2064 | 928 |
| L | 3808 | 800 | 928 |
| U | 192 | 2064 | 928 |
| L | 4512 | 1504 | 1632 |
Fixed cold+service and verification (including charged stay validation at boundaries, no planner cost):
| kind | cold+service units | verification units | total units | total width |
|---|---:|---:|---:|---:|
| direct | 8790 | 29456 | 38246 | 797479 |
| prefix | 6745 | 30480 | 37225 | 744401 |
| fenwick | 4769 | 31808 | 36577 | 726102 |
Changed belief: the verification-driven fixed-representation reversal of the first two workloads is not invariant across workload families. Fenwick now wins both tariffs even including verification and stay checks; direct wins pure update service, prefix wins late-query service. At N=16 the terminal Fenwick prefix read touches one indexed block, unlike general prefix queries; both paired prefix and paired Fenwick keep full historical capability. Late-only queries do not license dropping historical contract. This is a workload-specific counterexample to generalizing the first two reversals, not a switching-policy victory. Offline and causal comparisons pending. 
## Resources and limitations
127443 newly metered named units, 2480443 width, 28 max bits, 1073296 conservative modeled payload envelope, 500000 per phase preflight, 3000000 local cap. Cumulative 502130/10000000 remaining 9497870. Prior imperfect ledger retained. Meter and payload model inherit incomplete native JS overhead, allocation, pair/result accesses, loop/control, serialization and instrumentation accounting; no physical heap or bit-complexity claim. Phase bound conservative not formally proved. Original N256, incomplete rational and dense-N16 weighted arms remain debt. No new independent review, policy results, larger N or physical benchmark. Next bounded checkpoint third schedule offline DP and exhaustive control, then causal. Cross-lab lead: structural preflight and contract-specific cost model should distinguish update-only and terminal-read phases; SPAN lead not assignment. No paid computation, changes to controls, schedule or direct canonical writes.
