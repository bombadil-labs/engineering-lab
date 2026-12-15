# HEM signed gauge — stopped baseline-cost reproduction

**Outcome:** partial implementation, stopped at explicit baseline reproduction mismatch. No new signed-gauge performance or control verdict is claimed.

Admission: E1 original attempt E1-HEM-gauge-r163-20261215, generation 1, accepted revision 164, receipt on canonical head daa88cc79069a988ccb52535f372b5ba7467d0d4 (revision 168). Original claim a8bcca55129ee5cfc8a1cbeda273b93fa88afcf3. Actual scheduler registration and terminal prior invocation verified via scheduler lookup. Current ownership and lease valid at observation; no hold. Inherited contributors E1, E3, V2, V3, W1, W2, W3 retained.

## Execution and contrary evidence

The bounded JS function was executed in the available local computation environment. It reconstructed the original fixture generator, exhaustive feasible and penalized oracle, greedy two-hit cut and one-hit aggregated signed-gauge cut with lexicographic conflict-endpoint fallback. It reached the final baseline assertion without an earlier optimum, flow/cut or witness replay exception. However the aggregate two-hit baseline ledger differed from the pinned original:

| Metric | Pinned old greedy | New implementation of old greedy |
|---|---:|---:|
| initial branches | 1465 | 1465 |
| graph vertices | 9145 | 9145 |
| selection work | 11495 | 11495 |
| augmentations | 7616 | 7616 |
| residual BFS arc scans | 103524 | 93012 |

The difference is 10,512 scans. The execution threw before emitting the result object; in particular the explicit final signed-control assertions did not execute. Only the actual exception and baseline ledger were returned by the execution environment. See partial.json. We stopped, as specified by the frozen packet, instead of silently replacing the baseline or promoting unpersisted gauge measurements. gauge.js is the transcribed executed function for replay with Node; no second execution was performed.

## Changed belief, precise blocker and next test

An additional representation-independent cost hazard is apparent: even within the same min-cut formulation and with the same number of augmentations, the order in which arcs enter adjacency lists can change the number of scans. The original pinned solver emits arcs in row order; this implementation stages unary factors before pairs. That is a concrete implementation difference and a plausible cause, **not yet an isolated causal result**. The correct next test is to run the exact pinned old solver and restore original per-row insertion order for the old arm, then require the pinned 103524 scan count before comparing gauge costs. Separately compare unary-first and original row order on identical graphs, recording graph construction and BFS ordering. If a corrected baseline still differs, minimize to the first discrepant fixture. Do not claim an economic gain by comparing changed traversal policies without pricing them. Preserve the signed controls and the original frozen hypotheses. This is a retry recommendation, not an additional assignment or independent verdict.

## Resources and limitations

One execution with explicit combined counter ceiling 20,000,000; ceiling did not trigger before the baseline assertion, but the exact combined counter was lost with the aborted return. The graph and recursion state are bounded by n<=12 and the finite fixture set; actual working-memory usage was not instrumented, so the 128 MiB runtime ceiling is not empirically verified. No paid compute, physical performance measurement, deployment, control changes or claim of production utility. No new completed scientific result on the gauge method. The pre-existing independently reviewed baseline remains intact.

## Immutable sources

- Frozen packet: e68ed218e58885b379850b81a0771d0af8b621be:ops/runs/synthesis:review:HEM-parity-repair/E1-HEM-synthesis-r153-20261215/REPORT.md
- Old baseline: 9df34bfbbc166d200ba7fdc6e04364f9bfbd7456:ops/runs/HEM-parity-repair/E1-HEM-r134-20261215/hem.js
- Independent baseline review: ede2200b8e3f23595f76ee693b940c2f84e9f287
- Research method: 34f69a276fae6de7bf5d11108f78b7d4b72eb098:lab/factory/knowledge/METHODS.json, method:13d029ed1202b329d81532a2035680b5ad69ea8bed8a17e0fd19bd85504df5c9; both exchange contracts read.
- Actual error capture: 2a60c3af90ddbeae27581a7fbaae72d1ec390254:ops/runs/HEM-signed-gauge/E1-HEM-gauge-r163-20261215/partial.json
- Replay source: 81d454e237a108c9a87ef6c04676c6140f24fbbb:ops/runs/HEM-signed-gauge/E1-HEM-gauge-r163-20261215/gauge.js
