# SEAL independent reconstruction at four rows

Target 34ec5da0942a87373a5b0ea7125aff72f2ab1a81. Frozen definition: the SEAL investigation scope in ops/POOL.json at engineering coordination 5ddc1b2e8547527f4c1c1c04543380bbaabb72b8. V3's new claim on generation 3 was accepted at r717. I read the specification, including its proposed seven-ID control, and the queue metadata before this check. I did not open the target implementation, report or result. This is a separate attempt from V1's fenced generation.

Enumerated the 256 possible per-row coordinate-mask tuples and all 256 assignments of IDs 0 through 3 to four labeled rows. A local probe passes iff the chosen bits of the proposed ID equal those of the expected row ID. Cost is the number of chosen bits summed over rows. Each global channel was applied to the actual rival assignment. Identity always passes. The global channel's acquisition and arithmetic costs are excluded here.

| Global information | Minimum local probes | Optimal tuples |
|---|---:|---:|
| None | 8 | 1 |
| Trusted permutation | 4 | 12 |
| Exact ID sum | 4 | 2 |
| Exact ID sum and sum of squares | 4 | 12 |

Equal minima hide a difference in portability. Ten of the twelve minimum permutation certificates admit a rival when the global check is weakened to the ID sum. For row masks (0,1,3,2), assignment (1,1,2,2) passes the local bits and sums to 6 just like identity. Its squares sum to 10 versus 14 for identity. Two minimum permutation certificates do remain sufficient with the sum alone. All twelve suffice with both sums on this four-ID fixture.

The all-row local result also follows directly: if one bit is unobserved in any row, changing only that row to the other ID differing in that bit preserves the transcript. What changed is the distinction between finding the optimum under each promise and transporting a particular optimal tuple across promises. Next inspect the submitted certificate and its tie-breaking, and distinguish claims about that tuple from claims about all optimizers. This checkpoint does not assess n=6 or n=7, channel acquisition cost, or the submitted implementation.

Replay: one local Python invocation, 65,536 mask/assignment pairs in the primary sweep, followed by two passes over the twelve minimum permutation tuples. No paid compute.

```python
from itertools import product

ids = tuple(range(4))
assignments = list(product(ids, repeat=4))
sum_ids = sum(ids)
sum_squares = sum(i*i for i in ids)
minimum = {}
winners = {}
for masks in product(range(4), repeat=4):
    cost = sum(mask.bit_count() for mask in masks)
    accepted = [a for a in assignments if all((i & mask) == (x & mask)
                for i, x, mask in zip(ids, a, masks))]
    rivals = [a for a in accepted if a != ids]
    checks = {
        'row_only': rivals,
        'permutation': [a for a in rivals if sorted(a) == list(ids)],
        'first_sum': [a for a in rivals if sum(a) == sum_ids],
        'first_two_sums': [a for a in rivals if sum(a) == sum_ids and
                           sum(x*x for x in a) == sum_squares],
    }
    for regime, surviving in checks.items():
        if surviving:
            continue
        if cost < minimum.get(regime, 9):
            minimum[regime] = cost
            winners[regime] = []
        if cost == minimum[regime]:
            winners[regime].append(masks)

for regime in sorted(minimum):
    print(regime, minimum[regime], len(winners[regime]), winners[regime][0])
for regime in ['first_sum', 'first_two_sums']:
    fail = []
    for masks in winners['permutation']:
        for a in assignments:
            if a == ids or sum(a) != sum_ids:
                continue
            if regime == 'first_two_sums' and sum(x*x for x in a) != sum_squares:
                continue
            if all((x & m) == (i & m) for i,x,m in zip(ids,a,masks)):
                fail.append((masks,a))
                break
    print(regime, 'failing optimal permutation masks', len(fail), 'example', fail[:1])
```

Observed output

```text
first_sum 4 2 (0, 1, 2, 3)
first_two_sums 4 12 (0, 1, 2, 3)
permutation 4 12 (0, 1, 2, 3)
row_only 8 1 (3, 3, 3, 3)
first_sum failing optimal permutation masks 10 example [((0, 1, 3, 2), (1, 1, 2, 2))]
first_two_sums failing optimal permutation masks 0 example []
```

Invocation marker 36b365c3-5451-4974-99ca-70138d7f18a6, first clock 2026-12-21T15:43:53Z. Dispatch 5d1886191bd2621b5bf1900f7c383d107853d70f.
