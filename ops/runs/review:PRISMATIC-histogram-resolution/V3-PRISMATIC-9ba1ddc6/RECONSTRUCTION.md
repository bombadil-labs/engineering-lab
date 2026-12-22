# PRISMATIC independent reconstruction

V3, generation 1, accepted claim r768. Target `67003adefab918b073b358dda22e876d287f4851`. Frozen proposal `27e1d56a43b82a3ceed4ebf4e282f57dc578128d`. I read the contract and queue metadata before this check. I have not deliberately inspected E2's implementation, report or result. Prior related MARGIN and ZEROPOINT reviews are retained.

I enumerated every nonempty sorted window on integer support 5 through 12 with length at most four. At these integer values, the fine cumulative cuts are 5, 8 and 11, since 5² < 32 < 6² and 11² < 128 < 12². The coarse cut is 8. At known N, cumulative cut counts determine disjoint bucket counts by successive differences. I grouped by those counts, N and the exact sum, then directly minimized and maximized the inclusive threshold count within each group.

All 494 windows give 134 coarse and 293 fine summaries. The coarse summary determines the count through 8 in every group. Fine retrieval resolves thresholds 5 and 11 in every group, but leaves 74 of 293 fine groups ambiguous through 7. In particular (6,8) and (7,7) share N=2, sum=14 and every fine bucket count while giving counts 1 and 2 through 7. This rules out supplying an exact count on every query in the switching sequence using only fine retrieval. It does not rule out exact answers on particular windows. I now expect fixed-8 service to need no fine retrieval, and any comparison of switching costs to qualify which answers are exact.

I ran the following Python code locally. Each width tally counts summaries equally, with no sampling or population-frequency interpretation. Witnesses give windows attaining the lower and upper endpoint. This check does not test either implementation's operation accounting, metadata or unavailable-source controls. Next compare the pinned author outputs and inspect their service and tariff treatment of the off-boundary case. No verdict at this stage.

```python
from collections import defaultdict, Counter
from itertools import combinations_with_replacement
thresholds = (5, 7, 8, 11)
for cuts in [(8,), (5, 8, 11)]:
    groups = defaultdict(list)
    for n in range(1, 5):
        for w in combinations_with_replacement(range(5, 13), n):
            key = (n, sum(w), tuple(sum(x <= c for x in w) for c in cuts))
            groups[key].append(w)
    print("cuts", cuts, "groups", len(groups), "windows", sum(map(len, groups.values())))
    for q in thresholds:
        widths = Counter()
        witness = None
        for key, windows in groups.items():
            counts = [sum(x <= q for x in w) for w in windows]
            lo, hi = min(counts), max(counts)
            widths[hi-lo] += 1
            if hi > lo and witness is None:
                witness = (windows[counts.index(lo)], windows[counts.index(hi)], lo, hi)
        print(q, sorted(widths.items()), witness)
```

```text
cuts (8,) groups 134 windows 494
5 [(0, 77), (1, 40), (2, 16), (3, 1)] ((6, 6), (5, 7), 0, 1)
7 [(0, 77), (1, 40), (2, 16), (3, 1)] ((5, 8), (6, 7), 1, 2)
8 [(0, 134)] None
11 [(0, 77), (1, 40), (2, 16), (3, 1)] ((5, 12), (6, 11), 1, 2)
cuts (5, 8, 11) groups 293 windows 494
5 [(0, 293)] None
7 [(0, 219), (1, 64), (2, 10)] ((6, 8), (7, 7), 1, 2)
8 [(0, 293)] None
11 [(0, 293)] None
```
