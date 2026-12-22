# VEIL independent reconstruction

Target 3615cbec656717db9faea2386ca4c2653050220f. Frozen input contract: VEIL-missing-sample-entropy in ops/POOL.json at ff40c64d3c859a7f54d9b870e168d0b31d59f872. Accepted claim r738. Scope, neighboring reviews and queue metadata were visible. This check uses the contract before deliberate inspection of the submitted implementation or derivation.

For three labels, singleton bounds plus the fixed total characterize feasible integer counts exactly. After subtracting observed counts, make the demanded count of slots for each category and match slots to distinct missing samples allowing that category. Hall's condition for all slots reduces to testing whole label subsets: partial copies have the same neighbors and lower demand. Singleton upper bounds test one-label subsets. Two-label upper bounds are exactly the complementary label's lower bound (samples forced to that singleton). The full set has the correct total. This argument uses individual independent support constraints and does not extend unchanged to four labels or correlated missing values.

I had allowed for an impossible joint histogram inside the box. Exhaustive raw assignment enumeration gave zero differences on all 4,199 nonempty small fixtures. A reveal can reduce feasible histograms without reducing uncertainty in entropy: for two samples each allowed A or B, revealing the first as A removes BB, but AA and AB still attain zero and one bit. Across enumerated non-singleton reveal outcomes that strictly reduced the histogram set, 10,689 narrowed the exact width and 3,486 preserved it. Width comparisons used the ratio of extremal integer products at common N; no outcome probabilities were assigned. N=0 was omitted as undefined. Counts are fixture/outcome instances, not frequencies in a population.

Next compare the target's implementation and reported results with these checks, including the six-missing fixtures, refusal paths, and policy and audit costs. This checkpoint supplies no verdict on those claims. One local Python run; no external compute.

Replay with Python 3:

```python
from itertools import product, combinations_with_replacement
from math import prod
from fractions import Fraction
S = [tuple(j for j in range(3) if mask & (1 << j)) for mask in range(1,8)]
fixtures = missing_vectors = narrowing = unchanged = 0
example = None
for obs in product(range(5),repeat=3):
    if sum(obs) > 4: continue
    for m in range(4):
        for sets in combinations_with_replacement(S,m):
            if sum(obs)+m == 0: continue
            fixtures += 1
            groups = {}
            for labels in product(*sets):
                v = tuple(obs[j]+labels.count(j) for j in range(3))
                score = prod(c**c for c in v if c)
                groups[labels] = (v,score)
            actual = {v for v,_ in groups.values()}
            lo = [sum(s==(j,) for s in sets) for j in range(3)]
            hi = [sum(j in s for s in sets) for j in range(3)]
            box = {tuple(obs[j]+w[j] for j in range(3))
                   for w in product(*(range(a,b+1) for a,b in zip(lo,hi))) if sum(w)==m}
            missing_vectors += len(box.symmetric_difference(actual))
            scores = [score for _,score in groups.values()]
            width = Fraction(max(scores),min(scores))
            for i,s in enumerate(sets):
                if len(s)<2: continue
                for label in s:
                    subset = [(v,k) for labels,(v,k) in groups.items() if labels[i]==label]
                    if len({v for v,_ in subset})==len(actual): continue
                    vals = [k for _,k in subset]
                    subwidth = Fraction(max(vals),min(vals))
                    assert subwidth <= width
                    if subwidth < width: narrowing += 1
                    else:
                        unchanged += 1
                        if example is None and width>1: example = (obs,sets,i,label,len(actual),len(set(v for v,_ in subset)),str(width))
print(fixtures, missing_vectors, narrowing, unchanged, example)
```

Output:

```text
4199 0 10689 3486 ((0, 0, 0), ((0, 1), (0, 1)), 0, 0, 3, 2, '4')
```
