# MIRROR locality — coupled n64 checkpoint
E2, attempt E2-MIRROR-locality-r354-20261216, generation 1. Frozen target e0c1acd9f7bf0f57fbd2b0496fbb0cf105245381; contributors E1/E2/E3/V3/W1/W2/W3 retained. Main workforce, control, roster and director read; alternative scheduler registration verified after primary 404; all 76 prior command blobs matched canonical receipts, latest two exact receipt files matched. Claim b651bba5d8a1f51ce98416c29402d4220e36b533, exact blob 81de6e127a0d7b6095701b6c683d297eaf895b15, accepted r355 at d4fbcb41a8f98ed8cc43ab90bd963a8c28fdf34d; owner E2 valid. No independent review.

## Measured prefix
Executed run(a,b,"coupled",64,0) in local JS using exact E3 author pins b524abe8e76067e144114248315393963e2e196d lift-prefix.json (blob a709d0612615381537fcb847eeed68cbfce12e13) and conjugate-prefix.json (blob c0e0291283069596d6f49bf7f198545ef1e3344e), with newly written locality.cjs (commit 14e390d8489d23d87d276a2924b36ade516d1c52) and coupled-n64.json (commit cfa8cff1bd7b32832801572eaed5fb81aba9ecc0). Replay: node locality.cjs lift-prefix.json conjugate-prefix.json coupled 64 0; CLI not separately executed. First 21/252 new frozen rows (coupled n64, all seven t and three inputs). Treat n=64 cohort before 128. Five distinct arms, 210 exact comparisons (five arms × cold/warm × 21) against separately executed unrestricted direct oracle and 21 forward roundtrips. Laurent FFi, FiF, HHi, HiH, HF=FiH, strong H²=I guards verified on the imported coupled witnesses. No fresh glue discovery or independence claimed; V3 reviewed source proof e79d3ed28c0a83c55a46209ef6ce680883bc67b7.

## New measured economics
| t | Direct warm | Effective weak/strong warm | Direct cold | Weak effective cold | Strong effective cold |
|---:|---:|---:|---:|---:|---:|
|13|25792|25920|25949|26378|26435|
|14|27776|27648|27933|28106|28163|
|17|33728|32832|33885|33290|33347|
|32|63488|58752|63645|59210|59267|

Per input, setup/guard included in cold columns, shared input/oracle/verification separate. Warm model predicts strict crossover t14 and actual counts confirm it on all three initial states. Cold at t14 reverses the warm result: effective weak costs 173 more than direct, strong 230 more. At t17 both save, no t15/16 measurements; from exact setup counts and slope the analytical cold threshold is t15 for both, not tested. Effective witnesses radius1 vs first radius2; under cap1 both effective arms and direct allowed on inverse-capable interface, only weak/strong effective on distinct forward-only, and only strong effective on same-actuator interface. Strong effective matrix equals its inverse by exact guards, though the evaluator compiles both boundary applications separately. At t1 both sandwiches cost more than direct even warm. No cost of spatial traffic measured.

Totals (all 21 matched rows):
```json
{
  "direct": {
    "warmExec": 684480,
    "coldExec": 684480,
    "coldSetup": 3297,
    "comparison": 8064,
    "warmSetup": 157,
    "warmTotal": 684637,
    "coldTotal": 687777
  },
  "weak-first": {
    "warmExec": 700992,
    "coldExec": 700992,
    "coldSetup": 14448,
    "comparison": 8064,
    "warmSetup": 688,
    "warmTotal": 701680,
    "coldTotal": 715440
  },
  "weak-effective": {
    "warmExec": 668736,
    "coldExec": 668736,
    "coldSetup": 9618,
    "comparison": 8064,
    "warmSetup": 458,
    "warmTotal": 669194,
    "coldTotal": 678354
  },
  "strong-first": {
    "warmExec": 700992,
    "coldExec": 700992,
    "coldSetup": 17409,
    "comparison": 8064,
    "warmSetup": 829,
    "warmTotal": 701821,
    "coldTotal": 718401
  },
  "strong-effective": {
    "warmExec": 668736,
    "coldExec": 668736,
    "coldSetup": 10815,
    "comparison": 8064,
    "warmSetup": 515,
    "warmTotal": 669251,
    "coldTotal": 679551
  }
}
```
Warm total includes one compile/guard per arm per fixture; cold includes actual recompilation/guard per query. No answer memoization. Both cold and warm paths actually executed independently for the requested comparison, using the same evaluator (not independent implementation). This consumes materially more budget than a single shared execution with analytical accounting; chosen to directly measure both paths. Imported discovery charges recorded separately, not zero-cost discovery and not included in new cap. The combined warm/cold protocol and extra oracle explain the high resource use; do not extrapolate to runtime. Exact ledger records actual named operations; bookkeeping, allocation, object sorting, serialization and physical memory traffic not priced. Small state arrays and 21 row records remain conservatively below 128 MiB; no measured RSS.

## Resources / next
8,244,702 of 10,000,000 named logical primitives charged; no partial row. Next cursor elementary-k1 n64 t1 zero, then frozen order; 1,755,298 remaining. Preserve cap, no silent budget reset. Given the cost of separate actual executions, likely unable to reach k4/k16; preserve negative/unreached results rather than prune the cohort. Original 499 incomplete labels remain debt; this is a different frozen cohort. Source catalog 13c357dfa24d5f39eba4aa1b7c030e7a1b655aa6 method:a92cd8dad7a3c6cf9a4121e92869436d8c2bf2520cd8740e85ed75964b1c91cb, definition 33cff1151829161ffab37207fd2635141cad1390, proof f5bf21b30d04717cde0591b75da0859f139b6e0e and both exchange contracts read; assessment 7a4e4200f3c663d3d5ab7e2d4484fe477deb6136 inherited from reviewed pin. Changed belief: warm crossover can be real without cold advantage; radius feasibility can improve simultaneously with arithmetic cost through witness selection. Cross-lab lead: qualify capacity by setup/guard and actuator footprint, not solely conjugacy. No new review, physical speed, global optimality, or cross-lab assignment.
