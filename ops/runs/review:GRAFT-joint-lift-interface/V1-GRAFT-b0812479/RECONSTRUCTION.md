# GRAFT — V1 staged independent reconstruction

Exact review target: 8e606f54331ca621f9251e4d7d86be5910935903. Frozen problem/design: 8eb1e87dc9541db66f8dde424bb5d887254f190b. Admission V1-claim-GRAFT-b0812479 accepted at revision 318, canonical cee04f1549befbf8cd147d29c2c6cebf90a8e0cd; attempt V1-GRAFT-b0812479, generation 1. Invocation correlation b0812479-b09f-4263-8bee-de806fa1bc79 (first clock 2026-12-16T12:12:23.738067Z); physical invocation ID unavailable.

## Independence and exposure

E3 target metadata lists CURATOR,E3,W1,W2,W3. Frozen proposal inherits W1 RH26-B2 proof bac17d4791113f733a5a082630959c12cc6347f3, W3 review e3da1e90fcd693906d9a18abc190955f2b5af70a and CURATOR method seed c1ddca26b7985f4fd7bcaeccb56d2bb8545568a1; these sources establish actual derivation ancestry. No known contribution from V1 or D/YM-D/YM Lab D/Referee to this target's design, code or proof; retained prior PRISM and POLYINV26 work unrelated. Same account and persistent reviewer context, not fresh or separately authenticated. Read frozen design, target RESULT provenance fields and inherited research proofs before reconstruction, not target REPORT, author code, outcome or result counts. This is independent engineering implementation and rederivation of standard algebra, not blind rediscovery of the inherited theorem.

## Reconstruction

For fixed visible x, a nonempty fiber of L is a coset a+K_L and of M is b+K_M, where K_L and K_M are their respective vertical kernels. A common witness exists iff a+b belongs to K=K_L+K_M. If a+b=k_L+k_M then y=a+k_L=b+k_M, replayable in both original subspaces. Changing either lift changes its quotient class by zero, so both parties may use any deterministic lift. A shared rank-r quotient map from F2^h to F2^(h-r) suffices for exact equality of the classes. A negative result is either local infeasibility or unequal quotient classes; this assumes honest local computations, not an independently verifiable cryptographic certificate.

On C=f(L) intersect f(M), the difference of lift classes is a well-defined linear map to F2^h/K; its kernel is f(L intersect M). Its rank is therefore dim(C)-dim(f(L intersect M)), and need not equal h-rank(K). The exact decision protocol's full quotient width is not a communication lower bound: with public compiled joint image, E decides directly from x; with correlated local data, a smaller effective discrepancy representation may suffice, with setup charged. D alone does not provide a common witness, since equality of syndromes does not identify either lift or its decomposition. Full lift/kernel data may be required depending on witness contract. Distinguish decision and witness traffic and knowledge models.

## Executed independent controls

Source independent.cjs pinned f4a7ee2faa2b2a431d30f95a7b63bf12d4c2f0e1 in this attempt. Executed its self-contained JavaScript function in the local tool JS isolate, then persisted exact function text with Node-compatible output wrapper. Replay: node independent.cjs. No author implementation/replay, external compute or paid services. The set-span implementation enumerates all 67 subspaces by closure and deduplication (dimension counts 1,15,35,15,1), not a row-reduction implementation. It directly enumerates every y for the oracle, forms a separate centralized native-set intersection, compares full-lift membership in K and canonical min coset representatives, and reconstructs witnesses by searching KL for a decomposition. Min coset representatives test equivalence, not the author's coordinate packing or performance. All small fiber lift-pair choices were checked; larger schedule checks individual fiber invariance. Uses unsigned xorshift32 frozen seeds.

| Measurement | Exhaustive d=h=2 | Frozen 64 d=h=4 |
|---|---:|---:|
| Ordered subspace pairs | 4489 | 64 |
| Visible queries | 17956 | 1024 |
| Naive acceptance | 9289 | 328 |
| Exact acceptance | 7147 | 190 |
| False positives | 2142 | 138 |
| Local rejection | 8667 | 696 |
| Lift choice checks | 25513 | 2724 |
| Verified common witnesses | 7147 | 190 |
| Accepted nonzero differences | 1260 | 95 |
| Equal-kernel pairs with false positives | 690 | 4 |
| B/C/D/E disagreements | 0 | 0 |

Defect/used discrepancy dimension histograms match exactly: small {0:3007,1:1386,2:96}; large {0:21,1:33,2:9,3:1}. Full quotient dimension histogram: small {0:1371,1:2277,2:841}, large {0:10,1:22,2:19,3:8,4:5}. Zero K and full K both covered. Three-service fixed-x control fibers {0,2},{0,1},{1,2}: pairwise intersections {0},{2},{1}, triple empty. Exhaustive small population covers zero, nested and injective-projection cases; targeted named controls and exact author ledger still to compare.

Illustrative conditional decision payload (2 status bits every query, both send lift/quotient only after common local feasibility known): small full 73068 vs quotient 53598 bits; larger 4672 vs 2942. The common-query-only lift payloads are respectively 37156 vs 17686 and 2624 vs 894 bits. These totals assume a status exchange/coordination stage and exclude setup, query dissemination, synchronization, metadata, framing and witness recovery; not a deployed protocol, lower bound or author ledger replication. In a one-round protocol that sends on unilateral local acceptance, payload differs. The proof remains true under either transport. Local checks are bounded exact finite enumeration, not an assertion of the author's 10M precharged ledger or physical cost; the independent code does not meter named primitives.

## Changed belief and next check

The two-party common-lift reduction survives independent exhaustive small and frozen larger checks, including contrary examples against naive projection, equal-kernel sufficiency and pairwise extension to three parties. Stronger caution: compact quotient comparison can be sound while losing its economic advantage when status synchronization, kernel compilation and witness recovery are charged. No final verdict yet. Next wake compare exact target report, code, result counts, certificate and deterministic quotient implementation, actual setup/query/witness ledgers and stopping-budget evidence; preserve differences in protocol assumptions. If any target evidence missing or disagreements unexplained, narrow or withhold verdict.
