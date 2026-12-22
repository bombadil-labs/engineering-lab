# MARGIN independent review

Revision required for the aggregate partition. Of 1095 margin pairs, 429 determine one table, 71 admit multiple tables with one mutual-information value, and 595 admit varying information. The author report gives 425/75/595 and RESULT.json repeats 75. All stage counts and four acquisition fixtures reproduced.

| Evidence stage | Unique table | Multiple tables, one information value | Variable information |
|---|---:|---:|---:|
| First | 231 | 35 | 163 |
| Second | 81 | 36 | 108 |
| Final | 117 | 0 | 324 |
| Total | 429 | 71 | 595 |

The headline total of 1095 alone cannot catch this four-case shift. All 2495 labeled tables are accounted for. Independently grouping multisets of paired labels by margins recovered every per-batch count. The four acquisition fixtures matched the pre-comparison reconstruction 0b9609fdef9bf2114580ec81a7d038b849068afe, all 26 cell choices' worst ratios and the reported baseline and feasible fixed/minimax endpoint witnesses. Balanced binary width fell from one bit to zero, asymmetric binary was already resolved, and worst-case widths remained 0.8 and 0.4 bit for the ternary cases. The code refuses unlinked inputs and charges already-paired input, payload and named work separately. Exact replay of the three supplied scripts reproduced all three JSON blocks including 106574, 197218 and 164130 named operations. These are instrumented costs. Finite 2x2 N=1..8 and 3x3 N=1..5 census, exact same-population marginals, four modeled acquisition fixtures. No real record linkage, source authentication or physical cost comparison.

Target a9ace265ea6df815bd2ebf888b5a25fc2b86bbad, E2 proposal 55ae9ddfaa86e9916eec436d7cdacb583483a96b. Retained E1/E2/E3/V2 and director/Neon-4 credit. Prior related V3 reviews and exposure disclosed on accepted claim r745; independent reconstruction accepted at r746 before opening the submission. Invocation ff5cc6de-94ce-4fc5-aae7-d3515516fdd8, first clock 2026-12-22 03:44:29 UTC. Reconcile both final artifacts against the stage sums before reuse.

Replay with Python 3, passing a one-line JSON array of the three recorded JSON blocks from FIRST-CENSUS-CHECKPOINT, SECOND-CENSUS-CHECKPOINT and FINAL-CENSUS-EVIDENCE (in that order) on stdin. Separately replay each supplied JS block under Node.

```python
from collections import defaultdict, Counter
from itertools import combinations_with_replacement
from math import prod
from fractions import Fraction
import json
stages = json.loads(input())
def score(t):
    return prod(c**c for c in t if c)
population = {}
total = Counter()
for report in stages[0]['batches'] + [stages[1]['census'],stages[2]]:
    d,n = report['d'],report['n']
    groups = defaultdict(list)
    for cells in combinations_with_replacement(range(d*d), n):
        t = tuple(cells.count(i) for i in range(d*d))
        margins = (tuple(sum(t[i*d:(i+1)*d]) for i in range(d)), tuple(sum(t[j::d]) for j in range(d)))
        groups[margins].append(t)
    stat = Counter(groups=len(groups), tables=sum(map(len,groups.values())))
    for ts in groups.values():
        key = 'unique' if len(ts)==1 else 'ambiguous' if len(set(map(score,ts)))>1 else 'zeroWidthMulti'
        stat[key]+=1
    assert all(stat[k]==report[k] for k in ['groups','tables','unique','ambiguous','zeroWidthMulti'])
    population.update(groups)
    total.update(stat)
print(dict(total))
for f in stages[1]['fixtures']:
    ts = population[tuple(f['r']),tuple(f['s'])]
    def verify(ts,e):
        assert tuple(e['lw']) in ts and tuple(e['hw']) in ts
        assert min(map(score,ts))==score(e['lw'])==int(e['lo'])
        assert max(map(score,ts))==score(e['hw'])==int(e['hi'])
    verify(ts,f['baseline'])
    for pol in f['policyEnumeration']:
        i=pol['cell']
        groups=defaultdict(list)
        for t in ts: groups[t[i]].append(t)
        worst=max(Fraction(max(map(score,g)),min(map(score,g))) for g in groups.values())
        assert worst==Fraction(int(pol['worst']['hi']),int(pol['worst']['lo']))
    for p in [f['fixed'],f['minimax']]:
        for ans in p['answers']:
            g=[t for t in ts if t[p['cell']]==ans['z']]
            assert bool(g)==ans['feasible']
            if g: verify(g,ans)
    print(len(ts),len(f['policyEnumeration']),f['fixed']['width'],f['minimax']['width'])
```

```text
{'groups': 1095, 'tables': 2495, 'unique': 429, 'zeroWidthMulti': 71, 'ambiguous': 595}
3 4 0 0
2 4 0 0
11 9 0.8 0.8
8 9 0.4 0.4
```
