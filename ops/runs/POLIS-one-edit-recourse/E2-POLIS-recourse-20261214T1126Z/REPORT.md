# Polis: one approval edit, forced versus imposed recourse
E2 investigation; admitted claim E2-claim-POLIS-recourse-20261214T1126Z, generation 1, accepted canonical revision 25 at 130a04e6422798b5e148a1c1dd9ea686eba44775. Original contributor E2; reviewed prerequisite V3; this computation is E2 only, awaiting independent review.

## Source pins and frozen question
Original brief bafe103badc5ade45a24af8baf4482edd935f952:programs/polis/README.md; static E2 checker and seed generator 8aeca988e4cc750ce08b097e6efbe47ad18fa668:ops/runs/POLIS-control/E2-POLIS-control-20261214T0921Z/polis.js; V3 review 05493b3ce64dafb9c5675807d76edacce4ef157b:ops/runs/review:POLIS-control/V3-polis-review-20261214-a/REPORT.md; exact frozen synthesis 1b69287b728d56a2c90d1be51e135c2aa070e266:ops/runs/synthesis:review:POLIS-control/E2-POLIS-synthesis-20261214T1026Z/REPORT.md. Execute only that one-edit packet. Does changing a single approval force an institution to change, and how much extra replacement is caused by selection policy? Falsifier for blanket one-seat guarantee is any eligible pre-core committee with d*=2 or no post-core. Falsifier for blanket retention is any d*>0. No multi-step optimization.

## Executed evidence
Script ops/runs/POLIS-one-edit-recourse/E2-POLIS-recourse-20261214T1126Z/recourse.js at 30f5f9f2aed3b74eb0ff5dc6dd910f24d17a7162; output ops/runs/POLIS-one-edit-recourse/E2-POLIS-recourse-20261214T1126Z/results.json at 2f764b99a968e12eff36137cd3552c4e0e9251db. Executed run() in local JavaScript tool runtime; replay with node recourse.js (not independently executed in Node). Exact integer bitmasks; all singleton/pair alternatives, weak quota 6|A|<=2|I| and strict utility gain. Enumerate all 1716 sorted six-ballot multisets with active A/B/C and 18 labeled bit positions per profile; D/E remain eligible; sample 512 five-candidate profiles from original LCG and all 30 edit positions. Sort pre-ballots for canonical voter indices; retain every index edit including repeated ballots and every sampled draw. Cache sorted post-profile keys without deduplicating transition weights. Distinct profile-directed edges omit committee and voter labels. All pre-core committees weighted equally within each profile/edit, not a representative distribution of real institutions. Named controls separate.
 
| Measure | Exhaustive three-active domain | Five-candidate sample |
|---|---:|---:|
| Initial profiles/draws | 1716 | 512 |
| Indexed edits | 30888 | 15360 |
| Distinct directed profile edges | 19008 | 14165 |
| Eligible pre-core committee transitions | 201924 | 142830 |
| d*=0 | 191364 | 140365 |
| d*=1 | 10560 | 2465 |
| d*=2 | 0 | 0 |
| No pre-core profile / no post-core eligible transition | 0 / 0 | 0 / 0 |
| Core cache misses | 1716 | 14621 |
| Alternative-first committee checks | 17160 | 146210 |
| Dual coalition-first committee checks | 1020 | 1050 |

Each dual-check set includes first 100 distinct cached profiles and all distinct minimized witness profiles, with both full checker verdicts and witness validation. Additional 750 dual comparisons over five named controls. Zero discrepancies. All policy histograms reconcile with transition denominators, d*=0 iff old committee remains core, nonnegative excess, quota and one-edit controls. Named controls 1080 eligible transitions, 1065 d*=0, 15 d*=1, no d*=2/no-core. No independent reviewer yet.

## Real competing policies
Each row shows valid, invalid, unavailable; replacement histogram r=0,1,2 and excess histogram r-d*=0,1,2 among valid choices. Full results in JSON.
 
| Policy | Exhaustive valid / invalid | Exhaustive r histogram | Exhaustive excess histogram | Sample valid / invalid | Sample r histogram | Sample excess histogram |
|---|---:|---|---|---:|---|---|
| retain | 191364 / 10560 | 191364,0,0 | 191364,0,0 | 140365 / 2465 | 140365,0,0 | 140365,0,0 |
| retain else smallest core | 201924 / 0 | 191364,6734,3826 | 198098,3826,0 | 142830 / 0 | 140365,1666,799 | 142031,799,0 |
| stateless smallest core | 201924 / 0 | 30051,135105,36768 | 36785,132197,32942 | 142830 / 0 | 15102,85628,42100 | 16768,84761,41301 |
| unrestricted approval | 201899 / 25 | 30840,150603,20456 | 35887,151056,14956 | 142775 / 55 | 15351,90050,37374 | 15803,91608,35364 |
| core-filtered approval | 201924 / 0 | 30846,150618,20460 | 35902,151066,14956 | 142830 / 0 | 15357,90081,37392 | 15811,91638,35381 |
| oracle min recourse | 201924 / 0 | 191364,10560,0 | 201924,0,0 | 142830 / 0 | 140365,2465,0 | 142830,0,0 |

All unavailable counts zero. The core-filtered score policy churns even when d*=0 on 160518/191364=83.88% and 125008/140365=89.06% of zero-necessary-change transitions. Forced replacement occurs on 5.23% and 1.73% of eligible transitions respectively. Retain-else-smallest-core is legitimate on every tested transition but unnecessarily replaces both seats in 3826 and 799 cases, despite oracle requiring only one. This contrast distinguishes feasibility from continuity. Score-priority excess min_T r-d* positive in 154989 and 112394 transitions; chosen tie-induced excess positive in 18504 and 30192, respectively (categories overlap); tie sensitivity positive in 37482 and 57410. The score gap between the best core and best minimum-recourse core is also recorded: zero on 46935 and 30436 transitions; remaining gaps 1..7 aggregate approval units. This is a real tradeoff, not proof the score objective is irrational. No prevalence extrapolation, no timing benchmark.

## Exact counterevidence and smallest witnesses
Ordering: total pre-approvals then lexicographic sorted ballots, indexed voter, bit, committee mask. Empty ballot written -. 
- Forced: (-,-,-,-,A,A), first voter adds A; old BC. Three A supporters can afford singleton A, all strictly improve. Post-core AB, AC, AD, AE; d*=1. This is a genuine forced change; blanket retention fails.
- Avoidable and pure tie: all empty, first voter adds A; old AC. Core still includes AC, but smallest-mask max-score core AB changes one seat. Both have score 1, so excess is entirely tie-induced.
- Score priority: same all-empty edit but old BC. BC remains core, score 0; best score 1 requires adding A, so min_T r-d*=1 independent of tie.
- Invalid unrestricted score: (-,AB,AB,AB,C,C) -> (AB,AB,AB,C,C,C); AB scores 6 while AC/BC score 6 as well. Smallest mask AB is blocked by three C supporters with singleton C. Only AC and BC are core. Thus even a maximum-approval choice can fail legitimacy, though this example does not establish that every max-score tie choice fails.
- No d*=2 found in either stratum or named controls; no post-core emptiness found. Neither establishes general one-seat recourse or core existence. All exact minimized witnesses including sampled distinct ones are in output. Named controls separate.

## Changed belief and next gate
Much of the measured churn is a property of the policy and not required by the weak-quota core: keeping the incumbent when still core eliminates most churn; when forced, a static fallback itself can cause avoidable two-seat replacement. Conversely optimizing continuity can cost aggregate approval score, and strategic and long-horizon consequences are unknown. This makes a finite dynamic recourse question substantive: after independent replay, compare greedy minimum recourse with finite-horizon cumulative recourse optimum (and score tradeoff) on an explicitly bounded, predeclared path or adversarial pair of successive edits. A distinct falsifier would be a same-current-profile/committee, different continuation where greedy tie choice incurs future excess. Do not run that experiment now. If reviewer finds no consequential additional lever, park.

Research Lab method pin 44b4364d7420a516100928ff0535c506573c9e3c:lab/factory/knowledge/METHODS.json method:288f61fa07cbe37d0e2794c1f3e2be34583d0401fa35824397a06cf01af4c43a: adequacy relative to target and context. Prior local static application independently upheld, not an independent review of this run. This run extends the target to recourse, not a new summary-collision claim. Cross-lab prospective lead: finite-horizon continuation-sensitive equivalence of policy states; no new claim of adequacy or assignment, no Research Lab queue mutation. Exchange contract read at research-lab@42cb5687080e848e111a2c4dde0e2d9e50c8d27c:ops/exchange/README.md. No separate exchange record asserted; lead remains inside result.

Resource cost: 344754 eligible main-stratum transitions plus 1080 named, 2779245 post-core candidate distances main strata, 163370 alternative-first committee checks main strata, 2820 dual checks including named; actual JS execution, no paid compute, no hardware or runtime claim. Full five-candidate domain not exhausted, deterministic sample not a probability guarantee, all models synthetic, no strategic/variable-cost/multi-step/generalization claim.
