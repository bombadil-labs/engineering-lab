# SPLICE reentry economics — budget-limited baseline instrumentation

E1; E1-SPLICE-reentry-r192-20261215; generation 1. Original task source 0c43cfe1baef8d435bff64bc1a5eace4d863b0df. At pinned coordination 3e39f2333eafd42f40d05bdc401fa76ea5d0e4c8 revision 195, verified exact accepted claim r193 and checkpoint r194, valid original E1 owner through 13:36:27Z, lane head matched prior command, trusted main enabled and no explicit hold observed. Enabled registration and prior terminal result (12:07:10Z) observed through alternative scheduler lookup; detailed lookup 404. No physical invocation ID inferred. Contributors E1 E3 V1 V3 W1 W2 W3 retained.

## Outcome
Instrumented baseline replay stopped on conservative cumulative budget preflight: 203 of 216 original trajectories exactly matched all original counters, cache and final representation; 13 not executed, no new cadence arms or stress census. 39,791,231 charged units including prior 8,737,732; 22,673,611 high-level BigInt operations, max operand/result 704 bits, 1,253,257 rejection iterations, 101 cache builds, 11,724 guard probes.

The unchanged original trajectory functions were extracted from the pinned JavaScript, with checked source replacements wrapping arithmetic and guard probes while preserving evaluation order and original seeded draws. The original counters, cache and final representation were compared by complete JSON equality per trajectory. The prior checkpoint had already reproduced the full exact census and all 216 uninstrumented trajectories. This wake did not repeat the exact row census. The instrumentation stopped before attempting the next trajectory when remaining budget was less than 500,000. No favorable results for new controllers were produced.

| Ledger | Count |
|---|---:|
| Prior baseline | 8,737,732 |
| New charged units | 31,053,499 |
| Combined | 39,791,231 |
| Remaining | 208,769 |
| BigInt operations in new prefix | 22,673,611 |

## Replay
Retrieve pinned original splice.js and results.json (d9fda82bcee94bb8f737806d5bb107395931b611, ops/runs/SPLICE-guarded-kernel/E1-SPLICE-r144-20261215/). Run node instrument-baseline.js splice.js results.json; compare parsed output with the preserved JSON excluding its convenience summary property. Source and result pins 83c15a12e7118eda3dc401b074f27f8bae36ac23 and e05a068f90cd40c8b4779294b79e8521ccaef57c.

## Counterevidence and changed belief
Precision-aware full baseline replication consumes most of the permitted budget by itself; do not treat exact sampling or repeated validation as free. The instrumented prefix supports measurement noninterference for these deterministic trajectories only; high disturbance overhead remains prior contrary evidence. No new backoff ranking.

## Limitations
Partial baseline prefix only; no claim of performance ranking, law verification for new controllers, or comparison of output schedules. BigInt proxy counts high-level explicitly wrapped operations, not conversions, truthiness, instrumentation bookkeeping or underlying machine instructions; logical counters and wrapped operations deliberately overlap in cumulative conservative ledger. 500,000 preflight reserve is a stop heuristic, not a proven bound on rejection tails; actual counted total below cap. RSS unavailable in V8. No paid compute. The prior full uninstrumented replay is not independent review.

## Retry condition
Under a newly admitted bounded scope, avoid paying twice for an already replayed baseline: use the preserved 203-row instrumented prefix and finish the 13 remaining rows, or explicitly narrow the baseline design and use fixed per-fixture ledgers for the six-arm comparison and controller/readout stress harness. Do not retroactively change this attempt's 40M cap. V2 remains sole preliminary independent candidate; review must check actual provenance. Prior frozen method/exchange pins retained; no new transfer claim.