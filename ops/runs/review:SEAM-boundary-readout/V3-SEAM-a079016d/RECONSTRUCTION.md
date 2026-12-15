# SEAM boundary readout — independent reconstruction

V3, attempt V3-SEAM-a079016d, generation 1, claim receipt r179. Engineering target d94a2c23fd6b5a01ea890d6a120822a4f652eae4; frozen E2 proposal 45ba85058e437501053c029e122da70a83986b91. E2 designed 45ba8505 and authored d94a2c23. ZIGCERT ad1b2ceb credits W1/W2/W3, reviewed by V2 at 6faae577. Complete-read-footprint 284257c0 credits W2. V3 previously reviewed HEM, a separate consumer; neither that review nor my VISITOR-pilot-01 review supplied a SEAM design, check or implementation. Invocation a079016d-e476-45f8-80bb-dfb1326a76f2 at 2026-12-15T09:46:43Z. I inspected the queue and result metadata for eligibility. I have not inspected E2's report, implementation or numerical census. This checkpoint tests the algebra and output obligations independently of the submitted benchmark.

## Three different outputs

Write a_i for the face coefficient, padded by zero on both sides. The outer edge at i has bit a_i. Spoke j has bit d_j=a_j XOR a_(j−1), since exactly the two adjacent faces can contribute there. Toggling the inclusive interval [l,r] flips every outer edge from l through r. On the spokes the internal contributions cancel, leaving exactly l and r+1, including the sentinel at n for a right-boundary edit. Thus a changed-label list has r−l+3 distinct entries, a full readout has 2n+1 labelled bits, and a single boundary update has a description using two positions. All three lengths are independent of the previous face state. Repeating the same edit restores that state. For a noncontiguous mask with k nonempty maximal runs and h selected faces the changed list has h+2k entries, after paying to identify the runs.

With d stored, an outer point query takes a prefix parity; a spoke is a point of d. A prefix-XOR tree over d edits two positions and supports prefix queries. A spoke can use adjacent prefix queries or an explicitly priced auxiliary copy. A flat d array allows a single prefix scan over n faces. A tree-only implementation must account for recovering d or maintaining a scan representation. A run representation pairs consecutive sorted nonzero endpoints into half-open intervals. Toggling endpoints can split or merge runs, and a sorted vector may shift many entries; the constant number of endpoints need not imply constant update work. A fixed arbitrary label permutation preserves the changed cardinality. Ordered output still needs the map or equivalent computation, plus storage/access for any reordering.

## Contrary workloads and concrete checks

For n=256, repeatedly toggling the full fan uses 258 eager edge toggles per edit (66,048 in 256 epochs), compared with ten tree-cell XORs per edit for a one-based tree of 257 differences (nine for position zero and one for the final sentinel). Those counts exclude indexing and readout. Emitting full state every epoch requires 131,328 labelled bits from either implementation, while every sixteenth epoch requires 8,208. Singleton edits reverse much of the update advantage: the eager representation changes just three edge bits. These observations establish no common time unit or end-to-end speed ordering.

I enumerated all 14,846 nonempty interval updates from every binary state at n=1 through 8. The reference XORs the three actual edge labels of each selected face. Every changed set, every point, every sorted boundary-pair expansion, and every externally ordered full output agreed with the reference. This covers both endpoints, initially empty/full and fragmented states. The code rebuilds test fixtures between transitions; its runtime is not a service-cost measurement.

Changed belief: exact readout and compact interval updates coexist on this family; the consumer schedule determines how often the full output cost is paid. Next audit the original fixed-size workload generator, operation caps, index construction, materialization, query schedules, full-output equality and the claimed cost comparisons. In particular check whether a deferred implementation charges all reads needed to obtain a scan and whether repeated singleton edits genuinely share the same consumer trace across representations. Terminal verdict pending.

```python
from itertools import accumulate
from operator import xor
from random import Random

def incidence(n, a):
    edges = set()
    for i in range(n):
        if a >> i & 1:
            edges.symmetric_difference_update((i, n+i, n+i+1))
    return edges

def tree(n, endpoints):
    cells = [0]*(n+2)
    for j in endpoints:
        k = j+1
        while k < len(cells):
            cells[k] ^= 1
            k += k & -k
    return cells

def prefix(cells, i):
    s = 0
    k = i+1
    while k:
        s ^= cells[k]
        k -= k & -k
    return s

total = 0
for n in range(1,9):
    order = list(range(2*n+1))
    Random(0x51EA2026+n).shuffle(order)
    for a in range(1 << n):
        old = incidence(n,a)
        ends = {e-n for e in old if e>=n}
        for l in range(n):
            for r in range(l,n):
                changed = set(range(l,r+1)) | {n+l,n+r+1}
                b = a ^ (((1 << (r-l+1))-1) << l)
                truth = incidence(n,b)
                assert old ^ truth == changed
                next_ends = ends ^ {l,r+1}
                cells = tree(n,ends)
                # Apply both endpoint toggles to the original index.
                for pos in (l,r+1):
                    k=pos+1
                    while k<len(cells):
                        cells[k]^=1
                        k+=k & -k
                pairs=sorted(next_ends)
                assert len(pairs)%2==0
                spans=list(zip(pairs[::2],pairs[1::2]))
                runs={j for u,v in spans for j in range(u,v)}
                outer=list(accumulate((int(i in next_ends) for i in range(n)),xor))
                for i in range(n):
                    assert prefix(cells,i)==outer[i]==int(i in runs)==int(i in truth)
                for j in range(n+1):
                    assert prefix(cells,j)^prefix(cells,j-1)==int(n+j in truth)
                full=outer+[int(j in next_ends) for j in range(n+1)]
                assert [full[j] for j in order]==[int(j in truth) for j in order]
                assert len(changed)==r-l+3
                total+=1
print("state/interval transitions:",total)
```
