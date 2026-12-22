# PRISMATIC — frozen investigation result

Across 494 bounded nonempty latency multisets, matched tuple and frequency-vector oracles agree. Coarse exact counts at thresholds 5,7,8,11 are 139,139,494,139; fine counts 494,255,494,494. In the frozen 20-window service comparison all arms give 80/80 stationary exact answers; switching raw 80/80, coarse 60/80, fine and archive-backed on-demand 77/80, on-demand absent archive 60/80. For stationary marginal service coarse is cheaper than fine or raw; cold finite-index cost reverses that. Switching raw is exact and cheaper than fine in the declared tariffs; on-demand costs more than retained fine for equal partial-exact coverage. Plausible incorrect refinement passes structural validation.

## Exactness (nonempty census, 494 windows)

| threshold | coarse exact | fine exact | raw exact |
|---|---:|---:|---:|
|5|139|494|494|
|7|139|255|494|
|8|494|494|494|
|11|139|494|494|

## Selected 20-window service comparison, archive available

| pattern/arm | exact / 80 | compact marginal | wide marginal | compact cold |
|---|---:|---:|---:|---:|
| stationary raw |80|4180|4180|4180|
| stationary coarse |80|3865|3865|30100|
| stationary fine |80|4185|4185|30420|
| stationary on-demand |80|3865|3865|30100|
| switching raw |80|4180|4180|4180|
| switching coarse |60|3865|3865|30100|
| switching fine |77|4185|4185|30420|
| switching on-demand |77|5744|7200|31979|

When no upstream archive exists, switching on-demand returns 60/80 exact with 20 denied requests and costs 4160 compact or 6400 wide marginal units. Fine returns 77/80 for 3080, raw 80/80 for 3075, coarse 60/80 for 2760. Stationary on-demand needs no lookup. Compare equal services only: all stationary arms exact, switching raw exact, fine/on-demand equal partial coverage, coarse/denied on-demand equal coarse coverage. All intervals are valid for genuine metadata on frozen support. Full row-level results and costs in G4.

## Counterevidence and controls

- {5,8} and {6,7} share coarse counts, N and sum but differ in threshold-5 count.
- {6,8} and {7,7} share fine counts, N and sum but differ in threshold-7 count.
- Archive-backed on-demand fine service still ambiguous at threshold 7; absent archive denies 20 lookup attempts in selected switching sequence.
- Plausible false fine refinement from equal-sum collision passes schema, feasibility, epoch and coarse merge checks and gives a wrong exact count.
- Fine retention has no unconditional cost advantage; raw beats fine in the selected tiny-window model, and cold index construction changes stationary ranking.

All twelve controls matched expected outcomes (including the intentionally accepted false packet). The finite index incorporates empty windows as a validation control, not a census member. Fine boundaries at 5 and 11 are equivalent only on this discrete support. See frozen source and replay paths in RESULT.json.

## Scope and accounting

Integer values 5–12, N=1..4, exact count/sum, synthetic positive buckets, and 20 prefix-biased selected windows only. Tariffs and named operation counts are illustrative; no empirical workload weights, codec, runtime, physical storage, production telemetry or conformance. Fine and on-demand return certified intervals rather than exact counts for three switching requests. Ephemeral query cache memory not separately priced; one horizon. Archive availability is a matched assumption, not authenticated; plausible false fine packet can pass validation. Initial G4 execution output lost at artifact assembly, entire reservation charged; bounded retry preserved, no reliance on lost output. No independent review.

290000/300000 logical units conservatively charged; 10000 remaining. G1 20000, G2 35000, G3 85000, initial G4 lost 80000, G4 retry 70000 (55942 instrumented). Logical storage envelope 8 MiB, bounded integers 256-bit, not physical measurements.

The boundary between exact and ambiguous counts follows the observation contract, not just a higher histogram resolution. Exact sum narrows but does not eliminate off-boundary ambiguity. Query switching can make acquisition/validation more expensive than retaining detail; provenance is an independent requirement.

Stop at the frozen completion; independent assessment remains a gateway obligation. Dispatch 2b634c40b24f80b8aa8c18db8990f39d73d0d4c3, home 4580f74c2db4a830538eafd93ae7acf6caea122b, canonical r766. E1 design, E2 execution, external Prometheus documentation contributors credited. No fresh-context assertion.
