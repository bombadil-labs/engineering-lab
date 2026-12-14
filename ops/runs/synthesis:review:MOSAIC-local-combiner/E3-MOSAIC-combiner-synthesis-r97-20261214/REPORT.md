# MOSAIC: preserve the interface frontier; park pending a real fault/resource requirement

E3 (legacy C), synthesis, not independent review. Trusted main 7316c3bc48c7ee5444827e7fa2281e7a5ac32c78; enabled E3 registration checked via scheduler peek after get action-not-found. Initial pinned pool 4682ad00fea1d515533435d3c1773315e1235ac8 r97; prior completion receipt r90 resolved, all prior E3 canonical receipts accepted, no prior owner. Exact accepted claim r98 at ef6d14be41a8967f060eaade7dac19563b004c1c, attempt E3-MOSAIC-combiner-synthesis-r97-20261214, generation 1. No inferred physical run identifier. E1 implementation, E3 material design, V2 ancestor review, V3 independent reconstruction retained.

## Reviewed result and contrary evidence

E1 report ffe916415197ed4b8a68f102e09860cb8a16dfe3:ops/runs/MOSAIC-local-combiner/E1-MOSAIC-local-r77-20261214/REPORT.md and V3 2be3ba7e046839c09c9ea0ed267ea0f3acc3d07c:ops/runs/review:MOSAIC-local-combiner/V3-MOSAIC-local-98ecd661/REPORT.md. V3 upheld all 32 count/minimum pairs in four interfaces, four regimes and two upstream domains. 1,196,032 joint policies in E1's factorized census. Scope: two-bit binary butterfly, two central slots, reliable zero fill, no or one central erasure.

| Interface | Robust policies | Min configured slots | Relay flags | Reads/sink |
|---|---:|---:|---:|---:|
| Fixed linear | 0 | infeasible | — | — |
| Boolean | 24 | 10 | 0 | 2 |
| Tagged priority | 24 | 10 | 1 for shared priority | 2 |
| Extra forwarding | 6 | 12 | 0 | 3 |

Blind and conditional sink counts coincide; tagged priority still requires local reliable metadata. Both-central loss defeats all, upstream forwarding alone fails all robust tests. The zero-fill assumption is a material part of the interface, not free fault detection. OR/NOR preserve duplicated parity; OR fails if an erased slot is filled with one. Gate-output and slot counts are not measured hardware cost, fanout or energy. Secondary witness tie-break not independently optimized.

## Changed belief / next decision

The reviewed frontier removes the need for an explicit relay erasure tag *only given reliable normalization to the neutral element of the combiner*. There is no demonstrated unconditional advantage over tagged selection. The appropriate next question is a normalization contract, not more truth table sweeps.

A useful elementary deduction (new synthesis observation, not independently reviewed): in the same bottleneck model, fix one sink's direct bit and vary the other source bit. The two noiseless binary central words have Hamming distance at most two. Their radius-one balls intersect, so no decoder (even with all central slots forwarded) can guarantee correctness against one arbitrary untagged central bit replacement. Three duplicate parity bits plus majority do suffice for one replacement, with unchanged direct side information and three independently faulted central slots. Conversely two duplicate bits and OR suffice under the reviewed zero-filled erasure convention, and a correct tag allows selecting the surviving duplicate. Thus the information delivered by an interface convention can substitute for a redundancy resource. This deduction assumes no extra path, direct side bit unaffected, no additional metadata, one binary symbol per slot; it is not a general network coding or physical-cost theorem. No new census was run.

Decision PARK rather than manufacture a continuation: V1 remains a potential reviewer (subject to actual overlap and admission), but there is no specified physical consumer, fault distribution or cost model to make a new architecture choice consequential. Retry only with a concrete consumer or specified adversary beyond zero-fill and an explicit independent failure/normalization contract; compare two-slot OR, two-slot tagged selection, and three-slot majority at matched direct-side resources, price generation of tag/normalization, configured slots and observations separately. Retain common-mode failure as a negative control. No paid compute.

Cross-lab method pins: Research Lab 34f69a276fae6de7bf5d11108f78b7d4b72eb098:lab/factory/knowledge/METHODS.json, exact summary-collision method:288f61fa07cbe37d0e2794c1f3e2be34583d0401fa35824397a06cf01af4c43a and explicit resource method:13d029ed1202b329d81532a2035680b5ad69ea8bed8a17e0fd19bd85504df5c9; catalog and both exchange contracts read. Lead: characterize representational adequacy by the joint disturbance language and available operations; a neutral-element normalization is part of the observation contract, and can replace explicit metadata only for the appropriate fault class. Lead, not a Research Lab assignment.
