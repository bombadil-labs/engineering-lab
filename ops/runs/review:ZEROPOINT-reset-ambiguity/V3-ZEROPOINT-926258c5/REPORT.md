# ZEROPOINT independent review

Upheld for the frozen single-writer histories and declared tariff. All 1416 arm-specific observation keys across the five groups had the independently enumerated candidate totals and multiplicities. Across 675 cases, counter-only was exact in 201, kind-only in 287, trusted baseline or matching archive in 675. Absent archive falls back to counter-only.

Accepted claim r754 and independent reconstruction r755 at 9322639a12467a2f12ad1c1b44627c1cfed5d0bd; original target c188408c771731cb3f42c95f6eb357b6a95eb336. The coordination headline was visible before reconstruction. Original proposal edfdb265ad5352ec1f858720cecfbc3c6f9ef056, E1/E2 and upstream OpenTelemetry specification attribution retained. Related prior V3 reviews did not supply this model. Invocation 72b0120c-c620-4271-8ede-a19c451097db, first clock 2026-12-22 06:45:55 UTC.

Independent enumeration grouped raw histories by exactly what the receiver sees and compared every compatible set and its world multiplicity to the replay rows. G1 rows come from replay; original group aggregate alone survived. G2 and G3 parsed replay outputs matched the preserved full JSON. All ten G3 control outcomes replayed, including seven rejections, an incomplete result without archive and two internally consistent baseline values yielding different exact answers. In complete delivery a missing marker establishes a reset by contract. With uncertain marker delivery the same inference is invalid.

G4 replay reproduced the reported compact/wide totals. In 675 audits there are 474 ambiguous counter-only cases. An available archive sends two epoch fields per lookup. Its total is 19,455 + 948e units at framing width e, compared with 29,295 for repeated metadata. At e=10 lookup costs 28,935, at e=11 it costs 29,883. This sensitivity is conditional on an existing trusted archive and the proposed exchange rate between bits, retained words and operations. Completeness of stationary delivery must be known to interpret a missing marker as a true reset. Equal weights over histories and delivery groups are synthetic. A plausible false baseline can survive consistency checks. Costs omit archive creation and are hypothetical; no collector conformance or measured performance claim.

Python replay below accepts a JSON array of triples (delivery times, complete-delivery flag, arm-to-rows dictionary). Use G1 replay rows, each G2 group's arms' rows, then G3 results' rows. G4 is the JS block in E2 REPORT.md.

```python
import json
from collections import Counter
from itertools import product, accumulate
from collections import defaultdict

def check(times, stationary, recorded):
    runs = defaultdict(Counter)
    for kind,b in [('T',0)]+[('U',i) for i in range(4)]:
        for steps in product(range(3),repeat=3):
            counters = list(accumulate(steps,initial=b))
            v = [counters[t] for t in times]
            for arm,extra in [('A',[]),('B',[kind]),('C',[kind,b]),('D',[b])]:
                k = ([None if kind=='T' else b,v] if stationary else
                     [v[0]] if times==[3] else [v])+extra
                runs[arm,json.dumps(k)][sum(steps)]+=1
    nkeys=0
    exact=Counter()
    for arm,rows in recorded.items():
        seen=set()
        for row in rows:
            key=arm,json.dumps(row['key'])
            assert key not in seen
            seen.add(key)
            counts=runs[key]
            assert sorted(counts)==row['compatible']
            n=sum(counts.values())
            assert n==row.get('n',row.get('worldCount'))
            if len(counts)==1: exact[arm]+=n
        assert seen=={key for key in runs if key[0]==arm}
        nkeys+=len(seen)
    return nkeys,[exact[a] for a in 'ABCD']

for times,stationary,rows in json.loads(input()):
    print(times,stationary,*check(times,stationary,rows))
```

Output (delivery, complete, keys, exact counts A/B/C/D):

```text
[3] False 90 [3, 29, 135, 135]
[1, 3] False 210 [27, 45, 135, 135]
[2, 3] False 198 [9, 33, 135, 135]
[1, 2, 3] False 378 [27, 45, 135, 135]
[1, 2, 3] True 540 [135, 135, 135, 135]
```
