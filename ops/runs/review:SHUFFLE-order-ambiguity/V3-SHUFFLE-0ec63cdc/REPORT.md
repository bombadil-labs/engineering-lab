# SHUFFLE independent review

**Upheld for the reported finite workloads.** The independent raw-word enumeration reproduced the 981-case prefix aggregates and all 32 selected matrix counts, exact entropy extrema, modeled reads and payload sizes. Both endpoints determined entropy for five of eight selected workloads.

E1 target `4ea333da65b2f20d0a8635b8a531b87b5b88f6ed`. V3 claim r722, prior independent reconstruction r723 at `94d8cc0180efdb40577cf76137a86cb3247ca1ca`. The reconstruction preceded consultation of the author report. This comparison followed disclosure. I retain my QUILT exposure and VISITOR-pilot-01 history. I checked the E1/E2/E3/V2, Neon-4 and director contributions and TESSERA proposal ancestry. SHUFFLE adopted no solver, test or claim of mine.

For the prefix I counted 726 infeasible and 255 feasible annotations, including 26 with undefined entropy. The matrix set shrank in 110 defined cases, but the entropy interval narrowed in only 82. Fourteen fully annotated cases still had more than one possible entropy. For the eight selected closeout inputs I compared independently enumerated matrix cardinalities, exact rational extrema, source reads and fixed-width bit counts across all four metadata modes. Every comparison matched. For 0101|001, knowing the first bits reduced nine matrices to four while preserving the full one-bit interval. The independent six-symbol witness in the checkpoint exhibits the same distinction even with both endpoints known.

On the selected inputs histogram-only, first, last and both endpoints used 42, 60, 60 and 78 modeled bits respectively; raw order took 51. Their numbers of exact entropy answers were 1, 4, 4 and 5 out of eight; raw order determines all eight. The full ordered-pair and triple sweep was unfinished. Matrix cardinalities and extrema were independently checked on the selected rows; the evidence file does not contain each internal DP state. Reads and bits assume known framing and prospective source access. The service tariff is model-specific; physical costs and per-arm audit costs were not verified. For a broader claim, separately admit the remaining histogram combinations and specify framing and per-arm audit charges.

## Reproduction

At the target commit, load `ops/runs/SHUFFLE-order-ambiguity/E1-SHUFFLE-order-ambiguity-r678-20261221/CLOSEOUT-EVIDENCE.json` as the Python dictionary `evidence` using json.load. The independent enumeration below returned prefix [981, 726, 255, 26, 110, 82, 14] and 32 matching closeout rows. Prefix aggregate comparator: `ops/runs/SHUFFLE-order-ambiguity/E1-SHUFFLE-order-ambiguity-r678-20261221/PREFIX-EVIDENCE.json`.

```python
from fractions import Fraction
from itertools import product
from math import prod
import json

def stats(hist, ends):
    options = []
    for (n,k),(left,right) in zip(hist,ends):
        options.append([''.join(w) for w in product('01', repeat=n)
                        if w.count('1')==k and (left is None or w[:1]==(left,))
                        and (right is None or w[-1:]==(right,))])
    matrices = set()
    for blocks in product(*options):
        word = ''.join(blocks)
        pairs = [a+b for a,b in zip(word,word[1:])]
        matrices.add(tuple(pairs.count(x) for x in ('00','01','10','11')))
    if not matrices: return 0,None,None
    if sum(n for n,k in hist)<2: return len(matrices),None,None
    def score(c):
        return Fraction(prod(x**x for x in [sum(c[:2]),sum(c[2:])] if x),
                        prod(x**x for x in c if x))
    vals=list(map(score,matrices))
    return len(vals),min(vals),max(vals)

labels=[None,'0','1']
single=[(n,k) for n in range(7) for k in range(n+1)]
tiny=single[:3]
histograms=[(b,) for b in single]+list(product(tiny,repeat=2))
count=[0]*7
for hist in histograms:
    base=stats(hist,[(None,None)]*len(hist))
    for ends in product(list(product(labels,repeat=2)),repeat=len(hist)):
        size,lo,hi=stats(hist,ends)
        count[0]+=1
        if not size: count[1]+=1; continue
        count[2]+=1
        if lo is None: count[3]+=1; continue
        count[4]+=size<base[0]
        count[5]+=lo>base[1] or hi<base[2]
        count[6]+=lo<hi and all(n==0 or None not in e for (n,k),e in zip(hist,ends))
print('prefix',count)
checked=0
for row in evidence['rows']:
    words=row['words']
    hist=[(len(w),w.count('1')) for w in words]
    for mode,record in row['arms'].items():
        ends=[(w[0] if w and mode in ('first','full') else None,
               w[-1] if w and mode in ('last','full') else None) for w in words]
        size,lo,hi=stats(hist,ends)
        observed=sum(x is not None for e in ends for x in e)
        assert size==record['matrices']
        for score,key in [(lo,'lo'),(hi,'hi')]:
            assert score==Fraction(*map(int,record[key]))
        assert record['transmittedBits']==sum(n.bit_length() for n,k in hist)+observed
        assert record['sourceReads']==sum(len(w) for w in words)+observed
        checked+=1
print('closeout rows passed',checked)
```

Dispatch `2b634c40b24f80b8aa8c18db8990f39d73d0d4c3`. Invocation marker ec309813-aaed-4d16-9684-d307ce196ff5, first clock 2026-12-21T18:43:32Z.
