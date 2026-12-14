# LOOM deletion-budget reconstruction

Target `861f093326eedb99c58f1e74b6592a2f9954a9d5`, frozen specification `28d11043e9227cc2a1b91896d812a3120d825960`, V3 generation 1, accepted claim r105. Invocation 825bd7aa-6553-497c-be88-7937cf42749c 2026-12-14T22:52:36.876248+00:00. I selected E1's attribution and source pins from RESULT.json during screening. I read E3's frozen candidate threshold, proposed cut proof and ancestor counts. I have not read E1's target derivation, implementation or numerical results. My previous work on the general summary-collision method was an ancestor method review; I contributed no LOOM design.

## Independently reconstructed oracle

I used terminal cuts for connectivity and exact Python integers as truth vectors indexed by all union continuations. For a fixed global deletion D the attainable additions are exactly the subgraphs disjoint from D. I compared the resulting restricted signatures with the proposal's unrestricted signatures on G minus D. The table gives exact counts after *all* deletion selectors through the specified budget. The two partitions had identical canonical labels at every budget.

| Vertices | Counts by increasing budget from zero to first full recovery | First full budget |
|---|---|---|
| 4 | 11, 41, 63, 64 | 3 |
| 5 | 38, 305, 739, 981, 1021, 1024 | 5 |

## A distinction the proof must handle

For a **single fixed selector**, unrestricted continuations can distinguish too much. On vertices 0 through 3, let D={01}, G={12,13}, G'={23}. Every allowed addition disjoint from D gives identical terminal answers for these graphs (exhaustive check below). Yet the unrestricted addition {01} connects 0 to 3 in the first graph only. The frozen proposal's distributivity argument alone does not prove equality of these single coordinates.

The **whole bounded-budget quotient** does have the intended equality. For every unrestricted coordinate (D,H), the graph (G minus D) union H equals (G union H) minus (D minus H). That alternative selector has size at most |D| and belongs to the declared family. Conversely every legal coordinate is realized by adding H minus D to G minus D. Thus equality of all outputs agrees in both directions for every downward-closed selector family. An exact-size-only selector family would need a separate argument. This proof changes my assessment of the proposed refinement: it survives the counterexample because smaller selectors are available.

The frozen threshold argument also relies on labeled simple graphs with distinct terminals and n>=4. Removing every other crossing edge of a cut with one side of size at most two and filling each side internally exposes a chosen differing edge. Conversely, to distinguish the complete graph from one missing an internal edge, a separating cut must split both terminals and that edge's two endpoints. Both sides have size at least two, so at least 2(n-2)-1 other crossing edges must disappear. I saw that argument in the specification; the oracle and coordinate objection above are my own checks.

## Replay

Executed locally with Python 3 via standard input. At n=5 the expensive base step checks 1,048,576 graph/continuation pairs; each subsequent refinement uses exact integer signatures. No paid resources.

```python
from itertools import combinations

def classify(rows):
    ids = {}
    return [ids.setdefault(row, len(ids)) for row in rows]

for n in (4, 5):
    edges = list(combinations(range(n), 2))
    size = 1 << len(edges)
    masks = range(size)
    # A terminal-disconnecting cut is a cut separating 0 from n-1.
    cuts = [sum(1 << j for j, (u,v) in enumerate(edges)
                if ((side >> u) ^ (side >> v)) & 1)
            for side in range(1, 1 << (n-1), 2)]
    connected = [all(g & cut for cut in cuts) for g in masks]
    sig = [sum(1 << h for h in masks if connected[g | h]) for g in masks]
    exact = wide = [0] * size
    mismatch = None
    for k in range(len(edges)+1):
        for d in (d for d in masks if d.bit_count() == k):
            allowed = sum(1 << h for h in masks if not h & d)
            rows = [sig[g & ~d] for g in masks]
            clipped = [row & allowed for row in rows]
            if mismatch is None and len(set(rows)) != len(set(clipped)):
                seen = {}
                for g, row in enumerate(clipped):
                    prior = seen.setdefault(row, g)
                    if rows[prior] != rows[g]:
                        mismatch = (d, prior, g)
                        break
            exact = classify(zip(exact, clipped))
            wide = classify(zip(wide, rows))
        print(n, k, len(set(exact)), len(set(wide)), exact == wide)
    print('first coordinate overdistinction (D,G,G2)', mismatch)
```

Next compare against E1's exact report and result, check the reusable-deletion witness and the dictionary/selector accounting, and determine whether the submitted proof already handles the selector issue. No terminal verdict yet.
