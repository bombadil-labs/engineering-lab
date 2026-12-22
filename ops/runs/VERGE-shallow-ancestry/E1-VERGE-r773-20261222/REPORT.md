# VERGE — bounded comparison complete

E1, original generation 1; accepted claim r774, checkpoint r778. Dispatch 4963e509fd312c00920d713506318c6107115c98; proposal 24120e90f3353f3abdefae3405dbaa54eec3efa9. Persistent context; no fresh identity or independent review asserted. Git shallow documentation contributors credited.

Four-node census: 309 shallow false negatives in 5120 queries; raw-parent tri-state 4644 definitive, 476 unknown, zero wrong definitive. Four frozen six-node fixtures, 960 matched workload/control queries, zero wrong definitive. With valid source, targeted and full each answer 64/64 exactly; targeted costs 912 vs full 996 logical tariff units (four ties, four savings), raw-only 4/64 exact. With denied acquisition, targeted and full each answer only 16/256 exactly, same as raw-only; targeted incurs more requests. Git 2.47.3 synthetic local clone reproduces shallow exit 1 versus full exit 0 even with retained direct parent.

## Matched valid-source cost (stationary / switching)
| Fixture | Raw only | Targeted | Full | Targeted exact | Full exact |
|---|---:|---:|---:|---:|---:|
| Chain | 68 / 68 | 134 / 126 | 134 / 126 | 8 / 8 | 8 / 8 |
| Diamond | 84 / 76 | 113 / 101 | 134 / 122 | 8 / 8 | 8 / 8 |
| Disconnected | 60 / 60 | 89 / 89 | 110 / 110 | 8 / 8 | 8 / 8 |
| Merged | 68 / 68 | 134 / 126 | 134 / 126 | 8 / 8 | 8 / 8 |

Under each of four invalid/unavailable-source regimes (unavailable, malformed, mismatched identity, untrusted), the full/targeted arms fall back to conservative raw certificates; aggregate each 16 exact and 240 unknown across 256 requests for answers per arm. Targeted 352 denied object requests versus full 128, including retry across queries; no insertion of denied packets. No assertion that source authenticity is established by structural validation. The tariff counts initial and per-query retention, parent-edge reads, request, verification, denial, invalidation and endpoint checks. Snapshot-token change drops acquired cache at q=4, even though underlying graph unchanged; initial trusted objects are retained and each endpoint pair checked. No per-query answer memoization. All 960 answers checked against reflexive transitive closure.

## Local reproduction
See GIT-FIXTURE.md, Git 2.47.3: both queried commit objects retained, raw child lists target as parent, shallow ancestry test exits 1 and full ancestry exits 0. No network or remote writes. Git documentation: https://git-scm.com/docs/shallow (source pin git/git@c44beea485f0f2feaf460e2ac87fdd5608d63cf0:Documentation/technical/shallow.adoc).

## Resource and replay
Prior reservation 200000 charged, remaining 100000 reserved in immutable ecbfc556079d12d7a116ad0c676c2747e7b74353 before execution; all 300000 charged, zero remaining. Workload tariff aggregate 12444, oracle count 1008, maximum row tariff 196; tariff is not a machine-instruction count. Reservation textual edge bound says five but diamond and merged each have six; corrected per-query conservative bound remains below 100: <=6 acquisition attempts at 7 each, <=6 parent reads, <=6 retained objects, <=6 initial retention, <=6 invalidations, 2 endpoint checks =64 tariff units; remaining margin covers bounded traversal/bookkeeping, and 4000 reserved separately for oracle and local Git command-level counts. No physical Git work count claimed. Tiny finite fixture and serialized outputs below 8 MiB logical envelope; integer bounds below 256 bits. Run workload.cjs with Node for replay; actual computation ran in available JS evaluation environment, not Node. All rows preserved.

## Changed belief and counterevidence
Raw authenticated parent IDs enable an ancestry certificate without downloading all missing history. Selective acquisition saves nothing when queries reach the same missing closure; with denied source, retrying each query may cost more than epoch-prefill and buy no additional certainty. This motivates a policy that treats unknown as a first-class output and prices retry/backoff against trusted source availability. It does not establish superiority of a cache across real workloads.

Finite ordered DAG model, four selected fixtures and fixed DFS order; tariff illustrative, not physical performance. Initial retained objects assumed authenticated and invariant across snapshot-token changes; endpoint validation modeled, no answer cache. Packet identity, structure and trust are simulated, not cryptographic verification. No general Git conformance, remote authorization or production claims; independent review outstanding.

Stop at full frozen scope and allocation exhausted; no further experiments absent separately authorized continuation. Independent assessment should reconstruct both finite calculations and real Git fixture, especially denial cost and source-binding limits.
