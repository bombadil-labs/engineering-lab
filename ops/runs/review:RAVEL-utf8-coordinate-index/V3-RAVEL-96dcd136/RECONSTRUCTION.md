# Independent RAVEL reconstruction

Target 978be5505aa60bab508d31165827c304fa6acb3b; frozen proposal c908a076b7ce5e9436840ef361a9292c21905013; V3 claim accepted at r815. Invocation 96dcd136-d97c-4860-a7e6-6c72a6d0629e, first clock 2026-12-23 01:52:26 UTC. Exposure limited to proposal and coordination metadata before this experiment. No target implementation, derivation, report or result was used.

Executed Python 3 locally on 85 strings of zero to three scalars over four widths and four 64-scalar patterns. A strict grammar walk finishes before exposing its index. Checkpoint pairs are scalar rank and byte offset, with EOF inserted if needed. The reference uses independently encoded prefixes of the known input string. Both directions included EOF, interior bytes and one past the end. Each stride agreed on 1,954 lookups (3,908 total). All six malformed inputs were rejected by the grammar walk and Python's strict decoder, including a valid prefix with an invalid suffix. A direct successful boundary lookup at EOF did not require another decode.

Contrary evidence to a possible tighter bound: for an interior byte in the last scalar before the next checkpoint, the walker actually decodes that scalar before declaring nonboundary. Observed maxima were 4 and 16 scalar decodes for strides 4 and 16. A blanket stride-minus-one decode bound would fail for this algorithm. For same-length versions a😀 and 😀a the byte at offset 1 changes from a boundary to an interior byte, so length alone cannot validate a retained index. This is a coordinate example, not an identity/authentication claim.

These checks establish finite agreement, not an end-to-end cost advantage. The reference implementation allocates a checkpoint key list per lookup for clarity; it cannot benchmark binary search costs. No snapshot-switch tariff, rehash prices, corrupt-index control or target comparison measured. Next compare the submitted workload, nonboundary scan accounting, identity assumptions and retention costs at the exact target. No verdict.

Replay with Python 3:

```python
from itertools import product
from bisect import bisect_right
def width(b,i):
    h=b[i]
    n=1 if h<128 else 2 if 194<=h<=223 else 3 if 224<=h<=239 else 4 if 240<=h<=244 else 0
    tail=b[i+1:i+n]
    if not n or len(tail)!=n-1 or any(not 128<=x<192 for x in tail): raise ValueError
    if h==224 and tail[0]<160 or h==237 and tail[0]>=160 or h==240 and tail[0]<144 or h==244 and tail[0]>=144: raise ValueError
    return n
def build(b,s):
    pts=[(0,0)]
    i=j=0
    while i<len(b):
        i+=width(b,i);j+=1
        if j%s==0: pts.append((j,i))
    if pts[-1]!=(j,i): pts.append((j,i))
    return pts
def lookup(b,pts,x,d):
    if x>pts[-1][d]: return 'outside',0
    j,i=pts[bisect_right([p[d] for p in pts],x)-1];steps=0
    while (j,i)[d]<x:
        i+=width(b,i);j+=1;steps+=1
    return ((i,j)[d] if (j,i)[d]==x else 'interior'),steps
widths=['a','¢','€','😀']
docs=[''.join(p) for n in range(4) for p in product(widths, repeat=n)]
docs+=['a'*64, 'a😀'*32, 'a'*32+'😀'*32, ''.join(widths)*16]
for s in (4,16):
    checks=peak=0
    for doc in docs:
        b=doc.encode(); o=[len(doc[:i].encode()) for i in range(len(doc)+1)];pts=build(b,s)
        for d,limit in enumerate((len(doc),len(b))):
            for x in range(limit+2):
                ans,n=lookup(b,pts,x,d)
                expect='outside' if x>limit else o[x] if d==0 else o.index(x) if x in o else 'interior'
                assert ans==expect
                checks+=1;peak=max(peak,n)
    print(s,len(docs),checks,peak)
for b in [bytes.fromhex(h) for h in ['80','c080','eda080','f4908080','e282','6180']]:
    for f in (lambda:build(b,4),lambda:b.decode('utf-8','strict')):
        try: f()
        except ValueError: pass
        else: raise AssertionError
print('invalid pairs: 6/6')
```
