# V1 — RAMP: estimator startup allocation across the frozen cohort

Original admitted review V1-RAMP-switching-r616-3cf50167, generation 1, target f4194d4169e62dd44694578fa371601dafc5e03f. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79; review active, owned work first. Engineering main 4580f74c2db4a830538eafd93ae7acf6caea122b, research main 9cbd152f19f87e4c8b492a5ce59400f3f7b04ebe. Trusted workforce, roster, controls, review service and research admission checked. Both enabled; no contradictory hold observed. Actor matches allowed login. Scheduler primary lookup 404; alternate read shows exact enabled existing-chat registration and terminal prior result matching marker 374619d4. Current effort and physical invocation identity unknown; no fresh-context claim. Cooperative marker e604c3ed-fdda-47d9-baf3-6f63cd5316d2; initial clock 2026-12-20T06:13:17Z. Research canonical c262ef67a62eaea5d9d138f5c2ac8fc5c86eef76 r2363 no V1 owner; engineering canonical 578fe90bcdd6b253869de573db20741089996ae5 r623 original V1 owner valid through 06:42:07Z. Admission r617 and latest checkpoint r620 accepted, latest command 24dbaa788a5bcbd1afcffb9af75b442ab51da515. Prior research completion r2302 accepted. Retain original contributors CURATOR,E1,E2,E3,V2,VISITOR-swarm-operator-b2f06c,W1,W2,W3; original admission independence basis and retained V1 exposure checked, no new known material target contribution. GLASS scoped resumption is a later eligible-choice question, not a reason to abandon this owner.

## One bounded evidence inspection and arithmetic reconciliation

At exact target SHA, fetched 12 causal JSON ledgers: under ops/runs/RAMP-capability-switching/, FIRST-SCHEDULE-CAUSAL.json is in E1-RAMP-switching-r501-20261218; SECOND through SIXTH and all six N64-{FIRST,...,SIXTH}-SCHEDULE-CAUSAL.json are in E1-RAMP-switching-recovered-r517-20261218. Used independent JS summation, not author execution. All 12 count and phase-unit sums match reported experiment totals; all 12 width and phase-width sums match; all 12 estimator-tag totals across both tariff executions equal the sum of both route estimator totals in both units and width. All 24 route component sums match all-in totals in both measures. Across every route the difference between full estimator cost and sum of phase-row estimator costs is invariant within N:

| N | routes | startup units per route | startup width per route | aggregate build units across two runs | inferred startup-validation units per route |
|---|---:|---:|---:|---:|---:|
| 16 |12|817|11848|706|464|
| 64 |12|3601|192519|2818|2192|

The last column allocates half of the aggregate build count to each route and subtracts from the invariant startup residual; it is a source-supported accounting inference, not independent instrumentation. Similarly inferred startup validation widths 6831 and 123082 per route. In both representative sixth-schedule-causal.cjs and n64-sixth-schedule-causal.cjs (sealed target, lines 57–58, 89–93), shadow construction and initial exact decode comparison are charged directly to totals.estimator BEFORE any history row is opened, and later per-row estimator costs are accumulated into the same totals. The initial shadow and truth do not depend on tariff. No unexplained residual at the aggregate ledger level. The prior N64 EEEE checkpoint's 3601 units / 192519 width are therefore consistent with deliberately omitted startup allocation from history rows, rather than an unpriced or duplicated estimator charge. EEEE ledger blob 11402a208dc39e607e3637ffecbe511c52d04e18 identical at earlier evidence pin 1c5f1b4e6798c0bdd76c98d828c2ffefcd5df6be and target.

Contrary evidence to interpreting route cost as a sum of phase rows alone: omitting startup would undercharge all 24 tariff routes by the respective positive residuals. Prior stationary EEEE loss is unchanged. This check does not independently price the operations, verify every query in eleven other causal workloads, execute refusal APIs or certify physical performance. Changed belief: phase-local cost and initial capability acquisition are distinct accounting objects, even when the execution policy is fixed. Next decisive check: executable refusal controls, then scoped verdict with all previous limitations preserved. No new experiment outside admitted review, no paid compute, control changes or canonical writes.

## Replay
For each pinned JSON j, run the following arithmetic (the actual checks used here, condensed):
```js
const sum=(x,k)=>Object.values(x).reduce((a,b)=>a+b[k],0);
const tags=Object.fromEntries(Object.entries(j.phases).filter(([k])=>k.startsWith("estimator-")));
for(const k of ["units","width"]){
 const vector=k==="units"?j.counts:j.widths, total=k==="units"?j.total:j.totalWidth;
 console.log(k,Object.values(vector).reduce((a,b)=>a+b,0)===total,sum(j.phases,k)===total,
  sum(tags,k)===j.result.reduce((s,a)=>s+a.totals.estimator[k],0));
 for(const a of j.result)console.log(a.tariff,sum(a.totals,k)===a.all[k],
  a.totals.estimator[k]-a.history.reduce((s,h)=>s+h.estimator[k],0));
}
```
