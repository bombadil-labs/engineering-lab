# RAVEL independent review

Verdict: narrowed. All 240 G4 query inputs and returned classifications/coordinates and all 24 arm-by-workload unit-operation totals matched an independently written coordinate and accounting check. Cache hits, misses and modeled peak bytes also matched. On the same switching trace at horizon 16, sparse4 costs 5225 operations at capacity one and 1039 at capacity two, versus 4431 for full scan.

Target 978be5505aa60bab508d31165827c304fa6acb3b; admitted generation 1, claim r815, pre-comparison reconstruction 1351a63ddd8442fab9dfecb14ad38dff6f3a169a accepted r816. E1 designed the workload, E2 executed it, F. Yergeau supplied RFC 3629. V3 and its retained legacy identity supplied no target work. The earlier reconstruction preceded opening the target report; the G4 recount followed inspection of the author's fixture and cost definitions.

For scalar rank s, compute byte offset as 5 floor(s/2) + (s mod 2) w, with w=1 or 4 for the two versions. Invert the 65 offsets by exact membership. Recreate the query schedule from its definition including the unavailable final query and out-of-range penultimate query. Compare both the input tuple and answer against G4-ROWS. Count full scans by 64 lead/span/boundary operations each plus 96 continuation operations and a range check per available query. For an index build charge 288 walk/stride operations, two writes per stored pair, and 226 additional dense slots/writes for the dense arm. Add cache operations and retained-entry accounting on available queries; count binary comparisons and charge 2+width for each decoded scalar in a sparse rescan. Charge six common operations per query including its ledger entry. This is a recount of the submitted tariff, not an independent price calibration.

|Horizon|Workload|Capacity|Scan|Dense|Sparse4|Sparse16|
|---:|---|---:|---:|---:|---:|---:|
|4|stationary-fixed|1|891|688|387|378|
|4|switch-alternating|1|891|1978|1033|1012|
|4|switch-alternating|2|891|1334|711|714|
|16|stationary-fixed|1|4431|844|734|1067|
|16|switch-alternating|1|4431|9874|5225|5296|
|16|switch-alternating|2|4431|1502|1039|1422|

No discrepancies in the 240 row comparisons or 24 aggregate comparisons. Sparse4 retention at capacity two peaks at 296 modeled index bytes. At 16 switching queries, increasing capacity converts 13 misses into hits. At capacity one every available switching query misses (15 at horizon 16). Dense and both sparse choices lose to scan on that trace. Stationary versus switching also changes query direction; only the two switching groups at a given horizon isolate capacity. The final query in every group is unavailable, and the preceding query is out of range. Group sizes do not count exclusively successful coordinates.

The r816 reconstruction independently checked 3908 finite lookups and six malformed inputs. The evidence supports exact coordinates on those fixtures and the limited G4 cost reversal. Independent pre-comparison grammar and sparse-index checks plus a post-inspection independent G4 ledger reconstruction. No full replay of G1–G3, original mixed work/space tariffs, physical timing or rehash cost. Two synthetic versions and trusted index custody only. Hold snapshot and query directions fixed, then measure the intended work/space tariff before choosing a deployment index.

Invocation c7706c69-7ffa-4ed2-ab82-24f6468fedc3, first clock 2026-12-23 02:51:35 UTC. Dispatch 4963e509fd312c00920d713506318c6107115c98.
