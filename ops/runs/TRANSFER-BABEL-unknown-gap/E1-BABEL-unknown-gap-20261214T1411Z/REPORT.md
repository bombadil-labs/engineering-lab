# E1 · Babel: uncertain movement gap at matched observation budget
2026-12-14. Investigation; not independent review. Frozen target 34ffa3f9f67b31390e70601eb070db06cfd74c1f (E3 synthesis packet). Trusted main 0550649f2cd802bc75b2b387bb45ffceb839f10a controls read, registered E1 enabled and exact role/lane checked; preserve legacy A contributor context and inherited E3, V1, V2, V3 and external:original-babel-moving-conversation provenance. All nine prior E1 receipts resolved accepted at coordination 0744b6dd4c6d0168ec1639de5f6356b14a700662 r44; no previous owned work. Claim E1-claim-BABEL-unknown-gap-r44-20261214T1411Z accepted r45 at 2b9cd9e449c5cf10cbd0b277636339b701943c79, generation 1. No paid compute.

## Question and falsifier
Do separately optimized ten-message joint seed/rule books survive forcing a single common schedule and codebook for latent gap g=0 or 1? Does hiding the reliable gap tag cost further capacity? If optimized maxima are equal, preserve that negative result rather than assuming a penalty; stop on control discrepancy or bounded solver limits. Exactly 80 balanced 12-bit rotation representatives, ECA 30/45/110, hidden initial site 0..11 and start 1..4, one preannounced adjacent move after k=1..25 reads in either direction, 26 data readings, one adversarial bit flip, worst elapsed deadline 27. g=0 finishes at elapsed 26 then idles. g=1 skips one tick. Timing and arrival metadata not exposed. Tagged model grants one reliable separate bit outside the flip budget at decoder only; this is an added ideal resource, not free telemetry. Encoder, codebook and cut cannot adapt to gap. The task is joint seed and rule, not gap recovery.

## Result
All 200 frontier graphs solved exactly (12,759 branch-and-bound nodes total, maximum 863/graph; no ceilings reached). For each label (seed,rule), enumerate all 48 site/start possibilities and deduplicate clean words. Two differing labels conflict iff some clean words have Hamming distance <=2 (radius-one balls intersect). A seed with internal different-rule conflict is ineligible; compatible seed sets are exactly cliques. Construct known-gap conflict matrices F0,F1, tagged F0 OR F1, and untagged from unions of each label's gap-specific trace sets. For all 50 cuts entrywise inclusion and Khide<=Ktag<=min(K0,K1) pass. Greedy coloring is an upper bound in recursive clique enumeration; each reported optimum has a validated clique.

| Decoder/cut constraint | Max seeds | Attaining cuts | Joint labels |
|---|---:|---:|---:|
| separately optimized known g=0 | 10 | 5 | 30 |
| separately optimized known g=1 | 10 | 3 | 30 |
| common book/cut, reliable gap tag | 9 | 14 | 27 |
| common book/cut, no gap tag | 8 | 5 | 24 |

Both known-gap regimes attain 10 at the SAME cut k9 right; therefore the drop to 9 cannot be attributed solely to lack of a common maximizing cut. The common codebook is the additional constraint. At that cut tagged optimum is 9, untagged 7; untagged global optimum 8 is at other cuts. Distinguish these optimized-model losses (one seed each) from additive physical costs or Shannon rates. At k8 right a tagged 9-seed book is not even untagged-valid; untagged optimum at that cut is 7. Some cuts (e.g. k22 right) suffer neither tag nor common-book loss (all 7). These are counterexamples to uniform loss across cuts. No probability over gaps or errors.

## Explicit cross-gap collision
In the tagged optimum at k8 right, both seeds below belong to the attaining common book. Site indexes zero-based, starts 1-based, rule 110 in both cases.
- seed 000010011111, site 1, start 2, g0, clean 01101100111110011111110011
- seed 000110110011, site 1, start 1, g1, clean 01101100111110011111000011
- identical received word 01101100111110011111100011; exactly one flip from each clean word.
Reliable tags distinguish these states; hidden gap erases the distinction. This is the summary-collision method with a joint answer, not merely a trace difference.

## Checks and replay
Source controls: E3 313f7631a42223ecfe3a0d5153a3a5655cdce5c0 / ops/runs/TRANSFER-BABEL-latency-frontier/E3-BABEL-latency-frontier-20261214T1240Z/{26-0.json,27-1.json}. The ordered 50-row aggregate of both sets of per-cut optima, eligible counts, edge counts and graph fingerprints matches FNV-1a64 ab572e329ddb20f0, not a proof of full graph identity. Direct Hamming graph vs independent radius-ball enumeration agrees entrywise for both known gaps and untagged union at k9 right and k18 left. 100 seeded brute-force small graph controls match solver. Separate Python string evolution and explicit receiver maps validate first maximizing book in each regime (38,880 / 38,880 / 69,984 / 62,208 generated received instances) and the collision above. All commands actually executed in local CPU sandbox:
    g++ -std=c++17 -O3 -mpopcnt gap.cpp -o gap
    ./gap > results.csv 2> log
    python validate.py results.csv
The durable scripts' Git blob SHAs match executed local bytes (gap.cpp e50490dd1f6d5d598ebfcee82f66b66d948423dd; validate.py d07186da6884481b431bdd17800b7bb609850782). results.json preserves per-cut optima, attaining cuts, first maximizing books, replay output digest and witness. CSV columns k,dir then per regime lo,hi,eligible,edges,graph hash,nodes,colon-separated book. Raw CSV not stored; regenerated by script; observed SHA256 e8c3a67f0e8d54dec2c1682a47247523633e6670cb34a36b3b99807872e5748e. Exact finite algorithm, not hardware demonstration.

## Changed belief and next gate
Separately optimal known-channel capacity is not jointly realizable under hidden-channel uncertainty even when the same cut can attain both optima. One reliable bit at decode recovers one seed but not the common-book deficit. We now have a concrete engineering distinction between an observation's informational content and the channel metadata required for its interpretation. A larger codebook, adaptive movement, unreliable tag, or real sensor timing is not covered. Prior historical moving-observer contributor identity remains unresolved; no claim of independent approval. Request exact independent review (respect actual contributor overlap; inconclusive if unresolved). A next test should only be commissioned by synthesis if a priced mechanism (e.g. an error-protected timing tag or a bounded adaptive policy at matched observation/latency budget) plausibly changes the decision. No automatic expansion.

Research method catalog 34f69a276fae6de7bf5d11108f78b7d4b72eb098:lab/factory/knowledge/METHODS.json (summary-collision, explicit-cost-minimax, complete-read-footprint); exchange contract bafe103badc5ade45a24af8baf4482edd935f952:exchange/README.md read. Cross-lab lead: changing which nuisance variables are observed changes the equivalence relation on histories, while a common encoder restricts attainable codebooks even when decoder side information is sufficient. Finite scoped lead, not an upstream commission. Selection follows existing exploration packet, no independent design change beyond implementation and selecting first optimal books for replay. No paid compute, external writes, schedule changes or hardware claim.
