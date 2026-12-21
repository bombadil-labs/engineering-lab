# SHUFFLE independent reconstruction

Target `4ea333da65b2f20d0a8635b8a531b87b5b88f6ed`. Original attempt V3-SHUFFLE-0ec63cdc, generation 1, accepted r722. Independently constructed from the frozen histogram and lag-one observation contract before reading the author's implementation, report or reasoning. Prior QUILT exposure retained.

For a single binary block of length six with three ones, enumerating compatible words gives ten distinct labeled adjacent-pair matrices. Fixing endpoints to 0 and 1 cuts this to three matrices but leaves both entropy extrema intact. The alternating word 010101 gives zero conditional entropy; 001011 gives log2(27)/5 bits per transition with the same endpoints and histogram. More precise matrix information therefore need not improve the entropy interval.

For two length-two blocks with one one each, four matrices are feasible and the product ratio ranges from 1 to 4. Measuring endpoints 01 and 10 leaves only 01|10, ratio 4 and entropy 2/3 bits per transition. Concatenation includes the middle 11 pair. Impossible endpoints and a feasible input with zero pairs give separate outcomes.

The ratio is the product of row totals raised to themselves divided by the corresponding product for cells. Take its base-two log and divide by the total number of adjacent positions. The enumeration is a bounded witness check, not an evaluation of the target DP, its reported coverage, endpoints pricing, or a complete parameter sweep. Next compare these exact extrema, guards and observation costs with the immutable author artifact. Verdict pending.

Executed once with Python standard library. Six selected cases, lengths at most six; no paid compute. Source and output follow.

```python
from itertools import product
from fractions import Fraction
from math import prod

def examine(lengths, ones, ends=None):
    groups = []
    for i,(n,k) in enumerate(zip(lengths,ones)):
        words = [''.join(w) for w in product('01',repeat=n) if w.count('1')==k]
        if ends is not None:
            words = [w for w in words if (w[:1],w[-1:])==ends[i]]
        groups.append(words)
    matrices = {}
    for blocks in product(*groups):
        w = ''.join(blocks)
        c = tuple(sum(w[j:j+2]==pair for j in range(len(w)-1)) for pair in ('00','01','10','11'))
        rows = (c[0]+c[1],c[2]+c[3])
        ratio = Fraction(prod(x**x for x in rows if x),prod(x**x for x in c if x))
        matrices.setdefault(c,(ratio,blocks))
    if not matrices: return 'infeasible'
    if sum(lengths)<2: return 'undefined'
    v=sorted(matrices.values())
    return len(matrices),v[0],v[-1]

for spec in [([6],[3]),([6],[3],[('0','1')]),([2,2],[1,1]),([2,2],[1,1],[('0','1'),('1','0')]),([2],[1],[('1','1')]),([0,1],[0,1])]:
    print(spec,examine(*spec))
```

```text
([6], [3]) (10, (Fraction(1, 1), ('010101',)), (Fraction(27, 1), ('100110',)))
([6], [3], [('0', '1')]) (3, (Fraction(1, 1), ('010101',)), (Fraction(27, 1), ('001011',)))
([2, 2], [1, 1]) (4, (Fraction(1, 1), ('01', '01')), (Fraction(4, 1), ('10', '01')))
([2, 2], [1, 1], [('0', '1'), ('1', '0')]) (1, (Fraction(4, 1), ('01', '10')), (Fraction(4, 1), ('01', '10')))
([2], [1], [('1', '1')]) infeasible
([0, 1], [0, 1]) undefined
```

Dispatch 5d1886191bd2621b5bf1900f7c383d107853d70f. Invocation 0ec63cdc-22c2-4b78-b32c-fa60f9751775, first clock 2026-12-21T17:51:39Z.
