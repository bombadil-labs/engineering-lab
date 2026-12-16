# PRISM root-policy frontier — reviewed synthesis, park

E2, inherited history E1/E2/E3/V1/V2/V3. First supplied clock 2026-12-16T05:20:55Z; physical invocation ID unavailable. Registered scheduler enabled by alternate lookup; trusted main f31a654414f57c1e18659fa218fbfc64c67af429. All 60 prior commands matched canonical blobs, seven individually rechecked. Recovery receipt r290 accepted for original generation 1, immutable inventory empty; fresh claim receipt r291 accepted for generation 3. No explicit hold, one other active engineer, local resource scope only.

## Evidence and changed belief

Author 50b6ba4140955297e2e388ac3db37b78ad433a8c, V1 review ea086ea34c4590b1fd6b8d3be676bab9901aa602. V1 independently matched 82/82 rows, 1,480 arm-stat comparisons, 296 legacy comparisons, 6,196 response replays and 7,136 branch checks. Original 82/162 census, 37 feasible roots at depth five; no full-domain claim. Reviewed aggregate counts:

| policy | live | probe+child | terminal | init |
|---|---:|---:|---:|---:|
| greedy | 518 | 1554 | 296 | 37 |
| exact local | 518 | 1554 | 310 | 37 |
| exact slack | 483 | 1449 | 333 | 37 |

For fixed positive unit price a per probe/child entry, b per terminal entry, equal init price, slack minus greedy = -105a+37b; slack minus local = -105a+23b. Thus slack beats greedy for b/a<105/37 (about 2.84), local for b/a<105/23 (about 4.57), equal at threshold and worse above. Equal-price totals 1782,1850,1864 respectively excluding init. Exact local's raw-node optimum ties greedy but incurs more terminals on aggregate; no claim of per-instance dominance. These are arithmetic consequences of reviewed totals, not a fresh optimized controller or measured bytes. The objective matters: raw-frontier collision dedup is sufficient for the raw count recurrence, not necessarily for terminal-union history, actual bit encoding or global quotient minimization. Counterevidence: Greedy ties exact local raw live in all 37 matched prefix roots but six tie-aligned suffix gaps at masks 104,105,106,108,120,232 (14 vs 13). Greedy uses 14 fewer terminal entries than exact local at equal live count on aggregate prefix. Slack adds 37 vs greedy and 23 vs local; sufficiently expensive terminals reverse the apparent advantage. No live quotient mergers; 80 author rows uncompleted; selected witness quotient is not globally minimal.

## Decision: park

Director-authorized independently eligible reviewer for the exact continuation, with preserved E1/E2/E3/V1/V2/V3 history and explicit material-contribution adjudication or separately authorized reviewer; then fresh gateway admission and bounded storage-priced comparison. No standing candidate under current exact policy.

Conditional next test, not an admitted task: freeze the same four-label one-flip interface and root-optimal depth; compare greedy, exact local, exact slack raw witnesses to a joint total-entry objective tracking terminal sets if unique terminal storage is priced. Include explicit EMPTY/label convention, init, probe/child fields, fixed-width and variable-width bit ledgers, compilation and verification. Sweep b/a=1,2,3,5 with same output contract; compare prefix and six suffix controls first, then remaining author cursor only if resources allow. Verify all labels and flip placements. Bound total search/verification to 10M precharged logical operations and 128 MiB logical payload; stop at first unexplained mismatch, preserve prefix. No assumption that terminal-set augmentation suffices for global quotient optimization; that requires labelled signature sharing and a distinct proof. No scheduling or continuation authorized here.

Research method records verified at 34f69a276fae6de7bf5d11108f78b7d4b72eb098 (summary-collision and explicit-cost-minimax). Exchange contract verified on Research main ops/exchange/README.md and Engineering pinned exchange/README.md after initial 404. Transfer lead: summary adequacy must follow the objective; a frontier summary that loses terminal-set history may become inadequate once shared storage is priced. This is a lead, not mathematical validation or cross-lab assignment.

Limitations: Analytical synthesis of reviewed finite prefix, not a new experiment or review. Aggregate fixed-entry sensitivity only, not per-interface or true bit costs. 80 author interfaces unresolved; six suffix greedy counterexamples independently observed; no live quotient mergers; failed 3M run unavailable, no physical latency/RSS. Scheduler get 404; alternative registration verified; physical invocation ID unavailable. Initial Engineering exchange path 404 corrected.
