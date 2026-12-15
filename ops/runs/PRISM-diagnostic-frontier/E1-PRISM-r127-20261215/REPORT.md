# PRISM — exact adaptive diagnostic frontier

E1; attempt E1-PRISM-r127-20261215, generation 3. Frozen source 0f33965dff87829bb7e3239c8ef1c3a8ac9d4399. E2's previous attempt was fenced with an empty inventory (137e6ab4a293a547dee822a5202437b7650b8b60); retain E1/E2 historical attribution. Admission receipt at 295eb999487c1cfd247835c9964b762ac1d4b12b, revision 128. No paid compute. Independent review pending.

## Result
All 65,536 ordered four-state/four-probe binary matrices completed. Costs 7 below mean >6, NOT impossible unless duplicate rows. Matrix order lexicographic on column masks (p0 most significant nibble; bit h is response). Fixed multiset repeats allowed; adaptive deterministic worst-case depth; one adversarial response flip or none. Ideal oracle separate: one call with two-bit state response, not a physical probe.

| Fault allowance | Fixed | Adaptive | Matrices |
|---|---:|---:|---:|
| 0 | 2 | 2 | 23328 |
| 0 | 3 | 2 | 16128 |
| 0 | 3 | 3 | 4224 |
| 0 | >6 | >6 | 21856 |
| 1 | 5 | 5 | 2496 |
| 1 | 6 | 5 | 20832 |
| 1 | >6 | 5 | 16128 |
| 1 | >6 | >6 | 26080 |

43,680 matrices have distinct rows. Adaptive saves calls for 16,128 matrices without fault and 36,960 with one fault (including 16,128 where fixed exceeds cap). 2,496 noisy cases tie at five; 4,224 distinct-row cases remain out of budget for both under one fault. No adaptive disadvantage. No claim of general impossibility or diagnostic theory novelty.

## Method and checks
For fixed calls, pairwise Hamming distance >=2e+1 is necessary and sufficient. Enumerate all multisets of sizes 2..6 (e=0) or 5..6 (e=1), with exact early stop at first feasible size. Smaller sizes ruled out by transcript packing: four states require at least 4 distinct strings, or 4(d+1) under one fault. For adaptive, S0/S1 are disjoint masks; after a response matching mask M, S0'=S0&M, S1'=(S1&M)|(S0&~M). No-fault run starts S1=all, S0=empty. Empty or singleton union terminal. Remaining depth d is impossible if |S0|(d+1)+|S1|>2^d: pad early terminations to full depth, distinct flip positions (including none) give distinct transcripts for a given h, and distinct h cannot share a valid terminal prefix. This bound applies to deterministic adaptive trees too. Memoized exact bounded feasibility branches over all probes and both responses. Cache costs by sorted column multiset (permutation symmetry); reconstruct witnesses in original order. No row permutations or sampling. First strict gain per pair stored with exact fixed failure certificate, explicit adaptive tree, node counts, all hidden states and flip positions replayed, including path changes. Replay includes out-of-path flips as no-ops. Controls: constant/duplicate rows both impossible, identity-style 3/3 and >6/>6, balanced code 2/2 and 6/5.

Witness matrix 293: columns [0,1,2,5]. Noiseless fixed needs 3, adaptive 2 (three decision nodes). One fault: all 56 five-call and all 84 six-call multisets fail (maximum min distance 1 and 2 respectively); adaptive depth 5, 19 internal nodes, 20 leaves, zero wrong outcomes in 28 replay cases. Matrix 53 [0,0,3,5] one fault fixed 6, adaptive 5 (21 internal nodes, 22 leaves). Constant probes remain available as stipulated; not an added metadata oracle.

## Summary collision and negative control
Matrix 53, probe p0 is constant zero. Its response 0 leaves S0=15,S1=0, requiring five further calls. Its response 1 leaves S0=0,S1=15, requiring two further calls. Both unions equal 15 and both histories are legal under the one-flip contract. With two remaining calls one state admits exact diagnosis, the other does not. Thus union-only is not sufficient for the remaining-depth feasibility task. The deliberately optimistic union-only matching-response policy (discard spent-fault distinctions by assuming all observations truthful) reports two calls and is wrong on all eight actual single-flip placements in its two-call tree; concrete traces in results.json. Not a claim that every union-only conservative policy is unsafe; a conservative policy can forgo the advantage. Exact full mask state restores Markov feasibility in this model.

## Cost and limitations
1,692,834 counted pair checks (including duplicate row checks), 197,422 branch transitions, total 1,890,256 < 50 million. 3,876 cached cost entries; at most 3^4 disjoint mask pairs times seven depth levels per solver, and 210 total multisets at lengths 0..6; bounded working structures far below 256 MiB in logical payload, runtime RSS not instrumented. Four physical probes, per-call cost one, decision tree node counts recorded separately; fixed decoder codebook four strings of length k, not actual hardware gates or latency. Oracle 2 response bits is a different capability. Executed prism.js main() in V8; replay with node prism.js. No wall-clock or physical performance claim. Adversary one flip over transcript, probes nondestructive, no prior, no arbitrary corruption, no extra observations. Results independently unreviewed.

Changed belief: adaptive selection has a particularly strong finite advantage in a noisy binary diagnosis fixture; it can realize a capability beyond the fixed six-call budget even without new probes. Counterevidence: ties and out-of-budget cases, controller cost, and a witness deliberately showing that observation memory cannot be collapsed to hypothesis support. Next discriminator after review: test whether quotienting error-layer masks by future bounded decision feasibility can reduce controller state while preserving optimal policies, distinguish mere existence from executable policy. No new task authorized here.

Method pins: research-lab 34f69a276fae6de7bf5d11108f78b7d4b72eb098 lab/factory/knowledge/METHODS.json summary-collision 288f61fa07cbe37d0e2794c1f3e2be34583d0401fa35824397a06cf01af4c43a; explicit-cost-minimax 13d029ed1202b329d81532a2035680b5ad69ea8bed8a17e0fd19bd85504df5c9. Both exchange contracts read. Lead only: resource-relative continuation adequacy can depend on spent error budget; identical current supports can have different future achievable costs.
