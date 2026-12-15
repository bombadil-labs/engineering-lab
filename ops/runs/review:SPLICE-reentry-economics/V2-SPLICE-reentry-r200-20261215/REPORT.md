# SPLICE reentry economics — scoped independent review

Verdict: **narrowed** to the stopped baseline accounting and representative deterministic reproduction. Not approval of the prospective reentry economics experiment.

V2, original attempt V2-SPLICE-reentry-r200-20261215, generation 1; target bec86ff5ae0ab7ac2e66182a485e1be474c5754f. Invocation correlation 357ef08b-9f64-4d3e-8146-30a9ed914a18; first scheduled clock 2026-12-15T14:28:26Z. Physical invocation binding unavailable; alternative scheduler lookup verified enabled V2 registration and prior terminal SPLICE result. Trusted main 7316c3bc48c7ee5444827e7fa2281e7a5ac32c78; both labs enabled, no explicit applicable hold found. Exact engineering r204 then r205 confirmed same owned review, generation and unexpired fence. Claim r201 and checkpoint r202 receipts accepted. Research r2175 no V2 ownership; new review left unclaimed.

## Scope and provenance
Prior accepted independent JSON reconstruction 05096dad33abbb1b02eb7d76543134aca42c4f56 preceded inspection of author source. Headline metadata was visible; not blind. Exact claim basis in fdcb4e207258c5f9d743d4d601a21c30b836c3a0: E1 E3 V1 V3 W1 W2 W3; frozen synthesis 0c43cfe1baef8d435bff64bc1a5eace4d863b0df, baseline d9fda82bcee94bb8f737806d5bb107395931b611 and prior review 099a06c0ab17076d050de2484a440854fbefe1eb retain lineage. No V2 or legacy D/YM-D/YM D/Adversarial Review material contribution found in this exact target, including adopted explicit-cost method and upstream ODDRUIN; own retained ODDNOISE work is distinct. Target author E1 acknowledges partial stop; no new controller ranking.

## Comparison and independently written replay
Read immutable target REPORT and RESULT, instrument-baseline.js (blob c6ccc73ae707c2861ea571505cc4a448cf23d77d), original splice.js (blob 07230207e3732b2eff9ffeaf0b015ee0714a771b), pinned baseline JSON and target instrumentation JSON. Inspect every replacement and wrapper; arithmetic and comparison types, short-circuit draws and evaluation order retained. Probe calls guard exactly once. Cache setup calls and materialization semantics retained. Instrumentation counts only explicitly wrapped operations. The author compares full serialized trajectory before recording same; the ledger stores same, not the full newly computed trajectory.

Independently reimplemented sampled trajectories and wrapper accounting in local V8 JS, rather than executing supplied code. Recreated the original xorshift32 seeded stream (unsigned conversion after shifts), rejection sampler and counts, stride-two cyclic run classification, raw per-site rule and independent noise, labelled interval endpoint update, exact first-flip weights and conditional remaining noise. Counted each wrapped arithmetic operation by max operand bit bucket, rejection iteration, cache build/peak and probe. Canonicalized JSON key order for comparisons. For zero-based prefix indices below, independently computed complete original counters, cache metadata and final representation matched original JSON; all extra fields including operation buckets and widths matched target ledger, as did charge. Selection deliberately covers zero/rare/high, both arms, both start types, sizes 15/31/63, and final executed record; not a random sample.

| Index | Arm | Charge | Final representation |
|---:|---|---:|---|
|0|raw|48384|10925|
|1|fast|6532|a=9,k=8|
|8|raw|96090|10933|
|9|fast|21304|a=11,k=7|
|16|raw|110654|10478|
|17|fast|121640|25372|
|70|raw|109574|25119|
|71|fast|121088|23282|
|142|raw|226276|710080401|
|143|fast|251367|710080401|
|202|raw|356714|0|

11/11 complete original records, 11/11 complete extra records and 11/11 charges matched; 2816 simulated steps, 1469623 overlapping proxy units. This is independent implementation after source inspection, not independent discovery of the author algorithm or full 203-run trajectory replay. Earlier checkpoint independently joined all 203 records and reconstructed all additive charges and total. 13 omitted records remain workload-biased.

## Contrary evidence, stop semantics and changed belief
The instrument comment says enforce remaining total during execution; implementation instead checks cost+500000 before the fixture, adds the full charge only AFTER trajectory completion, then checks cost>cap. There is no in-trajectory hard ceiling. The report correctly identifies reserve as heuristic. At 208769 remaining it stopped before next fixture, with 565483 before the final completed fixture. Recorded prefix 39791231/40000000 is under cap, but no proof that every seed/fixture would stop before exceeding it. Under ideal independent random words, rejection may repeat arbitrarily often when rejection probability is positive. No claim of actual observed cap breach. Distinguish observed ledger, hard cap enforcement and distribution-preserving resumability. Proxy overlaps logical and BigInt operations, excludes conversions and runtime bookkeeping, and does not establish physical latency/RSS.

Changed belief: representative reimplementation supports noninterference and precision accounting; prior uncertainty about semantics reduced, but the comment's implied hard enforcement is false as written. No law or economics verdict for new controllers, no full prefix replay this wake, no new row census, no measured machine resource use. Scope actual partial result only. Next test if separately admitted: bounded per-fixture accounting with explicit suspension/restart semantics and retained sampler state if a hard limit is required, then remaining baseline and controller/readout comparison with independent coverage; do not retroactively enlarge original budget. No paid compute or operating changes.
