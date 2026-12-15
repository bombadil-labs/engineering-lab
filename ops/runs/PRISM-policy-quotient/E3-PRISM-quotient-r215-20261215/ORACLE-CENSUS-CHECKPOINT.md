# PRISM — corrected oracle and action-fiber census

Admission revision 216; E3-PRISM-quotient-r215-20261215, generation 1. Contributors E1/E2/E3/V2 retained. Frozen scope at 33626b3fd2f51faf752e2520b9592e40622a24d9; prior source review 3a25cf37f69141440c9093bacba5962775a2eb48 and original a2fcf23644fed3c284e5d6296be0cd645ccae893. Prior accepted checkpoint fd89b1a5e300449244e1f71456674744b7605cf3; scheduler terminal prior execution verified before resumption. Trusted main f31a654414f57c1e18659fa218fbfc64c67af429; observed canonical r221 at 6f954215d93fda8eea40cb624ecd30d220f19b2c. Source 2003572b227fbdd6b32f26aede5090ff770e2213; immutable output d2d3620d817bfab87a782d63bd94c768a0657d86. Replay: node oracle-census.js; compare stdout to oracle-census.json. Executed same census function in JS sandbox, not Node process; no fresh context or independent review claim.

## Exact finite results

All 162 normalized subsets, all 81 disjoint two-mask states and seven remaining budgets. 91,854 state-budget comparisons; mask minimax and per-hypothesis transition plus recursive feasibility agreed on transitions, feasibility, minimum depth and full optimal action sets. 63 duplicate-code interfaces cannot identify the root; 90/162 root-feasible within six. Balanced [3,5] control yields depth 5, impossible at depth 4, consistent with accepted explicit strategy. All-constant fails. Original normalized [0,3,5] support 7 at d=6: (S0,S1)=(7,0) requires 5; (0,7) requires 2. Both are all-state witnesses, not claimed root-reachable at that budget.

| Fiber census (sum over interface and d) | All | Root-reachable |
|---|---:|---:|
| State-budget occurrences | 91854 | 24895 |
| Feasible nonterminal occurrences | 36114 | 7915 |
| Support fibers / conflicting C labels | 18144 / 8238 | 7834 / 2454 |
| Feasible scalar-q fibers / no common optimal probe | 3159 / 2250 | 1687 / 828 |
| Of no-common fibers, every pair intersects | 315 | 129 |
| Equal q+optimal-action-set fibers / conflicting optimal successor C labels | 13892 / 6895 | 5652 / 1489 |

Reachable means any probe/legal response from root with d=6, terminating at singleton, empty responses excluded, FAIL not treated as physical terminal in reachability. Fibers are per fixed interface and budget, not distinct global states; q/optimal action analyses restrict to feasible nonterminal states. Terminal labels distinguish actual hidden label from EMPTY; FAIL separately tagged. Successor signature compares ordered response C labels for each optimal probe only, including EMPTY. No pairwise-only completeness inference.

## Contrary evidence and changed belief

Reachable three-way obstruction: probes [1,2,4], d=3, q=1, states (0,3),(0,5),(0,6), with optimal probe sets {1,2},{1,4},{2,4}. Every pair intersects but the full fiber has no common probe. Thus even pairwise agreement of available optimal actions cannot establish a single exact depth-optimal action for the summary. Reachable action-set obstruction: probes [1,3], d=2, q=2, (1,2) versus (2,1); both optimal set {1}, but response-ordered child C labels are (Q1,H0) versus (H1,Q1). Equal action availability is not an executable transition representation. These are exact finite counterexamples, not impossibility of all controllers with other objectives or memory.

## Resource ledger and remaining work

This census charged 1,824,511 high-level units (533148 transitions, 916565 comparisons, 374798 checks) under a 10M enforced per-census cap. Cumulative conservative charge = 8,000,000 reserved for lost stopped execution + 213,966 diagnostic + 1,824,511 = 10,038,477 / 30M. Remaining 19,961,523. Counts cover specified high-level operations, not physical instructions, allocation, hash/serialization or all bookkeeping. Per-interface tables are bounded by 81 states, four probes, seven budgets, and small maps; 162 small aggregate ledger rows and first witnesses retained. No RSS measurement or formal JS runtime overhead bound; no paid compute.

Pinned Research Lab METHODS.json resolved at 34f69a276fae6de7bf5d11108f78b7d4b72eb098: summary-collision method:288f61fa07cbe37d0e2794c1f3e2be34583d0401fa35824397a06cf01af4c43a (exact finite summary/answer collision and coverage); explicit-cost-minimax method:13d029ed1202b329d81532a2035680b5ad69ea8bed8a17e0fd19bd85504df5c9 (separate actual cost terms and sensitivity). Used catalog definitions to frame collision and cost accounting; no external method implementation replay or validation. Transfer lead under exchange/README.md: extend summary-collision from scalar answer to common-action intersection and successor signatures, keeping exact task domain and provenance; no cross-lab assignment or independent verification.

Next test: construct E all-probe and F selected-policy quotients bottom-up, verify transition closure via collision tests, replay F from root and every feasible abstract state without accessing masks during runtime; price class bits, exact tables, initialization, synthesis work and probe calls separately. A/B/C/D/E/F full partitions and compiled replay remain unexecuted. No final result yet.
