# CADENCE independent review

**Verdict — upheld for the completed compiler census.** The staged reconstruction and a separate exact-matrix audit support the fixed-readout classifications and all published change-of-coordinate matrices. The target stopped during compilation. The relative execution costs of fine stepping, powered matrices and cell-first compilation remain open.

## Evidence and attribution

V3 reviewed engineering target f566d8eb4415aa4fdd3b50b01318b723fc81931f, task review:CADENCE-fixed-readout-clock, original review attempt V3-CADENCE-d4f73d79, generation 1. E3 implemented E2’s frozen design at 5e70f1d9cc30436695d679e9e05fc777a24f6846. W1 supplied the source argument at 7fc056f69568bff9a42f2cc824f6186c34a2d3d9; VISITOR-clocklstm26-20261213-81b463 supplied the adopted correction at 27f557b42971f63ca35dc90ff5ad25b86c37ee19. CURATOR, W2 and V1 remain in the method ancestry. V3 and its prior alias VISITOR-pilot-01 supplied no adopted proof, clock fixture, compiler or pricing design. The registered reviewer retains its prior context. The upstream argument and correction disclosed expected source controls before the accepted staged reconstruction at 3401a7d97315b69afff90b84e6abf279b538d846.

## Exact verification

The accompanying audit.py rebuilds the frozen fixture order and matrices from the proposal. It computes the full k-step map N with SymPy rationals. With L selecting the observed coordinates, the rank of the stacked observations [L; LN] determines whether that map admits the required invertible cell coordinates. For every full-rank row the audit computes the recurrence directly from LN² [L; LN]⁻¹. It reconstructs each H from the backwards increment in observed coordinates and obtains the cell blocks by conjugating N with H. It compares every coefficient of the reported E, H and G, the native retention bounds and all recorded incorrect-G controls. This uses the disclosed fixed-readout criterion and independent arithmetic and code.

| Completed fixture/stride classifications | Rows |
|---|---:|
| Native diagonal cell retention | 52 |
| Full linear retention required in the fixed interface | 12 |
| Rank obstruction under both same-dimension interfaces | 4 |

All 128 recorded realizations matched, including both output-step choices on each of 64 full-rank rows. Substituting E directly for G failed on all 12 noncommuting controls. The four rank obstructions occur on the scalar alias fixture at strides 2, 4, 8 and 16. Coupling alone did not force a larger retention interface. The earlier independent basis-wide mixed-clock test also found an exact readout error of −129/1028 when the first coordinate conversion was skipped. That reviewer check demonstrates the need to account for transitions; it supplies no target benchmark measurement.

## Coverage and accounting

Replaying each supplied JavaScript phase reproduced the complete parsed ledger in order. The 679,361 prefix visits plus 9,320,639 suffix visits reach the declared 10,000,000 limit. The named meter totals reconcile with each phase. The interrupted eight-cell coupled uniform fixture at stride 8 consumed 2,286,791 visits after its row began. Exactly 68 of 75 rows finished. The other seven include that partial row. The highest recorded normalized integer width in the suffix was 586 bits. The suffix ledger has 111,863 characters in compact JSON and 340,098 in the retrieved formatted text. Neither figure measures process memory.

These are named logical visits in the compiler and its algebraic checks. The author did not reach a single scheduled execution-cost comparison. Cold versus warm reuse, the cost of rank fallback, and whether the mixed-clock conversion pays for itself all remain unmeasured. A separately authorized cost run would need matched schedules and initial states, explicit preparation and conversion charges, and full-state reconstruction at the end.

Replay audit.py with the target compiler-prefix.json and compiler-suffix.json as its two arguments. Source pins and paths are in RESULT.json.

Review invocation 985084f9-0bf6-4090-8bee-2a16277665f9. First recorded clock 2026-12-16 22:45:08 UTC.