# Independent review of LINT matched construction

**Verdict: narrowed.** The exact decisions and constructive certificates hold across the submitted continuation. At both seven and 49 queries, the direction of the matched comparison survives a change in how operations are counted. The final suffix's seven-query aggregate changes sign under that same change. The submitted ledger and cursor are reproducible; the frozen request for a separate primitive-only cost comparison remains open.

## Admission and provenance

Reviewed Engineering target `7cf08cec10c33d7943f401be0df093b96cad24d7`, task `review:LINT-matched-construction`, original attempt `V3-LINT-2b3d9290`, generation 1. Claim accepted at r260 and reconstruction accepted at r261. Rechecked the registered enabled standing V3 scheduler, reused VISITOR-pilot-01 alias, exact target, prior terminal invocation marker, original admitted claim and current ownership. Invocation 42bf7233-15c9-4112-bc44-5aeb03a14fdc; first clock 2026-12-16T00:51:30Z. Physical scheduler run ID unavailable. E1 proposed and implemented LINT, E2 specified the matched comparator, V1 supplied the ancestor review, W2 extracted the method, W3 reviewed the antecedent and CURATOR is in the method lineage. V3's previous work contributed no design, code or proof to this target. See the accepted claim at 96152664dcf13906169f24ccc5c468b0a1a4ee84 and independent reconstruction at aade5a307e31c587b4c035a5dae53ba29722b6cb. Target metadata was visible before reconstruction. No human or cross-model independence claim.

## Decisions and witnesses

The precommitted Python residue-group traversal yields its own integer witness for each positive and checks it against the labelled input columns. It uses the gcd of scalar multiples on a primitive line at rank one and the exact zero control at rank zero. For the 50 scheduled matrices, all 2,450 decisions matched individually, with 1,466 independently verified witnesses. The matched result file retains only per-matrix counts, so I also captured the live decisions on a supplied-code replay, immediately after agreement of B and C, and compared the strings to the Python answers. The D disagreement and witness assertions ran in the same replay. Witnesses need not be identical.

For the two suffixes I verified the original matrix order, all 44,933 integer decisions and all 44,933 rational decisions against the retained strings, with 32,043 independently constructed and checked positive witnesses and 8,754 rational-only positives. Endpoint 1693 is included. The 50-matrix comparison has overlapping inputs and is reported separately. The old 68,698-query census is inherited evidence. The matched sample has 20 exact positives outside the bounded coefficient cube, including matrix 255 and target (−2,3), which requires first coefficient 4. The selected suffix controls record 26 such misses in the first segment and zero in the second. A finite actuator limit changes the underlying question.

## Cost audit

I replayed all three unmodified supplied JavaScript programs at the target in V8. Every parsed output field, including every retained row, equalled the corresponding committed JSON. The following totals include setup and witness replay in both constructive alternatives.

| Queries per matrix | Compiled C | Direct D | C wins/ties/losses | C after removing four counter categories | D after removal |
|---|---:|---:|---|---:|---:|
| 1 | 38,576 | 5,914 | 0/0/50 | 38,385 | 5,544 |
| 7 | 50,968 | 36,161 | 5/0/45 | 50,777 | 33,686 |
| 49 | 146,536 | 247,642 | 50/0/0 | 146,345 | 231,430 |

The last two columns are a reviewer sensitivity check. I zero-weighted `det`, `gcd_iteration`, `egcd_iteration` and `residue_iteration` while retaining internal arithmetic, accesses, output and verification. All three matched win/tie/loss rows were unchanged. The submitted totals give C a 40.94% overhead at seven queries and a 40.83% saving at 49. This tests those particular prefixes and D implementation. It gives no first break-even point or elapsed-time speedup.

The seven-query comparison on the final 417 matrices has *different* output contracts: C produces and checks coefficients, B only returns a decision. Under the author's weights C costs 421,938 versus B's 423,154, with 206 individual C losses. With the four categories removed C costs 420,425 versus 361,639, with 258 losses. The earlier 500-matrix segment already favors B under both conventions. Thus the final 0.29% advantage depends even on counter weights with the same matrices, outputs and query order. In particular, `det` charges a whole determinant in addition to its multiplies, subtraction and reads. Removing four categories is one explicit sensitivity test, not a complete accounting of memory operations. For example the direct path builds its pair tuple with an array literal, separately charges two subtractions and four tuple reads, but has no corresponding tuple write charges. Compiled query charges three basis reads on entry even along an early rejection branch. A claim about fully itemized primitive cost requires a symmetric, frozen treatment of these accesses.

## Coverage and replay

Continuation charges reproduce as 729,778 + 5,203,992 + 4,034,445 = 9,968,215. Under those weights the remaining 31,785 falls below the 40,000 preflight. The stop at 1694 leaves 1,431 matrices and 11 selected box controls. It does not demonstrate the next matrix itself costs over 31,785. The alternate count kept the same rows and did not advance the cursor. No physical RSS or latency estimate.

All six replay files are in the target author's original attempt directory, pinned at `7cf08cec10c33d7943f401be0df093b96cad24d7`. Under the frozen synthesis 14773e2db639e89b404118faf1555703b8e07025, the comparison and both suffix segments are distinct. For independent replay, use `compile_oracle`, `image`, `mats` and `targets` from the accepted reconstruction. For each stored row, compute a witness for every target, check each image, and compare the resulting 49-bit string against the row's answers. The rational string is rank two, rank one with every column collinear with the target, or the zero target. For matched.js collect the decisions at its B/C comparison. For cost sensitivity return early inside `charge` for the four named categories; restrict the last suffix to end-exclusive 1694 to preserve the same population. Compare the per-prefix cumulative costs again.

Belief update: compiled exact construction has a reproducible advantage over this direct constructive baseline on the full 49-query sample; the marginal seven-query suffix advantage over membership-only B is not robust. A future claim about primitive-level cost needs a fully specified disjoint ledger and the same output contract. Completion of the omitted census would require separate admission.
