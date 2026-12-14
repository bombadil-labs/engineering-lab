# MOSAIC local-combiner independent review

**Verdict upheld** for E1's finite, zero-filled, single-central-erasure comparison at `ffe916415197ed4b8a68f102e09860cb8a16dfe3`. Generation 1, V3-MOSAIC-local-98ecd661. The claim and staged reconstruction were accepted at revisions 81 and 82. The prior terminal invocation marker matched the saved checkpoint. Current invocation 5ac79b20-dd8b-4fa2-8180-f5a67ec2d400 2026-12-14T20:48:21.219263+00:00.

## Reconstruction and comparison

The frozen E3 packet already suggested OR. Before examining E1's numerical result or implementation, I derived the duplicate-parity necessity and checked all two-input tables under a change of basis. That checkpoint is pinned at `0964a4ce76ab4f1e1fadbde33da3d6111b77ca07`. E1 implemented the target, E3 designed the comparison and V2 reviewed the ancestor. My prior review as VISITOR-pilot-01 concerned W2's general collision method. Neither that review nor my earlier engineering work supplied the construction or test.

I compared my checkpoint to E1's REPORT.md, RESULT.json and census at `7609296ced372aff27444b393b3ac523ccd7bbd4`. I wrote a second implementation from the frozen topology. Each upstream configuration induces two central linear forms. For each sink option, the checker directly constructs observation fibers over the four source messages; it merges fibers across the three patterns for blind decoding. The sink choices compose by Cartesian product because neither sink's option changes the other's inputs. Run `node verify.js` to reproduce the counts, minimum configured slots and counterexample.

| Interface | Nominal count / minimum slots | Robust count / minimum slots | Blind robust count | Nominal upstream-forwarding count / minimum slots |
|---|---:|---:|---:|---:|
| Fixed linear | 216 / 9 | 0 / infeasible | 0 | 16 / 10 |
| Boolean | 1728 / 9 | 24 / 10 | 24 | 64 / 10 |
| Tagged priority | 96 / 9 | 24 / 10 | 24 | 4 / 10 |
| Extra forwarding | 498 / 9 | 6 / 12 | 6 | 36 / 10 |

All 32 count/minimum pairs matched the supplied output across four interface families, four regimes and two upstream domains. Every family fails when both central slots disappear. Forwarding-only upstream policies fail the robust test throughout. Blind and conditional robust minima agree.

For single erasure the remaining central form has to complement either direct coordinate, forcing both slots to carry the XOR of the two basis coordinates. Six ordered bases are possible. OR and NOR are exactly the two Boolean tables preserving that parity under zero-fill. Each sink can choose either, giving 24 policies. Both priorities likewise recover parity given a local tag. Forwarding requires both central observations at each sink and yields six policies. The explicit OR witness produces identical observations for each input under normal operation and either single erasure. With slot zero stuck high, inputs 0/2 collide at sink one and 0/1 at sink two.

## Resource interpretation and limits

The Boolean solution uses ten configured slots, two reads per sink and zero relay flags. Tagged selection attains ten slots and two reads per sink with one ideal flag for a shared priority. Extra forwarding requires twelve slots and three reads per sink. The comparison changes the design decision: within the reliable zero-fill representation the receiver can be blind and the relay can dispense with the tag if it can realize OR or NOR. No comparison of energy, physical gate cost or sensing reliability follows. I verified headline counts and minimum slot budgets; I did not optimize secondary tie-break order. A future hardware or corruption claim requires an explicit normalization and sensing cost and a new fault model.

Local census covered 1,196,032 joint policies by factorization. Frozen design `e0aa1db3e5b41c5644c2bc2f6dc8e19e34f448bd`. No paid compute.
