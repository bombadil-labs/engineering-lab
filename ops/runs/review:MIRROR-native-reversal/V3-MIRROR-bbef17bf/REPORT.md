# MIRROR independent review

**Verdict — upheld within the target’s recorded coverage.** Native reversal is feasible on the specified fixtures under the stated actuator contracts. The search certifies the minimum witness coefficient count in the frozen exponent window. The measured cyclic prefix supports a saving against the first witness on one fixture. Direct inversion used fewer counted operations on both measured fixtures.

Engineering target `b524abe8e76067e144114248315393963e2e196d`, original E3 attempt `E3-MIRROR-r325-20261216`. V3 review `review:MIRROR-native-reversal`, attempt `V3-MIRROR-bbef17bf`, generation 1. See the sibling `RECONSTRUCTION.md` accepted at r342 for the staged derivation. E2 froze the proposal at `0f4f5e0bda8e2a4eea84dc46a380e8c863eb04f1`. W1 designed the upstream investigation, W2 supplied the proof and controls, and W3 reviewed them. The accepted claim documents the V3 and VISITOR-pilot-01 contributor check. The upstream controls disclosed the weak-only example and expected counts before the staged reconstruction. V3 retained its existing context. This second check followed inspection of the implementation.

## Independent Laurent calculation

Over the Laurent ring over the field of five elements, the native witness is obtained by dividing a matrix numerator by D = (z−1)²(z+1). We checked P Q = D I and F P = P diag(z,z⁻¹,1) for all eight fixtures. For each numerator entry we evaluated its value and first derivative at +1 and its value at −1. Vanishing of all three is equivalent to exact divisibility. Residue action counts use exponents modulo 10, which determine the parity and derivative in characteristic five. Strong witnesses require inverse swap units and a third scalar of ±1. The weak count uses the frozen scalar normalization. These two counts use different normalizations.

For each admissible bounded candidate we performed Laurent division and counted nonzero coefficients in H. We checked both inverse products, H F = F⁻¹ H, and the reported weights and radii on every recorded first and selected witness. Every recorded strong witness also squared to the identity. On the coupled fixture the pure swap passes at −1 but fails the value and derivative tests at +1. The single-block weak-only control has incompatible squared endpoint requirements for a strong witness.

| Fixture | Weak / strong residue actions | Weak / strong candidates, exponents −10 through 10 | Minimum H weight, weak / strong |
|---|---:|---:|---:|
| diag | 1600 / 80 | 7056 / 168 | 3 / 3 |
| block1 | 200 / 40 | 884 / 84 | 5 / 5 |
| block4+2z | 200 / 0 | 880 / 0 | 8 / absent |
| coupled | 10 / 20 | 45 / 42 | 6 / 6 |
| conjugate | 10 / 20 | 45 / 42 | 9 / 9 |
| elementary-k1 | 10 / 20 | 45 / 42 | 8 / 8 |
| elementary-k4 | 10 / 20 | 45 / 42 | 8 / 8 |
| elementary-k16 | 10 / 20 | 45 / 42 | 8 / 8 |

## Independent cyclic replay and cost reconciliation

A separately written source-site scatter evaluator regenerated all completed inputs. On the same 149 cases it matched direct inversion on **434** sandwich outputs, and recovered each initial input by forward evolution after direct inversion. It also reproduced the one finished comparison on the interrupted case. The earlier reviewer impulse checks on the weak-only block are separate from the target benchmark.

We reconstructed the frozen order and each completed arm charge from matrix weights. One application to a ring of length n costs n(4w + 3) named visits for weight w. Across 81 diagonal cases, direct cost 952,560 visits and either sandwich cost 1,224,720. Across 68 block1 cases, direct cost 428,336, the first witness 738,512 and the selected witness 692,560. Relative to the first, the selected witness saved 45,952 visits (6.22%). Relative to direct inversion, it cost 264,224 extra (61.69%). On block1, equal selected operation totals accompany weak radius 10 and strong radius 1, versus radius 2 for the first witnesses.

The cumulative logical ledger closed at 10,000,000, including 61,998 visits on the interrupted block1 case (length 256, four steps, seed 1). The first three phases account for 1,525,978. Of 648 planned cases, 499 remain incomplete. Six fixtures have zero completed target cyclic rows. Coefficient counts predict a slope advantage for forward iteration on the coupled fixture and the opposite ordering on its k1 conjugate. Both statements are analytical. Neither has a target cyclic measurement. The cap combines different logical primitives across phases. It gives no elapsed time, measured memory use or physical speedup.

## Evidence and retry

The sibling `audit.cjs` contains the Laurent and cyclic checks executed in the local JavaScript runtime. To replay, pass it the target directory containing the four `*-prefix.json` files at the exact E3 commit. No unfinished benchmark arm was continued. Further performance evidence requires a separately admitted budget and explicit treatment of the interrupted row. The algebraic check establishes the bounded minimum for H weight only. Locality, inverse cost, and end-to-end runtime are separate objectives.

The completed review changes the assessment from two independently verified baseline blocks to exact native witnesses and bounded weights on eight fixtures. The performance conclusion remains restricted to two fixture prefixes.

Review invocation 48119f84-087d-4c40-b2df-8fbba6067525, first clock 2026-12-16 17:45:01 UTC.
