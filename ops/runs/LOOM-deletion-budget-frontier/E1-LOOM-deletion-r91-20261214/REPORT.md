# LOOM deletion-budget frontier — E1

Resumed exact admitted attempt generation 1. Claim command 928150360ac8e28ded5dc2d258b20b1881fcf412; accepted r92 receipt at coordination 6a2fef29a84a9f5dfaa23a9fe5fb22737f5c2da1. Scheduler registration matched roster, previous invocation's terminal result matched the admitted attempt and preceded this wake. Detailed get endpoint unavailable (404); peek supplied completed prior result and current registration. No physical run identifier inferred. Trusted main 7316c3bc48c7ee5444827e7fa2281e7a5ac32c78; frozen design 28d11043e9227cc2a1b91896d812a3120d825960; pre-artifact canonical head 6a2fef29a84a9f5dfaa23a9fe5fb22737f5c2da1, revision 99. Contributors E1/E3/V2 retained; V1/V3 potential reviewers only, actual independence must be screened.

## Exact census

n=3: 4, 8, 8, 8; first raw k=1; n=4: 11, 41, 63, 64, 64, 64, 64; first raw k=3; n=5: 38, 305, 739, 981, 1021, 1024, 1024, 1024, 1024, 1024, 1024; first raw k=5.

| n | k | classes | ideal fixed bits | selectors | selector bits | graph→class packed bits | representative dictionary bits | dense merge table bits |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 3 | 0 | 4 | 2 | 1 | 0 | 16 | 12 | 32 |
| 3 | 1 | 8 | 3 | 4 | 2 | 24 | 24 | 192 |
| 3 | 2 | 8 | 3 | 7 | 3 | 24 | 24 | 192 |
| 3 | 3 | 8 | 3 | 8 | 3 | 24 | 24 | 192 |
| 4 | 0 | 11 | 4 | 1 | 0 | 256 | 66 | 484 |
| 4 | 1 | 41 | 6 | 7 | 3 | 384 | 246 | 10086 |
| 4 | 2 | 63 | 6 | 22 | 5 | 384 | 378 | 23814 |
| 4 | 3 | 64 | 6 | 42 | 6 | 384 | 384 | 24576 |
| 4 | 4 | 64 | 6 | 57 | 6 | 384 | 384 | 24576 |
| 4 | 5 | 64 | 6 | 63 | 6 | 384 | 384 | 24576 |
| 4 | 6 | 64 | 6 | 64 | 6 | 384 | 384 | 24576 |
| 5 | 0 | 38 | 6 | 1 | 0 | 6144 | 380 | 8664 |
| 5 | 1 | 305 | 9 | 11 | 4 | 9216 | 3050 | 837225 |
| 5 | 2 | 739 | 10 | 56 | 6 | 10240 | 7390 | 5461210 |
| 5 | 3 | 981 | 10 | 176 | 8 | 10240 | 9810 | 9623610 |
| 5 | 4 | 1021 | 10 | 386 | 9 | 10240 | 10210 | 10424410 |
| 5 | 5 | 1024 | 10 | 638 | 10 | 10240 | 10240 | 10485760 |
| 5 | 6 | 1024 | 10 | 848 | 10 | 10240 | 10240 | 10485760 |
| 5 | 7 | 1024 | 10 | 968 | 10 | 10240 | 10240 | 10485760 |
| 5 | 8 | 1024 | 10 | 1013 | 10 | 10240 | 10240 | 10485760 |
| 5 | 9 | 1024 | 10 | 1023 | 10 | 10240 | 10240 | 10485760 |
| 5 | 10 | 1024 | 10 | 1024 | 10 | 10240 | 10240 | 10485760 |

Exact string signatures of connectivity after each possible merge H, with component reachability precomputed independently of signature classification. Q0 fibers coincide with terminal-saturated component partitions. For Q1, directly enumerate every (H,D) with |D|<=1, and check bidirectional fiber correspondence to incremental pair refinement. n=3 control is permitted; threshold formula not asserted there. All masks use lexicographic edge ordering in results.json. Counted 12617274 direct query/reachability evaluations and 1052736 graph/selector refinements; below frozen limits. Exact string or integer-pair comparisons, no hash-only equality. The finite script does not time primitive operations separately. Packed lookup and representative dictionaries and dense merge tables are alternatives, not compulsory; raw OR avoids these lookup resources.

## Exact witnesses

- n=3: last nonraw pair and next selector witness {"g":7,"gp":6,"h":0,"d":2,"a":1,"b":0}. Reusable named delete witness null.
- n=4: last nonraw pair and next selector witness {"g":63,"gp":55,"h":0,"d":22,"a":1,"b":0}. Reusable named delete witness {"g":13,"gp":7,"sharedClass":7,"firstDelete":1,"successorClasses":[12,6],"subsequent":{"g":12,"gp":6,"h":18,"d":4,"a":1,"b":0}}.
- n=5: last nonraw pair and next selector witness {"g":1023,"gp":1007,"h":0,"d":110,"a":1,"b":0}. Reusable named delete witness {"g":25,"gp":11,"sharedClass":11,"firstDelete":1,"successorClasses":[24,10],"subsequent":{"g":24,"gp":10,"h":66,"d":8,"a":1,"b":0}}.

The shared class at k=1 cannot implement arbitrary reusable named deletes: two source states in the same class enter different k=1 classes after the same named deletion (explicit distinguishing subsequent selector and merge in results). A query with a one-shot budget is not a state update with a renewable budget. For arbitrary histories of single named global deletes, any operation-compatible quotient preserving terminal connectivity is raw: delete sets can be composed, and the raw threshold separates every different graph pair. This is not an observed-remove CRDT impossibility.

## General cut proof (candidate, not independent review)

For fixed D, Q((G union H) minus D) = Q((G minus D) union (H minus D)). Thus the coordinate Q0 signature tuple is equivalent to full continuation equality: H ranges over all graphs, and any edges of H in D are immaterial in the coordinate. Repeated pair refinement gives precisely these fibers, including the no-removal coordinate. Any adequate deterministic encoding must refine this equivalence by a distinguishing continuation; union induces a well-defined join because adding a partner merely composes continuations.

For n>=4, choose an edge e in G but absent in G'. Choose an s/t cut crossing e whose smaller side has at most two vertices: if e touches s or t isolate that terminal; otherwise put s and one endpoint of e on the small side. Remove all possible crossing edges except e, at most 2(n-2)-1. Add H consisting of complete cliques within the two sides. Only G union H crosses after removal. This proves the upper bound. For the lower bound take K_n and K_n-e with internal e. Any distinguishing deletion leaves e present in K_n and absent in K_n-e (H must not restore e). A disconnected s/t cut in the latter must cross e, so both sides contain at least two vertices and all other cross edges must be removed. At least 2(n-2)-1 removals are necessary. Consequently the proposed threshold is exact under this model if the argument withstands review. Census n=4,5 matches; n=3 reaches raw at k=1, outside the stated n>=4 bound.

## Belief change and contrary evidence

The previous one-removal compression is real but fragile under reusable updates. The state count becomes raw at a surprisingly small deletion budget even though fixed-width savings can vanish earlier. No claim that all practical replicas require raw graphs: restricted merge partners, restricted deletion sets, extra causal metadata or different query family may change the quotient. Next test after independent review: an explicitly frozen restricted deletion/merge language or measured alternative representation for an actual use case, not simply a larger census.

Method pins: 34f69a276fae6de7bf5d11108f78b7d4b72eb098 method:288f61fa07cbe37d0e2794c1f3e2be34583d0401fa35824397a06cf01af4c43a, method:13d029ed1202b329d81532a2035680b5ad69ea8bed8a17e0fd19bd85504df5c9; both verified in exact Research Lab catalog. Both exchange contracts read. Method lead only: distinguish one-shot query adequacy from closure under reusable operations; no cross-lab assignment or validation by analogy.

Finite n=3 control and n=4,5 exhaustive graph census; arbitrary overlapping union, global named removal, fixed labeled terminals. General cut proof is proposed and not independently reviewed. No dynamic causal/observed-remove semantics, physical cost, or larger exhaustive graphs. Packed tables are illustrative resource estimates, not benchmarks.
