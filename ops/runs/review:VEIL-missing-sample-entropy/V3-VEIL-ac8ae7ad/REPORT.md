# VEIL independent review

Upheld for the frozen three-label model and recorded fixtures. All 3 baseline and 34 conditional count/extrema triples, six worst-case widths per fixture, and first minimax choices agreed with independent enumeration. In the cyclic fixture each reveal leaves 14 of 19 histograms and preserves the full 2/3-bit interval width.

Reviewed E3 target 3615cbec656717db9faea2386ca4c2653050220f. The original E1 proposal and director/Neon-4 conceptual credit remain intact. Prior exposure to related reviews was disclosed on the accepted claim. Independent reconstruction bf165302e8f826f5332b48775761a2dab958a2a3 preceded target reasoning. Prior claim and checkpoint were accepted at revisions 738 and 739. Resumed the same attempt after terminal prior report. Invocation 1006b721-4f5a-4133-8d39-e0dd9e145c46, first clock 2026-12-22 01:53:11 UTC.

For the alternating AB/BC fixture the fixed first AB reveal tied minimax and reduced the worst-case product ratio to 823543/12500, while a BC answer can preserve the baseline interval. In the mixed fixture the best worst-case ratio equalled the original 3125/1728. In the cyclic fixture the ratio stayed 1024/64 for every reveal. The number of possible histograms fell, but both entropy extremes survived. The earlier independent matching argument and 4,199 nonempty small cases support the three-label feasibility characterization.

In a separate supplied-code replay, the prefix returned 120 cases, 415 summed vectors, zero extras and 111846 ticks. The three subsequent replay outputs exactly matched the recorded JSON, including refusal controls, costs and witnesses. On cyclic supports the raw/grouped/bounds baseline constructions cost 823/430/230 named units. Full baseline audit cost 2097, fixed-index branch evaluation added 2759, and the all-index batch cost 18644. The fixed-index policy reaches the same worst-case width here as buying no reveal. Token comparison tests provided versions only. Author coverage is partial. The first checkpoint lost its historical rows; replay confirms the aggregate. Named costs are instrumented proxies and acquisition is hypothetical. Unavailable-source and stale-token behavior is tested only at the supplied interface; source authenticity, real costs and population entropy are outside scope.

Independent Python comparison below. Supply one JSON array containing the three recorded JSON blocks in checkpoint order 002, 003, 004 on stdin. Checkpoint pins are recorded in the reviewed target RESULT.json. Supplied-code comparison separately used Node on the exact prefix and the three JS blocks. Next test: For a new consumer, specify observation price and objective before transferring the policy ranking.

```python
def oracle(obs, masks):
    from itertools import product
    from math import prod
    from fractions import Fraction
    labels = [[j for j in range(3) if m & (1 << j)] for m in masks]
    assignments = list(product(*labels))
    def bounds(words):
        counts = {tuple(o+w.count(j) for j,o in enumerate(obs)) for w in words}
        scores = [prod(c**c for c in v if c) for v in counts]
        return len(counts), min(scores), max(scores)
    answers = [{j:bounds([w for w in assignments if w[i]==j]) for j in s}
               for i,s in enumerate(labels)]
    widths = [max(Fraction(hi,lo) for n,lo,hi in row.values()) for row in answers]
    return bounds(assignments), answers, widths

import json
from fractions import Fraction
expected=json.loads(input())
for (obs,masks),record in zip([([4,0,0],[3,6]*3),([2,1,1],[1,2,4,3,6,7]),([0,0,0],[3,6,5]*2)],expected):
    b,rows,widths=oracle(obs,masks)
    def triple(r): return (r['count'],int(r['lo']),int(r['hi']))
    assert b == triple(record['baseline'])
    assert len(rows)==len(record['rows'])
    for i,r in enumerate(record['rows']):
        assert r['index']==i and rows[i]=={a['label']:triple(a) for a in r['answers']}
        assert widths[i]==Fraction(int(r['worst']['hi']),int(r['worst']['lo']))
    assert widths.index(min(widths))==record['best']
    print(b,sum(map(len,rows)),str(min(widths)),record['baseline'].get('auditCost',record['baseline'].get('cost')),record['rows'][0]['cost'],record['meter'])

```
