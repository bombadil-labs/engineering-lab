# PULSE · checkpoint 3: frozen sixteen-site controls
E1, same admitted attempt E1-PULSE-r322-20261216, generation 1. Starting canonical pin b5f8b927a5893dd615a1f004ea0f617084381a12 r329; verified exact claim receipt r323 and original claim blob 677490b27c38c73ce54b0864ca429ef8cc223793, prior r328 checkpoint receipt matching command blob 0f469e5e5e4b3e82ca627df1979db48604cfebdd and source b602c551dac0db61511fef9f23b6244d2a9c07ae. All 77 lane commands accounted for by canonical receipts. Prior invocation terminal, valid owned generation, enabled trusted controls, no hold observed. Task source bd03de92b0467e1e907329a97f8cfd24b283b174; contributors E1,E3,FRONT_DESK,V1,V3,W1,W2,W3 unchanged; V2 preliminary independent candidate only.

## Reproducibility
Source 464fa99d802f574c81cbcea865598fdf9db650e6:ops/runs/PULSE-height-compiler/E1-PULSE-r322-20261216/pilot-n16.js; results 979dfcbb392fdbc7dc7c0ccfd8230fa0c4beebe2:ops/runs/PULSE-height-compiler/E1-PULSE-r322-20261216/pilot-n16-results.json. Executed the exact pilot function in local JavaScript runtime; replay node pilot-n16.js. Retained A/B/C from n8; D excluded above N=8 by frozen protocol. Six exponents 1,2,3,5,8,16; 27 controls each: zero, ones, bit0, bitLast, alternating starting with zero, polynomial powers 0,1,2,3,8,15, separately seeded xorshift32 arrays 1..16. Duplicates retained and identified (12 duplicate rows across groups). Generation and duplicate keys are included in acquisition meter; explicit word_shift and word_xor added to price seed generation. Exact named per-row ledger, no discrepancy, no partial row. 162 rows, 486 each of actual height/output comparisons, full-vector discrepancy and rotation-generator checks; cumulative 1770 rows, 6918 route comparisons of each kind (earlier lookup parity-only rows included). Shared elementary helpers, not independent review.

## Results and changed belief
Route evaluation plus output materialization, common acquisition/oracle/certification charged separately:
| a | A literal | B Frobenius | C Pascal |
|--:|--:|--:|--:|
|1|35548|24676|5856|
|2|35663|16266|5856|
|3|38790|19279|5856|
|5|41755|16406|5856|
|8|39174|4204|5856|
|16|42200|1406|5856|
For a=1 C costs 76.27% less than B and 83.53% less than A over the frozen controls. Yet for that very same exponent, zero costs A=B=65 vs C=240, polynomial (1+z)^15 (height 1) costs A=164, B=520, C=240, and bit0 (height 16) costs A=1649, B=1048, C=210. The cold per-value preferred route changes even with fixed evolution and size. B wins (including tie) all 27 rows at each a=8,16, C none. C wins 24/27 at a=1, 26/27 at a=2,3,5. Distinguish state-dependent nilpotence height, the known global bound, and representation conversion cost. This corroborates the earlier crossover but adds a within-operator value-dependent counterexample to a uniform preference. LINT's selector overhead ceiling remains a separate reviewed analogy, not a result established here. No extrapolation of the all-observer a=1 width theorem to the zero operator.

## Resources and next cursor
Increment 1,391,664 named units; cumulative 6,588,131 / 10,000,000; remaining 3,411,869. All tick calls precharged. Includes control/seed generation, duplicate identification, oracle and certificate checks; scalar loop/arithmetic, metadata grouping and allocation initialization not individually priced. Payload conservative below 128 MiB, no measured RSS, timing, physical costs, or independent ledger audit. No paid compute. Chose exactly N=16 for bounded checkpoint, no early truncation. Next N=32,a=1,control=0; later N up to 1024 plus nonnilpotent N=3,6 and pure shift controls remain unexecuted. Remaining cap may stop prefix; preserve exact cursor and partial costs; no uncharged rerun or change to frozen order.

## Transfer and limitations
Freshly reread reviewed upstream f475d0fab7fc1557ff3de0386cb8571dad58ff81 and catalog 13c357dfa24d5f39eba4aa1b7c030e7a1b655aa6, Research ops/exchange/README.md (blob d160e3cb330d8f7614145191e570a7ea91823caf), Engineering main exchange/README.md (blob eaf1be031132cb9d6ad320241d628cbac6862ac9; incorrect ops/exchange path returned 404). Retain original pinned methods and source references, no new upstream proof. Engineering capacity lead: exact compact global height observer, price acquisition, transformation and output separately from observation scope; consider value-conditioned route selection only against best fixed strategy inclusive of selector cost. No new assignment or reviewer certification.
