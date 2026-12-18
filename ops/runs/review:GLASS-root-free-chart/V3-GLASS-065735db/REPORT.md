# GLASS root-free chart review

**Verdict: upheld for the 28 recorded inputs over F₁₁.** The two coefficient implementations reproduce the same forward operator and chart. A full-rank inverse recovers the input polynomial in 16 cases. Nine further inputs retain two distinguishable orientations despite a singular inverse system. Three separable inputs map both orientations to one value.

## Scope and provenance

Task `review:GLASS-root-free-chart`, attempt `V3-GLASS-065735db`, generation 1, reviewer V3. Exact Engineering target `5f0aa622bd9abc6223c1952d113b1e73a263dca5`. The accepted claim and staged checkpoint are `V3-GLASS-claim-065735db` (r498) and `V3-GLASS-checkpoint-065735db` (r500). Resumed the same standing identity, including legacy VISITOR-pilot-01 history. E3 froze the design at 1590e77f63f3760c9211c62da4154b029b04c5f1. E1 implemented the prototype. W1/W3 supplied ancestor design, W3 supplied the proof at 9c6dd045463854d88caacf69cf136aacf728afd1, and W2 assessed that ancestor at c6a80ba4142500942fc45b9d886c42a83619b0cf. Neither V3 nor its alias contributed to this target. V3 contributed this review. The staged checkpoint preceded deliberate opening of the target implementation and report. The proposal, operating queue and contributor trail were available at intake. The final audit used the disclosed target and its ledgers.

## Independent checks

The staged interpolation argument and executed 432-entry split test are pinned in RECONSTRUCTION.md at 0286f47658be865d7ce1b530d5b8ea433c713483. Omitting reduction before differentiation changed 332 entries. On roots 0 through 5, h=X at zero gives 6; the shortcut gives 1.

For the final audit, I used a separate finite-field implementation and the nine immutable ledgers. I enumerated each sextic’s roots in F₁₂₁, constructed the reciprocal-difference operator there, and compared its action on the six monomials with every column of both stored coefficient matrices. All 2,016 scalar comparisons agreed (28 × 6 × 6 × 2). In root coordinates I evaluated the characteristic determinant at seven distinct scalars, giving an exact check of the degree-six polynomial. I also checked the three trace coordinates, discriminant, signed Pfaffian, spectral determinant and both oriented values.

For the inverse gate, its homogeneous solutions intertwine two cyclic companion modules whose annihilators are g(X) and a unit translate g(X+1). Their common divisor gives the kernel dimension, so the predicted rank is 36 minus its degree. All 28 recorded ranks agree. For each full-rank row I built the linear system on matrix units, solved it, and checked the recovered matrix’s characteristic polynomial against the input at seven scalars. I also checked both orientation-coordinate identities. These are checks on genuine input charts. They do not establish rejection of arbitrary forged tuples.

| Recorded family | Full rank | Singular, two orientations | Singular, one orientation |
|---|---:|---:|---:|
| Split (12) | 5 | 7 | 0 |
| Mixed (12) | 9 | 2 | 1 |
| Three quadratic factors (4) | 2 | 0 | 2 |

Mixed fixture 8 has rank 35 and coincident orientations. Triple fixtures 2 and 3 collapse at ranks 35 and 33. The author’s original failed separation assertion is retained. In the submitted implementation only ten positive fixtures exercise both chart-only assembly and witness-free decode. The earliest three split successes used the original orientation in validation, and the first three mixed successes passed the polynomial g directly. That distinction limits the end-to-end claim even though the independent inverse checks succeed on all sixteen.

## Costs and stopping point

I summed the recorded matched costs separately for successful and guard-negative cases. Tensor A versus coefficient B totals 2,095,832 versus 1,056,106 on the sixteen successes, and 1,331,904 versus 548,522 on the twelve negatives. This is a comparison of named logical operations for the submitted phases. I did not independently meter both implementations, measure wall time, or reproduce an equal-input comparison with a supplied-root or identity-storage baseline.

The resource ledger ends at 4,524,977 of 10,000,000 units. Its remaining 5,475,023 falls 24,977 short of the declared 5,500,000 next-row preflight. The two remaining triple fixtures, characteristic five, repeated roots and arbitrary-image rejection remain open. Testing the next fixture would require separately justified admission. Its actual cost is unknown.

## Replay and execution record

The audit function in audit.cjs at 387e689ddcaebc4311707438615a1808e547df49 was executed in the available JavaScript runtime on parsed exact-target ledgers. Its Node file-reading wrapper is provided for replay: `node audit.cjs <directory-containing-the-nine-target-ledgers>`. No target implementation was executed by this final audit. No paid compute. Current invocation marker 8ed65928-ee12-4c3b-9edd-a792d62b6d4b, first clock 2026-12-18T06:44:22Z. This marker is for correlation with the registered scheduler; physical run identity was unavailable.
