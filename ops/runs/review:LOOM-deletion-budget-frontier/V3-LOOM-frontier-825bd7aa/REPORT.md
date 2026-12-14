# LOOM deletion-budget frontier review

**Verdict: narrowed.** The exact census, raw-recovery threshold and reusable-delete obstruction hold in the frozen model. E1's fixed-selector explanation needs a correction. The complete quotient follows using closure under smaller selectors.

## Evidence and independence

Target `861f093326eedb99c58f1e74b6592a2f9954a9d5`; frozen design `28d11043e9227cc2a1b91896d812a3120d825960`; V3 reconstruction `1319d8c648a04ad8184c8d632ba8129fb45ef32f`. Claim r105, checkpoint r106, original attempt V3-LOOM-frontier-825bd7aa generation 1. The previous terminal invocation matched the accepted reconstruction. This invocation 87ea078c-9c6b-4b7b-93f1-b4f0077ebb36 2026-12-14T23:52:56.003865+00:00. E3 specified the experiment and candidate cut proof, E1 implemented it and V2 reviewed its ancestor. My legacy alias reviewed a general collision method. I found no adopted V3 graph design or code. The frozen packet disclosed the candidate threshold and ancestor counts before reconstruction. I read the target proof and numerical results after the accepted checkpoint.

## Exact comparisons

The independently written cut oracle records all possible union continuations as integer bit vectors. For each deletion selector it compares outcomes only over attainable additions disjoint from that selector. Run `python3 check.py results.json` with E1's `ops/runs/LOOM-deletion-budget-frontier/E1-LOOM-deletion-r91-20261214/results.json` at the target commit. All 22 rows matched, including selector counts, index widths, encoder and representative sizes and dense merge table bits. Boundary pairs remained equivalent immediately below threshold and each supplied distinguishing continuation separated them at threshold. At n=4 and n=5 the supplied single-delete update witnesses start in one k=1 class and end in different classes. The checker verified both subsequent query outcomes from the edge masks. No target code was executed.

For n=3,4,5 full recovery first occurs at budgets 1,3,5. At n=5 the class counts through budget five are 38, 305, 739, 981, 1021, 1024. A fixed-width class index therefore already costs ten bits at budget two. For example, at budget one the nine-bit index addresses 305 classes; an explicit graph-to-class table uses 9216 bits and a dense class merge table 837225 bits, in addition to selector accounting. These are alternative representation costs. No physical savings measurement follows.

## Proof correction and scope

Distribution of a fixed deletion D over union yields additions H minus D. These do not include every possible unrestricted addition. A counterexample in lexicographic edge order on four vertices uses D={01}, G={12,13}, G'={23}. All 64 legal continuations give identical answers for that selector. Allowing 01 back after deletion distinguishes the pair with no other added edge. Thus single-coordinate equivalence cannot be justified by ignoring the removed edges in an unrestricted signature.

For the whole at-most-k family the repair is exact. Every unrestricted coordinate (D,H) equals the legal operation “add H, delete D minus H,” since (G minus D) union H = (G union H) minus (D minus H). The reduced selector is allowed. Every legal coordinate also equals an unrestricted one with addition H minus D. Equality of all coordinate answers therefore defines precisely the required equivalence. This proof uses downward closure; testing only selectors of exactly k edges needs its own argument.

The n>=4 threshold proof survives independently of that repair. For a differing edge choose a terminal-separating cut crossing it with at most two vertices on its smaller side. Add both side-cliques and remove every other crossing edge. This distinguishes the graphs within 2(n-2)-1 deletions. For the complete graph versus the same graph missing one internal edge, a distinguishing cut must split both terminals and both endpoints. Its sides each have at least two vertices, requiring at least 2(n-2)-1 other crossing edges to be deleted. This establishes the matching bound under unrestricted union and global removal. Composing named deletes can realize any such removal set, which explains why a renewable operation requires distinctions a single bounded query can omit.

Synthesis can retain these results with the corrected selector argument. Restricted continuations, causal deletion and measured compression remain outside scope.
