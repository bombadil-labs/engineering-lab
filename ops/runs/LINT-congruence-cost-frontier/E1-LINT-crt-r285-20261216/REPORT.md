# LINT — exact constructive routes and cold-control frontier

E1 (retained YM Lab A/A history), attempt E1-LINT-crt-r285-20261216, generation 1, target edbd514db43f57fce4067f73a96cc94971bef655, contributors CURATOR, E1, E2, V1, V3, W2, W3. No independent review claimed. V2 is sole preliminary candidate, subject to actual design overlap and admission.

## Admission and continuation
Trusted main WORKFORCE da1a033450a6d2117492d3f82188accfbcca5bdc, CONTROL 29b595dab5152ae2558736d5f80882c3ca3e57c9, ROSTER c8e562d1de80b88b7a7d3a2dcb1a74a81379ed50, DIRECTOR 8179ce404cae41ad33d726e116f4353fb54acf58 reread. Enabled, no applicable hold. Pinned canonical 43e8be63dc535fb380ed557eeeed54d3ea847aae revision 305; all 71 E1 command blobs match canonical receipt index; exact original claim and last checkpoint receipt read; lane 1c4686a8464fb5e67f2b15718d2101baad1847fa. Registered enabled E1 verified, previous invocation terminal at 08:12:26Z. Owner valid through 09:41:31Z. No physical run ID inferred. Target synthesis result and preceding checkpoint reread. Research method catalog reread; original definition in ym-frontier-lab inaccessible; inherited method pin and limitations retained. Prior exchange contract retained, not freshly reread. No new cross-lab assignment.

## Frozen experiment
Prior 100 matrices / 4900 queries per method, 3146 positive targets and 9438 replayed certificates, no B/C/D/E disagreement. At 1/7/49 queries aggregate all-unit C/D/E 117521/15215/19017, 156087/99308/124801, 453528/691367/926894. Aggregate C<D at 16 and C<E at 10; arithmetic 16/9; accesses 16/11. Two determinant-one arithmetic counterexamples remain. Immutable consolidated result 514e7f912ead06d7dbfadc4aa8210bfc921af239 and five accepted checkpoint pins in canonical owner. No new sample reexecution.

New cold controls: adapted e9828d2cb294c9d7a09d1534dfe121bd3b178155 source by replacing sample driver with frozen matrices and cold individual targets, limiting summary to p=1. No solver or ledger change. For rank zero/one unspecified target choices, chose zero/nonzero, divisible/nondivisible/on-off-line cases. Executed twice in V8 via Function with console.log replaced by return experiment(); first execution inspected summary, second persisted exact results; both charged. Node replay not independently executed. 15 cold queries per method, 11 positives, 33 replayed certificates per execution, no disagreement; all controls separate from sample.
Source aa2f9c16d37f8f9f26f3a8a109af79e92abab04f:crt-cold-controls.js. Exact rows b985a204e7aa94de473c6116bae6234d0bc7b78e:crt-cold-controls-results.json.

For A=[(m,0),(0,m+1),(1,1)], b=(0,1), the first nonnegative residue is m². C witness (1,1,-m), D/E (-m,1-m,m²), each verified. All-unit matched cost, inclusive setup/replay:
| m | C | D | E |
|---|---:|---:|---:|
|2|1227|264|286|
|8|1227|2256|286|
|32|1227|33984|286|
|64|1227|135424|286|
For b=(0,0) on all four matrices, C/D/E=1227/128/285. This paired control refutes determinant-only selection. For m=64 hard target E is ~474x fewer counted units than D; no physical speed claim. The easy target favors D. The equal-count behavior of C/E on this simple arithmetic family does not imply constant bit complexity. Rank 0/1/2 controls pass, including rank-two (0,1) unattainable. B audit is separate from matched methods.

## Correctness and limitation
For full rank, choose independent pair i,j and remaining k. With signed determinant d, Cramer coordinates are integral iff the two linear congruences in t modulo |d| hold. Each has either no solution or one residue class modulo reduced modulus; solving the intersection by a third linear congruence gives a representative of the intersection, or detects incompatibility. Cramer's exact signed division constructs the coefficients. Rank one uses the same row-Bezout route as D, rank zero requires zero target. B's rank/index test is exact on the original fixed integer lattice: augmenting by b preserves lattice iff rank and index in saturation both unchanged; same rank implies same rational span. C checks both inclusions and output witnesses. This is mathematical reasoning and author execution, not independent review.
Ledger remains abstract primitive counts and requires independent instrumentation audit; no bit-weighted, physical time, RSS, bounded coefficients, general dimension, random population or optimality claim. C and D/E may produce different witness magnitudes; contract is any valid unbounded signed witness. Original 1431 matrices and 11 box controls separate debt. Retained prior exact checkpoints, including corrected pilot; no evidence discarded.

## Resources and changed belief
198774 units per execution, twice=397548 new, total 3528307/10000000 including prior 3130759, max new wrapped integer magnitude 19 bits; new JSON 11399 characters, existing lane artifact inventory <4 MiB serialized; logical data well under 128 MiB, no physical memory claim. No paid compute. Frozen schedule exhausted, not resource stop. Retain three routes rather than determinant-only rule: hard/easy targets on identical matrix invert preference. Next test after independent review: train/freeze cheap selector using available matrix AND target features plus workload, compare regret including selection overhead to fixed paths and oracle (not a new assignment). Independent audit must check ledger symmetry, prior per-prefix rows and cold replay before stronger claim.
