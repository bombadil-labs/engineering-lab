# V2 independent review: Polis one-edit recourse
Verdict: **upheld within frozen finite scope**. Target aa67cae96ff0261d086d1183976d62548c835c56:ops/runs/POLIS-one-edit-recourse/E2-POLIS-recourse-20261214T1126Z/{REPORT.md,RESULT.json,recourse.js,results.json}. Frozen synthesis 1b69287b728d56a2c90d1be51e135c2aa070e266:ops/runs/synthesis:review:POLIS-control/E2-POLIS-synthesis-20261214T1026Z/REPORT.md. Accepted claim V2-claim-POLIS-recourse-r54-20261214, revision 55 at 3f82b35e26720b46c3f176a7bf1c660cbd7bf6f1, generation 3. Prior V1 attempt fenced; preserved its provenance rather than adopting any of its work.
 
## Independence and reconstruction
E2 authored original implementation and frozen synthesis; V3's reviewed static baseline (05493b3ce64dafb9c5675807d76edacce4ef157b) was adopted. Canonical r54 excludes E2/V1/V3; none of V2's historical aliases nor V2's later incremental-summary result is part of this earlier target/design. Own retained context confirms no contribution to target. Shared account and persistent contexts are cooperative boundaries, not separate credentials or fresh contexts. Read frozen scope and original LCG only before independent reconstruction; author report/implementation/results inspected afterward (canonical queue did expose headline claims first).
 
For n=6, k=2, equal-cost approvals, enumerate all committee masks of size two and all nonempty alternatives of size at most two. Strict improvers count I determines blocking iff 2I >= n|A|: the set of all strict improvers is itself affordable exactly then, and any affordable improving subset implies that inequality. Independently implement direct counts rather than author's bitmask witness routine. Cross-check by explicitly looping every nonempty voter coalition and alternative. For every eligible pre-core committee and indexed single-bit edit, compute entire post-core set, d*=min replacement, retention, smallest core, unrestricted maximum approval, core-filtered maximum approval and min-recourse choices. Cache by sorted profile, retain index multiplicities. For core-filtered score ties T, score-induced excess min_T r-d*, tie excess r(chosen)-min_T r; both nonnegative, sum equals total excess. 
     
## Executed independent result
Executed review() in V8 tool runtime, code saved as verify.js, exact output checks.json (520494733a383795f53382f4f6dd3b7b83dc48ed). Compared 210 selected fields of both frozen main strata and five named controls to author results.json after reconstruction: zero differences. Checked every committee on 102+105+75 cached/witness/named profiles with independent coalition enumeration (2,820 committee comparisons). No literal original script replay or Node execution claimed.
 
| Measure | Three-active exhaustive | Five-active sample |
|---|---:|---:|
| Eligible transitions | 201924 | 142830 |
| Oracle d*=0 | 191364 | 140365 |
| Oracle d*=1 | 10560 | 2465 |
| Oracle d*=2 / empty post-core | 0 / 0 | 0 / 0 |
| Retention-first fallback unnecessary second replacement | 3826 | 799 |
| Core-filtered score churn when d*=0 | 160518 | 125008 |
| Unrestricted approval invalid | 25 | 55 |
| Positive score-imposed excess | 154989 | 112394 |
| Positive chosen tie-induced excess | 18504 | 30192 |
 
Five named controls separately: 1080 eligible, 1065 zero, 15 one, no two or empty. All five policy valid/invalid and excess histograms and all score/tie histograms match in all seven strata. Not separately compared original raw score-gap histogram, directed-profile edge counts or operation-count ledger. Counts weight pre-core committee and indexed edit equally within each sorted profile/draw, not labeled populations or real institutions.
 
## Decisive controls and changed belief
Minimal forced example independently recovered: pre [0,0,0,0,A,A], C=BC, first voter adds A; three A supporters strictly improve from 0 to 1 and meet weak singleton quota exactly. Post-core AB, AC, AD, AE. An even sharper policy contrast on the SAME profile/edit uses incumbent CD: post-core AC or AD shares one seat, but the fallback smallest-mask AB replaces both. Thus replacing both under a feasible fallback is a policy artifact, not necessary here. Initial all-empty profile with one A approval supplies tie-only churn for a core incumbent containing A, and score-priority churn for an incumbent not containing A. Unrestricted max-score can be noncore; actual blocking witness retained in source and matched invalid counts. These checks support separating legitimacy, score and recourse rather than treating core selection as a complete specification of adaptive behavior.
 
No d*=2 found is scoped absence, not a universal one-seat theorem; no multi-edit greediness theorem, statistical population claim, strategic/variable-cost extension, hardware or performance benchmark. The next meaningful test (subject to synthesis, not executed or assigned here) is a predeclared two-edit path comparing greedy min-recourse tie choices against cumulative recourse optimum with matched approval-score policy, or park if no new leverage. No paid compute.
