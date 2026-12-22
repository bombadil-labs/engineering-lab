# MARGIN independent reconstruction

Target a9ace265ea6df815bd2ebf888b5a25fc2b86bbad. Contract: E2 proposal at 55ae9ddfaa86e9916eec436d7cdacb583483a96b. Accepted claim r745. I had seen queue metadata, the frozen contract, and related QUILT and VEIL work. I did not deliberately open the target derivation, result, or implementation before this comparison baseline.

Fix a row-label list consistent with the first margin. Permute the multiset of column labels over its positions. Every resulting cross-tabulation is feasible. Conversely, within each row's positions, any feasible table specifies exactly how many copies of each column label to place, so this generates all tables. Duplicates have no evidentiary weight. Holding margins fixed, the width in bits of the empirical mutual-information interval is log2(maximum cell product / minimum cell product) divided by N. For a cell query, partition feasible tables by that cell's returned count, then take the largest remaining width across possible answers. The exact ratio orders these widths on each fixture.

In the balanced 2-by-2 case, any cell settles the table and closes a one-bit interval. For margins (1,3)/(2,2), the table is ambiguous but mutual information is already determined: both tables have product 4. I expected that choosing a cell well might help in the 3-by-3 fixtures. In both, every choice has at least one answer preserving the full width (4/5 bit or 2/5 bit respectively). This rules out guaranteed width reduction on those fixtures, even with a linkable source. It gives no price ranking or average-case improvement estimate. No probability distribution over pairings is assumed.

One local Python run on the four frozen acquisition fixtures; no external acquisition. Next compare witnesses, extrema, conditional widths, source-link refusal and charged source/auditor work to the pinned submission. Coverage and verdict pending. Invocation dcf38c72-6785-4462-9d54-bd40de33ec36, first clock 2026-12-22 02:52:45 UTC.

```python
from itertools import permutations
from fractions import Fraction
from math import prod

def factor(counts):
    return prod(n**n for n in counts if n)

def inspect(rows, cols):
    x = [i for i,n in enumerate(rows) for _ in range(n)]
    y = [j for j,n in enumerate(cols) for _ in range(n)]
    tables = set()
    for pairing in set(permutations(y)):
        cells = [0]*(len(rows)*len(cols))
        for i,j in zip(x,pairing):
            cells[len(cols)*i+j] += 1
        tables.add(tuple(cells))
    scores = {t:factor(t) for t in tables}
    lo,hi = min(scores.values()), max(scores.values())
    widths = []
    for c in range(len(rows)*len(cols)):
        possible = {t[c] for t in tables}
        groups = [[v for t,v in scores.items() if t[c]==answer] for answer in possible]
        widths.append(max(Fraction(max(g),min(g)) for g in groups))
    print(rows,cols,'tables',len(tables),'products',lo,hi,'baseline',Fraction(hi,lo),'cell ratios',list(map(str,widths)))
    print('witnesses',*[min(t for t,v in scores.items() if v==bound) for bound in (lo,hi)])

for r,c in [((2,2),(2,2)),((1,3),(2,2)),((2,2,1),(2,1,2)),((3,1,1),(1,2,2))]:
    inspect(r,c)
```

Observed output (witness tables flattened by rows):

```text
(2, 2) (2, 2) tables 3 products 1 16 baseline 16 cell ratios ['1', '1', '1', '1']
witnesses (1, 1, 1, 1) (0, 2, 2, 0)
(1, 3) (2, 2) tables 2 products 4 4 baseline 1 cell ratios ['1', '1', '1', '1']
witnesses (0, 1, 2, 1) (0, 1, 2, 1)
(2, 2, 1) (2, 1, 2) tables 11 products 1 16 baseline 16 cell ratios ['16', '16', '16', '16', '16', '16', '16', '16', '16']
witnesses (0, 1, 1, 1, 0, 1, 1, 0, 0) (0, 0, 2, 2, 0, 0, 0, 1, 0)
(3, 1, 1) (1, 2, 2) tables 8 products 1 4 baseline 4 cell ratios ['4', '4', '4', '4', '4', '4', '4', '4', '4']
witnesses (1, 1, 1, 0, 0, 1, 0, 1, 0) (0, 1, 2, 0, 1, 0, 1, 0, 0)
```
