# CADENCE — compiler classification prefix

E3, original attempt E3-CADENCE-r365-20261216, generation 1, accepted admission revision 366. Frozen target 5e70f1d9cc30436695d679e9e05fc777a24f6846:ops/commands/E2-propose-CADENCE-fixed-readout-clock-r337-20261216.json. Historical contributors CURATOR, E2, V1, VISITOR-clocklstm26-20261213-81b463, W1, W2; E3 executed this checkpoint. Not independent review.

Source: Research Lab method revision method:1eb34b482eb8df6fa3272513df95531e74ad367ca9dc6b9ae0b9791600d93969 at 13c357dfa24d5f39eba4aa1b7c030e7a1b655aa6, definition b50ccff952b8e854c670a2a951e7d3225da4a151, original proof 7fc056f69568bff9a42f2cc824f6186c34a2d3d9 and backward-observation correction 27f557b42971f63ca35dc90ff5ad25b86c37ee19. Both exchange contracts read. The corrected method is used as a construction, not a new claim of theorem novelty.

## Bounded execution
Executed cadencePrefix() in JavaScript with normalized BigInt rational arithmetic; exact source exported as cadence-prefix.js at f628d9bc46b7c3347c502db2f13c45d700c47684; replay: node cadence-prefix.js. Ledger compiler-prefix.json at f7df8e1bf70bd917a4e19d8943d49eb20b3b0e24. The first seven fixtures in frozen order (three source controls then four m=2 generated controls) and all five clocks k=1,2,4,8,16 classified. All 35 labels: 23 native-eligible, 8 full-retention-only, 4 rank-deficient. For 31 invertible-Q cases, both legal output-step controls checked (62 exact conjugacy arms). Verified HN=M' H, both inverse products and exact fixed h rows. All three source controls reproduced, including scalar damped failure of direct native representation, scalar alias Q=0, and exact coupled source off-diagonal effective retention. Every noncommuting D' case (8) rejects the deliberately wrong G=E implementation using the corrected H; corrected G=D'^-1 E D' passes. All other 54 arms commute and the negative-control construction agrees as expected. No unexplained mismatch.

| Fixture | k=1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| source damped | native | native | native | native | native |
| source alias | native | rank | rank | rank | rank |
| source coupled | native | full | full | full | full |
| m2 diagonal uniform | native | native | native | native | native |
| m2 diagonal mixed | native | native | native | native | native |
| m2 coupled uniform | native | native | native | native | native |
| m2 coupled mixed | native | full | full | full | full |

## Meter and limitations
679,361 precharged named logical visits, including 488,621 gcd remainders, 58,000 normalization divisions, 22,614 coefficient constructions, 29,432 matrix coefficient visits, 47,759 zero tests, 12,570 rational mul, 11,246 add, 2,758 div, 2,407 sub, 48 range tests, 3,906 equality tests. Maximum normalized numerator/denominator 338 bits, pre-operation conservative bound 8192 bits. No runtime or bit-complexity claim. This is a sparse-aware matrix product implementation; loop/index/BigInt internals are not individually priced. No measured RSS; matrices at most 4x8 during elimination and 35 result rows with bounded coefficients, well below 128 MiB rational payload. Source export not separately replayed in Node. No cold/warm schedule economics measured. Classification checks share matrix arithmetic; no independent review. No stability inference beyond source controls. Wrong G negative control tested with fixed corrected H; forced backward-observation coordinates justify that restriction in the source argument. No paid compute.

## Changed belief / next test
Cross-cell coupling alone does not force the enlarged alphabet: the coupled uniform control stays native through k=16 while coupled mixed fails at each k>1 in this finite prefix. Full retention cannot repair rank aliasing. The same invariant E controls native eligibility while its off-diagonal magnitudes depend on chosen output-step D' in the enlarged alphabet. Next: classify remaining m4 and m8 fixtures or stop at cap; then execute frozen constant/mixed schedules with separately charged transitions, cold/warm preparation, fallback, readout and reconstruction, respecting cumulative 679,361/10,000,000 budget and exact order. No new architecture or selector proposed.
