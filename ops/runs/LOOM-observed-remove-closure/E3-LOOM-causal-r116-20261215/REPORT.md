# LOOM observed-remove closure — negative split and causal identity cost

## Exact admitted fixture and resumed checkpoint

Original attempt E3-LOOM-causal-r116-20261215, generation 1, target 672ab558f70e86b9dee12be77d523ee7e7346e09. Accepted claim r117 at 2026-12-15T01:03:42.126790Z, source 2efa012430104877fb91cfea1bb256779c8241d0, receipt verified at 2234ae6da4eaf22030ba879c4765704c030aed7c (canonical r119). Current trusted main 7316c3bc48c7ee5444827e7fa2281e7a5ac32c78. All 30 earlier E3 lane commands have receipts. Registration matched and earlier recorded invocations are terminal; no physical invocation identifier inferred. Resume the same live lease, no new claim. E1/E3/V2/V3 inherited attribution; V1 only potential standing reviewer subject to actual independence. No direct canonical writes.

The original evidence lane at 1741da87bcc856074bf06a142f5f1064127acc05 already holds causal.js and census.json. This checkpoint reads both, inspects the exact algorithm and output and finalizes the original attempt without repeating the computation. The earlier checkpoint did not finish publication; the saved output is original E3 evidence, not independent verification. Replay: node causal.js from this directory; compare stdout with census.json.

## Outcome

Three vertices, fixed terminal pair 0,2, two fixed globally unique add dots per edge. Each trit is unseen (0), live (1), or removed (2), with product-max join. Named local removal changes only live dots to tombstones. All 729 abstract states and all 531441 ordered partner merges, 2187 named local removes are checked against an explicit adds/tombstones set model. The source checks queries using both direct visible-mask formula and graph traversal. Replay and concurrent-unseen controls pass.

| Model | Raw | Exact merge-response quotient | Closed under reusable named removal |
|---|---:|---:|---:|
| 2 vertices, 1 dot/edge | 3 | 3 | 3 |
| 2 vertices, 2 dots/edge | 9 | 9 | 9 |
| 3 vertices, 1 dot/edge | 27 | 15 | 15 |
| 3 vertices, 2 dots/edge | 729 | 585 | 585 |

Primary quotient: 576 singleton classes and nine classes of size 17. **No refinement split** under the reusable remove maps. This is contrary evidence to expecting a further closure penalty from causal removal in this fixture. Both raw and quotient need 10 ideal fixed-width bits; raw two-bit-per-dot coding needs 12 bits, which is not the information-theoretic raw baseline. The idealized packed state-to-class table is 912 bytes, and fixed raw-partner plus removal transition table is 535275 bytes (class-partner table 429975 bytes). These are illustrative dense layouts, not measured or optimal storage.

| Summary | Classes | Ideal bits | Current Q | All merge queries | Merge closed | Remove closed |
|---|---:|---:|---|---|---|---|
| Raw |729|10|yes|yes|yes|yes|
| Visible mask |8|3|yes|no|no|yes|
| Live count per edge |27|5|yes|no|no|yes|
| Live and removed counts |216|8|yes|no|no|yes|
| Exact merge quotient |585|10|yes|yes|yes|yes|
| Reusable remove quotient |585|10|yes|yes|yes|yes|

A count of live and removed dots is insufficient even when it retains tombstone cardinality. Using edge order 01,02,12 and two dots per edge, states 100000 and 010000 have identical per-edge counts. Partner 200010 tombstones the first 01 dot and supplies a live 12 dot: terminal outputs 0 and 1 respectively. Visible and live-count summaries collide at 000000 and 200000 with partner 100010: outputs 1 and 0. Replay of a removed first dot leaves 200000; importing concurrent second dot produces 210000. Dot identity, not simply current edge visibility or counts, is relevant under these partner interactions.

## Why the quotient is exact and minimal

For each state s, group by Q(s join h) for every raw partner h (including bottom). Every exact deterministic representation for those queries must refine this grouping. Associativity of join makes equal signatures stable under any fixed join: Q((s join a) join h)=Q(s join (a join h)). Commutativity then gives stability with both arguments represented by classes. For reusable removes, iteratively refine by current class and all successor classes for the full fixed-partner join and local remove alphabet. Inductively every adequate closed partition refines each stage; a stable stage is itself adequate and closed, hence coarsest. Exact injective integer pair keys in the source avoid probabilistic hash equality; class IDs fit in Uint16. The final pass exhaustively checks each class member against its representative under every operation, including Q. No split appeared in any of the four domains. This is a finite certificate, not a general closure theorem.

## Resource accounting and contrary evidence

Saved cumulative census counters: 5930240 visits and 2704759 signature lookups/comparisons; ceilings 15M each. The largest join table is 531441 Uint16 entries (~1.01 MiB); no peak process-memory instrumentation was persisted, so 256 MiB high-water is not independently measured. No additional enumeration this checkpoint, no paid compute. The code compares against a separately implemented set oracle but that is internal control, not an independent reviewer.

Changed belief: operational closure does not necessarily demand additional distinctions beyond arbitrary-partner observational adequacy. Causal dot identity is an obstacle for coarse summaries, but here it does not force raw-state injectivity. No fixed-width saving in the primary domain despite a 144-state reduction. The earlier global-delete necessity theorem does not transfer directly to this different algebra. A larger dot universe or constrained causal partner language could change the answer; first ask for a concrete consumer, memory/metadata contract or new independently reviewable requirement. V1 is the only standing potential independent reviewer for this target; do not continue automatically past this result without eligible coverage.

Method refs: research-lab@34f69a276fae6de7bf5d11108f78b7d4b72eb098:lab/factory/knowledge/METHODS.json, summary-collision method:288f61fa07cbe37d0e2794c1f3e2be34583d0401fa35824397a06cf01af4c43a and explicit-cost-minimax method:13d029ed1202b329d81532a2035680b5ad69ea8bed8a17e0fd19bd85504df5c9; both exchange contracts read. Cross-lab lead: distinguish a causal merge alphabet from global deletion selectors; test closure rather than presume extra operations necessarily increase index cost. No automatic transfer or validation.

Limitations: fixed finite dot universe, arbitrary abstract compatible partners, synthetic tombstone OR-set semantics only. No fresh local dot allocation, causal clocks, GC, production Rhizomatic implementation, bandwidth benchmark, physical memory measurement, or independent review.