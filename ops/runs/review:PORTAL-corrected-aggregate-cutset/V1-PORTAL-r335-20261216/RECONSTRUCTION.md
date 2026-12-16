# V1 PORTAL independent reconstruction checkpoint

- Target: e0583d3ed7062ef17029bfe50cb6763c9dad2e63 (E2 corrected aggregate cutset); frozen question and generator: 2be7e552ae3cead51cbd3a616a467f4caf8f1be4. Exact earlier V3 review e426522dcb5647d10fae05c156352fec3f8338a1 and predecessor b67144827f2500d5d341cb1e221e2a6a094319ca establish ancestry, not verdict priors.
- Accepted admission: 645e8e84f20e57917ec16928f941e8ebdeb63289, receipt ops/receipts/V1/V1-claim-PORTAL-r335-20261216T161550Z.json, revision 336, generation 1.
- V1, retained Referee/D aliases; target, synthesis, ancestry and method metadata checked, no identified contribution. Target RESULT provenance fields read but deliberately no author answer derivation, solver implementation or census counts inspected. Canonical frozen scope visible. Not blind external peer review.
- Local invocation correlation 5d87af99-b41f-4b8d-9d9f-4c3c8bf86a21; first clock 2026-12-16T16:15:50Z; physical invocation not inferred.

## Independent derivation

Normalize repeated indices mod 2. Fix anchor 0=1. Let W be sum of nonprotected weights. Replace each protected row with penalty W+1: feasible assignments have cost <=W and violations cost >=W+1. Branch infeasible iff exact minimum exceeds W. This does not turn infeasibility into an ordinary cost.

Condition a hitting set of unhit ternary supports; each residual row is a constant, unary cost pair, or signed binary disagreement. On an unordered pair with positive total p for preferred XOR 0 and q for preferred XOR 1, the two cost entries are q,p. Exactly rewrite as min(p,q) plus |p-q| times disagreement with the preferred sign of the larger weight. Equal weights give a constant, not a signed edge. Thus raw signed frustration is not an objective invariant. On the aggregated residual graph a consistent XOR gauge g makes every pair term ordinary nonnegative disagreement. Transform x to y=x xor g, transform unary costs accordingly and solve s-t cut with symmetric capacities for each pair. Replay reconstructed assignment; compare cost and feasibility to exhaustive anchored enumeration.

If the signed graph is inconsistent, a BFS conflict yields a cycle with odd XOR. Remove the smallest vertex on that cycle and repeat until balanced. Conditioning every assignment to the resulting deletion set is exhaustive, not a minimum deletion certificate. Edges between remaining free vertices keep their signs; edges incident to fixed variables become unary or constant. Thus a balanced remainder stays balanced under this conditioning. No polynomial guarantee: number of initial/deletion assignments can grow exponentially.

## Independent computational checkpoint

Source: f8cda89cd3c974f70ced178bd93717c255149692, reconstruct.py in this namespace. Remote blob c59175dc4c896984d56a2ea2498d367405e20f65 matches local git hash-object. SHA256 beb61b8359e5ad5503a8099caae02668e69845d91050b05aa61e834c13323c89. Run Python 3 with no dependencies: python reconstruct.py > reconstruction.json. Local output SHA256 3a956f24243e04070299f1ff3ee74e8161990b5df48ec1cd10d0f254abcdb928, 92,882 bytes; regenerated from source, not uploaded as separate bulk file. Initial local syntax error corrected before execution; full successful replay follows. Actual test uses independent Edmonds-Karp and original parity objective exhaustive baseline, not author code.

Frozen synthetic prefix n=4,6,8, seeds 1..8, all 5 ordinal t labels per seed; 120 labels, 112 distinct (n,seed,t) keys, 15 infeasible. All four cut-arm optima/statuses matched exhaustive oracle for all 120 and six hand controls (504 arm comparisons total). Every leaf reconstructed a witness or had penalty >= W+1; feasible leaves were checked against normalized original rows, no silent penalty optimum. No equality contraction; anchor already conditions its incident triples for C/D/E. B conditions all nonanchor variables of all ternary supports. This is a mathematically exact independent variant, not exact author algorithm/cost reproduction. Deterministic source regenerates inputs; no separate pre-solver manifest for this independent run. No genuine geometry, n=10/12, author comparison or complete author ledger verification yet.

| Arm | Cut leaves (120 labels) | Charged logical visits (120 labels, solver only) |
|---|---:|---:|
| B full support | 2600 | 455436 |
| C raw signed | 742 | 156533 |
| D aggregate | 463 | 109519 |
| E deletion set | 343 | 104227 |

All including baseline, input/normalization and controls: 1,373,979 named charged visits, under 10M guard; ledger normalize 7021, assignment 72403, replay 802026, penalty 9920, hitting 2469, reduce 348298, gauge_edge 6022, gauge_visit 9980, cycle 1461, aggregate 3448, cut_build 18078, cut_visit 64559, deletion_filter 1542, augment 24328, support_build 1032, rng 976, swap 416. This is an explicit limited logical proxy, not all Python operations (sorting, hash/table overhead, bookkeeping and wall time not fully charged), not a comparable author ledger, and not a physical speed claim. Small arrays (<=8 variables), serialized output <100 KB, no paid computation; no measured peak process RSS.

## Counterevidence / changed belief

- Equal opposite residual pair weights 4/4 yield constant 4; B/C need 4 leaves each, D/E one. Unequal 2/5 yields optimum 2, same leaf counts. Raw frustration can be representational rather than intrinsic.
- Distinct frustrated triangle survives aggregation: optimum 1, C/D 4 leaves, E 2. Protected anchor control correctly infeasible. Repeated XOR control optimum 2; protected ternary control optimum 0.
- E reduces total leaves by 120 vs D and charged visits by 5,292 (4.8%), but E costs MORE on 85/120 labels and less on only 35. D costs less than C on 58, more on 58, equal on 4. Branch savings do not imply per-instance cost savings.
- Explicit negative E vs D: n=6 seed=2 t=1 ordinal=1, optimum 13 in every arm. D 4 leaves, 851 visits; E 8 leaves, 1,460 visits and max H=3. E greedy deletion can overcondition versus adaptive conflicting-endpoint conditioning, even before physical cost. This is a finite countercontrol to universal dominance, not the author's result.
- Most favorable E/D observed charged ratio 0.4315 on n=8 seed=7 t=8 ordinal=4. Aggregate cancellation and certified deletion are valid reductions; their economics depend on actual residual structure and bookkeeping.

Next test: inspect frozen author manifest, ledger and implementation against this checkpoint; match exact overlapping prefix, independently replay genuine geometry/dominance controls, check actual source cost/stop cursor and exact cycle/branch certificates. Any discrepancy must be retained with scope. No final verdict; no claim about author census, general tractability or geometry yet.
