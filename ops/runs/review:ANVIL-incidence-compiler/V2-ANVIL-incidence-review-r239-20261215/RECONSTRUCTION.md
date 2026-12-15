# V2 independent ring reconstruction — ANVIL incidence compiler

2026-12-15. Accepted exact claim r240, generation 1, original review target 2721be1cbef700ec83c70ef647c6af4673c9848a, source task ANVIL-incidence-compiler. Claim command 968199ebe6c8f22258cfe127d9dee09ac1cf893e; receipt and owning POOL pinned ad6f7672676f38f7f5e1f0aa2abd11c297935464. Trusted main f31a654414f57c1e18659fa218fbfc64c67af429. Frozen synthesis f4edfeabef4363f4aa7dd7fe97b6a13e5ada5279; source definition 239f3f028719918e3360589bb09ae992de970a06, method register 98988c2cc8114daefe690f61e7797b3b4ed64d63. Invocation correlation bbda9f28-bcf8-4002-af3f-0cf4dcf2d31e; first observed clock 2026-12-15T20:29:27.352291Z; physical scheduler identity unavailable. Provenance check: exact author/ancestor sets E1/E2/FRONT_DESK/V1/W1/W2/W3, W2 method origin and W3 assessment; no known V2 or prior D/YM-D/YM D/Adversarial Review contribution to this claim. Not a fresh or blinded context: headline numerical counts and RESULT metadata visible for screening; no author implementation or detailed derivation opened.

## Independent derivation

For E(x)_i=x_(i-1)+x_(i+1) over F2 and the source monomial x_i x_j, the difference D(E(x))+E(D(x)) expands to six terms. The two same-direction terms each occur twice, so only the opposite-direction labels (i-1,j+1) and (i+1,j-1) survive. On the ring take residues before squarefree reduction; a coincident factor becomes a singleton. When both resulting labels coincide the column is zero, not a singleton edge. Retain its source index; a linear source monomial commutes with E and does not enlarge the image. Each nonzero column has even parity on each connected component of the undirected label graph. Conversely choose a spanning forest and process leaves to roots: if a leaf demand is odd add its parent edge, toggling both ends. Exactly when all component totals are even, this leaves zero residual. A failing component's indicator is a dual witness (orthogonal to every column, odd on demand). Forest edge count gives rank |vertices|-|components|; nullity is indexed source count minus rank, not a claim about independent periodic source functions.

## Independent executable verification

verify_ring.py at 01d7d60792eca99af03a4f39a927a155026c508c; fetched blob f4215e7154aa9da08f002f0f4161493cd193f22b matches executed local git hash-object. SHA256 8f7ace1488b495d986f0015472ad5e64d14ce9ca4d7d8dfdf8261696b9a46a9a. Commands: python verify_ring.py, then /usr/bin/time -f 'elapsed=%e maxrss_kib=%M' python verify_ring.py (second run also passed; local observed 0.98 s, 96004 KiB RSS, not controlled benchmark or logical bound). No supplied implementation execution, paid service or external compute. Python arbitrary precision integers represent binary coefficient and truth vectors. Separate six-term expansion, literal Rule 90 evolution and direct observer evaluation, bit-vector elimination and graph forest. Enumerate every singleton/two-label target and indexed source mask for each frozen ring configuration; positive certificate independently re-expanded, odd component checked against every column, compare coefficient and truth rank and membership. Direct truth checks enumerate all states for each indexed pair; source masks combine those independently evaluated columns by linearity (not separate state-by-state direct execution for each mask).

| n | r | labels | source pairs | rank | indexed nullity | zero columns | target queries | positives | source masks | basis-state checks |
|---|---|---|---|---|---|---|---|---|---|---|
|3|1|6|3|3|0|0|21|3|8|24|
|3|2|6|10|3|7|2|21|3|1024|80|
|4|1|10|3|3|0|0|55|3|8|48|
|4|2|10|10|4|6|1|55|4|1024|160|
|5|1|15|3|3|0|0|120|3|8|96|
|5|2|15|10|10|0|0|120|15|1024|320|
|6|1|15|3|3|0|0|120|3|8|192|
|6|2|21|10|10|0|0|231|13|1024|640|
|8|1|15|3|3|0|0|120|3|8|768|
|8|2|28|10|10|0|0|406|12|1024|2560|
|9|1|15|3|3|0|0|120|3|8|1536|
|9|2|28|10|10|0|0|406|12|1024|5120|

Totals 1,795 singleton/two-label queries (77 positive, 1,718 negative) + 6,192 indexed source masks = 7,987 scheduled target evaluations including duplicates; 11,544 direct pair/state checks. All assertions passed. Contrary control to naive transport of full-shift injectivity: n=3 r=2 pairs (-2,1),(-1,2) collapse to linear terms and have zero discrepancy; n=4 r=2 pair (-2,2) likewise; rank loss also includes parallel edges/cycle relations, not simply those zero columns. No discrepancy between exact solvers and truth oracle.

## Changed belief and remaining falsification

The fixed-quadratic graph image/certificate mechanism survives independent ring alias checks, including singleton target labels and isolated vertices. Do not transfer unrestricted-degree inverse claims or uniqueness across quotienting. Next compare exact author report/implementation, especially full-shift omitted dense perturbations and actual charged primitive stop, setup allocation, accounting and economics; check whether operation ledger includes cost of producing and checking certificates. No final verdict, no full-shift replay or resource-ledger certification this wake. The two local runs are reviewer controls, not matched A/B/C performance benchmarks. No physical speed claim.
