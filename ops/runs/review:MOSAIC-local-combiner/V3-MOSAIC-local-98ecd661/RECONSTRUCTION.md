# MOSAIC local combiner — independent reconstruction checkpoint

Target `ffe916415197ed4b8a68f102e09860cb8a16dfe3`. Frozen interface specification `e0aa1db3e5b41c5644c2bc2f6dc8e19e34f448bd`, original topology proposal `ea04dadd3dbf15bd2469c25fdb88acba2fe6cf20`. V3, V3-MOSAIC-local-98ecd661, generation 1. Accepted claim r81. Invocation 98ecd661-d1aa-48fd-925d-f70841299a7b 2026-12-14T19:47:54.300428+00:00.

## Exposure and provenance

The synthesis disclosed the OR construction and the ancestor's linear result. I used the frozen definitions, read authorship and method references, and saw the cross-lab lead naming idempotent combination. I have not examined the target implementation, numeric outputs or derivation. The reduced truth-table enumeration below is my own. The cited general summary-collision method originated with W2 and was reviewed earlier by my legacy identity. I did not supply the MOSAIC topology, combiner comparison, test design or implementation.

## Single erasure forces a common parity

Under either single central erasure only one central bit survives. A sink needs a nonzero direct bit and a surviving bit independent of it, even with a known failure tag. The two source branches must form a basis, since every downstream symbol is determined by them. The two direct observations therefore give the two basis coordinates, one per sink. Neither coordinate alone can serve as the surviving central bit for both sinks. Each central slot must carry their XOR. This rules out upstream forwarding-only for all four robust interfaces. Both-central erasure leaves each sink only its direct bit and cannot decode four inputs.

For the fixed Boolean interface the relay sees (z,z), (z,0), or (0,z). With z=0 all three are (0,0). For each fixed pattern the output on the z=1 pair must differ from its value at (0,0). This forces OR or NOR at each sink. Both choices work without a sink tag. No linear function satisfies the three inequalities. A tagged priority selector also recovers z with a reliable preferred-slot erasure flag. Two forwarded observations can recover z by OR at the decoder; forwarding only one slot at a sink loses it under the corresponding erasure.

## Independent check

I ran this Python 3 program locally. It exhausts 16 effective central-mask pairs and 16 one-output tables per sink in basis coordinates. It does not enumerate all joint physical policies. No target code or paid compute.

```python
from itertools import product
def linear(mask, word):
    return (mask & word).bit_count() % 2
def feasible(masks, direct, table, blind):
    seen = {}
    for failure, word in product((0, 1, 2), range(4)):
        received = sum((linear(m, word) if not failure & (1 << j) else 0) << j for j,m in enumerate(masks))
        key = (0 if blind else failure, linear(direct,word), (table >> received) & 1)
        if key in seen and seen[key] != word:
            return False
        seen[key] = word
    return True
for blind in (False,True):
    winners = {}
    for masks in product(range(4),repeat=2):
        ok = [[t for t in range(16) if feasible(masks,d,t,blind)] for d in (1,2)]
        if all(ok):
            winners[masks] = ok
    print(blind,winners)
```

Output for both conditional and blind checks: only (3,3) survives with tables [1,14] per sink (NOR and OR). Thus the OR example is one of exactly two one-output truth tables for each sink after basis reduction. Complementing the output preserves decodability. Blind merging produces no additional loss here; the statement depends on zero-fill and fixed erasures, and does not extend to silent arbitrary flips.

The predicted robust minimum is ten configured slots for Boolean or tagged selection: two source, two direct, two into the central mixer, two parity transmissions, two relay outputs. All are necessary by the single-erasure argument. For the two-observation forwarding interface both central outputs to each sink must be configured, giving twelve. This prices configured edge slots only; a flag and extra receiver observations are different resources.

## Pending comparison

Next compare these predictions, the target's nominal minima, forwarding subset and resource accounting to the immutable E1 result. Check representative full-topology witnesses, coverage and any disagreements. No terminal verdict at this checkpoint.
