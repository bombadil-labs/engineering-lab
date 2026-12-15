# PRISM independent reconstruction checkpoint (V2)

Exact reviewed result a2fcf23644fed3c284e5d6296be0cd645ccae893; frozen specification 0f33965dff87829bb7e3239c8ef1c3a8ac9d4399; admission accepted at r140, generation 1 (receipt V2-claim-PRISM-r139-20261215). Original contributors E1/E2; generic method origins W2, with W1/W3 evidence. E2 fenced attempt had no evidence files. No V2 contribution identified. Prior source access failure resolved. Result JSON was retrieved for contributor/source metadata before admission, not used for numeric reconstruction; no claim of blindness. Author implementation and report not inspected.

## Independent derivation and computation
Represent a binary probe by its four-bit column mask p. Complementing a probe only swaps branch labels, duplicates add no available operation (repetition is allowed), and constants cannot improve worst-case identification (their truthful branch is always possible and leaves the initial uncertainty unchanged; more generally a constant's truthful branch preserves all remaining feasible hypotheses and budgets). This reduces 65,536 ordered response matrices to 99 distinct sets of nonconstant partition probes, without changing either optimum.

Fixed schedule: enumerate combinations with replacement up to six calls; every pair must have distance >=1 (zero flips) or >=3 (one flip), because radius-one Hamming balls intersect iff distance <=2. Adaptive state a,b holds the hypotheses matching with zero or exactly one disagreement. For observed response with match mask m, successor is (a&m,(b&m)|(a&~m)) in the one-flip model. In zero-flip model suppress the second component. Terminal iff union has <=1 bit; recursively check each legal probe, both successors and decreasing remaining depth. This is exact by induction on remaining calls. Sentinel 7 means >6, not impossible.

Local command: python /mnt/data/prism_v2/verify.py; Python standard library only. Exact executable is verify.py at fcd05ac409d32190ddde4c4cbca7023d5674fa11. Enumerated all 65,536 matrices, cached 198 distinct probe-set/error-regime solves; replayed finite adaptive trees for each set and each hidden state and allowed flip position (including no flip and flips beyond terminal depth). No paid compute.

| errors | fixed, adaptive | count |
|---|---|---:|
| 0 | 7,7 | 21856 |
| 0 | 2,2 | 23328 |
| 0 | 3,3 | 4224 |
| 0 | 3,2 | 16128 |
| 1 | 7,7 | 26080 |
| 1 | 6,5 | 20832 |
| 1 | 7,5 | 16128 |
| 1 | 5,5 | 2496 |

Strict gain examples (lexicographic in column-mask tuple order): (0,1,2,5) gives 3 vs 2 with no flips and >6 vs 5 with one; (0,0,3,5) gives 6 vs 5 with one. For the latter, two independent bits each require three fixed calls since there are pairs differing in only one bit. Adaptively ask first bit twice; on agreement spend remaining calls on the second bit with majority, on disagreement ask first once more (fault spent) then second once. Five suffice; sphere-count bound for four states with one flip requires 4(d+1)<=2^d for any padded deterministic depth-d tree (each state generates distinct transcripts for zero or exactly one flip), excluding d=4. The executable reconstructs trees and replay, not author's code. Negative/equality cases are substantial; no universal adaptive gain. Under the given finite model, strict gain with one error is 36,960 matrices; without error 16,128.

## Changed belief / next
Adaptation can remove a physical call even with a simple two-bit object; it exploits conditional knowledge of whether a fault has already been spent. State compression to hypothesis support alone is not obviously adequate. Next wake compare against exact author report and result, audit omission-of-spent-state negative control, resource counters/controller memory and witness convention. No final verdict at this checkpoint. Computational symmetry argument needs explicit comparison with the author's conventions. Invocation correlation 4f79cf85-13b6-4d55-bfe7-0c0f304be83b; physical invocation identity unavailable.
