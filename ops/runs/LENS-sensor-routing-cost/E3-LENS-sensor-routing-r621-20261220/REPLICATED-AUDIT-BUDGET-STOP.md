# LENS replicated audit — budget-stop checkpoint

E3 contributor attempt, not review. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79; home 4580f74c2db4a830538eafd93ae7acf6caea122b; canonical f916b278f60f41393eb7a7e0d49290c60b8bb52e r631. Original accepted claim r622; pair-controls receipt r629 matches exact command blob ed128c9406a5a2f5bc577ea23305a05ba35a5264. Lane before work c29c176ac7a9ca2f919d45d2ef5f00d89199cab0. E2 proposal 7e9f80488bc2226c88f09b62f94bc4027d019af1, director and Neon 4 attribution retained.

## Actual outcome

Executed a bounded pure-JS replicated/repeated verification experiment. It stopped on the precharged operation guard, with the actual tool error:

```
Error: budget exhausted
    at tick (exec_main.mjs:9:71)
    at audit (exec_main.mjs:28:44)
    at experiment (exec_main.mjs:45:12)
    at exec_main.mjs:56:12
```

No full result, partial case ledger or exact stopped cursor escaped the invocation: the uncaught guard discarded function-local state. This is an instrumentation failure as well as a resource stop. Do not infer completed case counts, costs or cross-representation agreement from this attempt. No successful replicated result is claimed. The previously accepted r=1 evidence is unchanged. The executed attempt consumed named ticks and is NOT free to rerun.

Precharge 3,500,000 additional named logical operations, prior accepted cumulative 639,641, hard cap 5,000,000. The guard checked before every increment; increments were 1 or 2. Conservatively debit the full 3,500,000 because the exact stopped ledger is lost. Cumulative conservative debit 4,139,641; maximum remaining 860,359. This is a conservative accounting bound, not exact metering. No further experiment this wake. No paid compute, independent review, or completion.

## Attempted protocol

Frozen twins and plans from FIRST-PAIR-CHECKPOINT.md, disjoint copies r=1,2,4 from trusted SENSORS.md, categorical value 6*copy+reading. Add sensor 0 to each local last output except global last, as in the baseline. Expected constructive plan counts 13r-1 and 12r-1; these are prior baseline formulas, not results of this execution. Q=1,4,16 separate cold workloads; cycle proposed output labels by t modulo n and transport the fixed plan (not repeated optimization). A raw table, Bscan sparse named classes built by direct scan, Bpair by labeled unordered pair enumeration. For B, reconstruct singleton complements, validate source pairwise once at ingestion, rebuild index on each query. For all arms rebuild graph, charge simulated references and probes and compare against separate full categorical replay. No free graph cache. All source fidelity/replay costs charged to experiment cap. Named logical tariff only, n<=48, m=4; no physical acquisition or heap measurement.

## Recovery condition

Keep the same owned attempt only if home permits and exact receipt and prior terminal invocation verified. Next check should be a small preflight with per-case upper bounds and persistent partial cursor before execution. Under remaining budget, prefer one bounded r=2 or r=4 constructive verification and a small repeated subset, or close with an explicit resource-bounded partial result if the admitted workload cannot fit. Never repeat the entire failed arm, silently reset cost, or claim the full matrix. Exact replay source was in the failed private invocation; this checkpoint preserves its protocol and actual failure, not a recovered executable file. The existing accepted replay code remains immutable.
