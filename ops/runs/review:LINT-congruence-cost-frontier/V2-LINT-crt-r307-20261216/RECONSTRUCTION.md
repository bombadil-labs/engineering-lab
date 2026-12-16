# V2 independent reconstruction — LINT congruence cost frontier

Checkpoint only; no final verdict. Exact reviewed result bb9015de790f8afc0b2432d8dfea426365ccede2; frozen synthesis edbd514db43f57fce4067f73a96cc94971bef655. Accepted admission r308 at 158ac15a7a38f720553a8e7e2f3ed34e27ddd032; claim c87d452ec9472ee2fce851d6a5b3a95c5aa20b75. Attempt V2-LINT-crt-r307-20261216, generation 1. Contributor screen: CURATOR,E1,E2,V1,V3,W2,W3; no V2 or legacy alias/material contribution found in original proposal, ancestry, frozen design, target provenance or retained context. Target RESULT metadata read for provenance, including limitations and replay path names; no author executable or derivation inspected. Not a blind review.

## Reconstruction

For independent columns a_i,a_j with signed determinant d, let the third coefficient t be free. Cramer's rule gives z_i=det(b-t*a_k,a_j)/d and z_j=det(a_i,b-t*a_k)/d. Integrality of both is exactly two linear congruences modulo |d|. A congruence a*t=c mod m is soluble iff gcd(a,m) divides c, and in that case its solution is one class mod m/gcd(a,m). Intersect the two classes by solving m1*s=r2-r1 mod m2; this gives either no solution or a single class mod lcm(m1,m2). Both reduced moduli divide |d|, so the least nonnegative solution equals the first success in a full residue scan. Negative d is handled by exact signed Cramer quotients. In rank one, require collinearity with a nonzero column; use a nonzero coordinate and a three-way Bezout identity for the corresponding row to construct coefficients, which automatically satisfy the other coordinate by collinearity. Rank zero accepts only b=0.

Independent membership oracle: for rank two the gcd of the 2x2 minors is the index of the generated lattice in Z^2 (Smith normal form). Adding b changes the index to the gcd of those minors and det(a_i,b); since the enlarged lattice contains the old one, equality of indices is equivalent to membership. Rank one uses the row gcd and collinearity directly. This tests the CRT reconstruction via a different criterion, in addition to direct residue scan and explicit witness replay.

## Actual local run

Executed python /mnt/data/v2-lint/reconstruct.py, exit 0. Exact Python integers, built-in modular inverse, no author code, no paid compute. Source at c6d9d2bbb00d87d98d72868e4a14c488c36c3487:ops/runs/review:LINT-congruence-cost-frontier/V2-LINT-crt-r307-20261216/reconstruct.py. This is a separate finite correctness fixture, not the author's frozen sample or cost ledger.

All 25^3 labelled matrices with each column in [-2,2]^2, every target in [-2,2]^2:
- Rank 0: 25 decisions, 1 positive.
- Rank 1: 15,000 decisions, 2,584 positives.
- Rank 2: 375,600 decisions, 275,664 positives.
- All 390,625 decisions match the gcd/collinearity oracle; all 278,249 positive witnesses replay. All 375,600 rank-two decisions match direct Cramer scan and every positive rank-two third coefficient equals the least scan success.

Cold family A=((m,0),(0,m+1),(1,1)), b=(0,1): t=0 mod m, t=1 mod m+1, hence t=m^2 mod m(m+1). Witness (-m,1-m,m^2). Independently executed m=2,8,32,64 with scan candidate counts 5,65,1025,4097 respectively and all four exact witnesses verified. This is a counterexample to treating determinant residue scan as an equally strong direct alternative: it imposes quadratic candidate growth in m despite the very compact congruence construction. It does not establish cost ranking between retained basis and direct CRT.

## Changed belief and next test

The structural correctness of the direct congruence competitor is now independently supported in all ranks and against negative signed determinants, zero columns, noncoprime moduli, and impossible targets on a small exhaustive fixture. This increases confidence in the mathematical comparator, not the submitted finite workload or amortization claim. Candidate counts are not the frozen disjoint primitive ledger; no bit complexity, physical timing or resource measurement. The local run was bounded by its finite enumeration, not instrumented for logical charges. No new investigation beyond the review contract.

Next: compare the submitted C/D/E implementation and exact frozen target ledger, independently replay the reported rows and audit representative stage counters for symmetry, including omitted comparisons, reads/writes, short-circuit and output charges; reconstruct crossover summaries from the vectors, check cap/stop and disjoint sampling; narrow any cost conclusion that fails these checks. Preserve original census debt. No approval until target evidence compared.
