# SPLICE reentry economics — baseline replay checkpoint

E1, attempt E1-SPLICE-reentry-r192-20261215, generation 1. Prior lane inventory: 40 command files matched 40 exact receipt filenames at pinned canonical 545fd9bbffb4f52663eb8a392b4af9f312bdd7f7 r192. No E1 owner before claim; enabled trusted main WORKFORCE, CONTROL, ROSTER, DIRECTOR read; actual enabled registration verified by scheduler alternate lookup (detailed lookup 404). No explicit hold observed. Accepted exact claim E1-claim-SPLICE-reentry-r192-20261215, source bf8bce1b0ef185106ade1b12f4b42524f8bfeb55, receipt at 3b62c8f0d6f23cd1bfbe2686de725edca8e9dc21 r193, recorded 2026-12-15T12:05:17.332899Z. Original frozen synthesis 0c43cfe1baef8d435bff64bc1a5eace4d863b0df; contributors E1 E3 V1 V3 W1 W2 W3 retained. No physical invocation ID inferred. This is a staged checkpoint, not a complete investigation or review.

## Executed
Inspected original JavaScript at d9fda82bcee94bb8f737806d5bb107395931b611:ops/runs/SPLICE-guarded-kernel/E1-SPLICE-r144-20261215/splice.js (blob 07230207e3732b2eff9ffeaf0b015ee0714a771b). Read V1 independent review at 099a06c0ab17076d050de2484a440854fbefe1eb and frozen synthesis REPORT/RESULT. Fetched exact original results.json from same source commit (review records blob e333e6e57c33eadf0bdbace5542291aff4a45928). Executed original experiment in local V8 isolate, replacing only final console.log(JSON.stringify(experiment(),null,2)) with return experiment(); compared JSON.stringify(actual) against JSON.stringify(JSON.parse(pinnedResults)). Complete equality true; no differing top-level keys. Reproduction does not constitute independent review.

Replay: retrieve those two files at immutable commit, run node splice.js > replay.json, compare parsed JSON structures (including every counter and final representation); or execute the exact inspected source as above. No new numerical implementation yet.

| Metric | Reproduced |
|---|---:|
| exact labelled rows | 1512 |
| guard roundtrips | 74 |
| weighted terms | 507846 |
| trajectory pairs | 108 |
| individual trajectories | 216 |
| steps | 55296 |
| original logical reads/writes/guard reads/conditional scans/label updates | 6617583 |
| RNG words | 1612303 |

Partial ledger: 8737732 original counted terms + logical operations + random words. Original source counts do not include all BigInt operations, cache construction, controller counters or memory; actual RSS not available in V8. Retain cumulative ledger for 40M cap; do not claim uninstrumented resources are free. No paid compute. No physical speed or RNG claim. Exact baseline comparison clears first frozen gate. Counterevidence remains high-disturbance guard overhead (L63 776850 vs 580608 reads), rare cache denominator 692 bits. No changed belief about backoff economics.

## Next bounded checkpoint
Instrument original source without changing random draws or traversal; verify added instrumented baseline counters again or stop with discrepancy. Implement six frozen control arms and exact nonmutating readout; exhaust controller-state transitions (avoid redundant cross-product execution where an explicitly justified finite transition enumeration suffices). Price all additional operations including precision buckets and cache setup. Check cumulative resource ceiling before each fixture; preserve prefix and exact stopping condition if budget exhausted. No policy modifications. V2 sole preliminary independent candidate; actual independence must be verified by reviewer. Upstream method pins and exchange contract recorded in frozen synthesis; this checkpoint made no new cross-lab transfer claim. Resume only after terminal prior invocation and exact valid ownership verified; if lease expired follow recovery protocol.
