# VERGE independent reconstruction

Target `4463c9ec236f0ae12da5ef6b0d46761ef141b6e1`; E1 proposal 24120e90f3353f3abdefae3405dbaa54eec3efa9; dispatch 4963e509fd312c00920d713506318c6107115c98. V3 generation 1, accepted r785. The specification, queue metadata and prior adjacent review exposure were available. I have not deliberately opened the author's implementation, derivation or result. E1 and the upstream Git shallow documentation contributors retain credit.

I computed full reflexive ancestry by union of parent closures in topological order. Separately I followed parent lists of retained vertices only. A visited target proves yes; exhausted traversal proves no only when no reachable list names a missing object. Every other answer is unknown. The traversal treats identifiers only as equality keys.

For all 64 ordered four-node graphs, all retained sets, and all ordered pairs of retained endpoints (including equal endpoints), there were 5,120 graph-weighted queries. All 2,879 yes and 1,765 no answers agreed with full ancestry. Of 476 unknown answers, 61 concealed a true ancestry relation and 415 a false one. These are exhaustive fixture counts, not an empirical distribution of Git queries.

I also grouped the cases by *everything* observable to the raw arm: retained IDs with their complete parent lists, and both query IDs. There were 260 distinct views with an unknown answer. In 30 of them, compatible completions actually disagreed. For example, retain 3 and 0, observe 3 naming missing parent 2 and 0 naming none. Either 2 names 0 or 2 has no parents. This is an abstract comparability witness, not two real Git histories sharing object hashes. In the other 230 views the finite ordered family gave only one truth value. This second count uses the fixture generator's order and fixed size and is not an ancestry algorithm for opaque real IDs.

The counts distinguish a conservative refusal from irreducible ambiguity under the finite oracle. Next compare the author's endpoint convention, definitive answers and unknown denominators, then inspect acquisition accounting and stated Git coverage. This checkpoint does not assess cost rankings, cache invalidation, source authenticity or actual Git behavior.

## Reproduction

Executed locally with Python; no supplied implementation was executed.

```python
from collections import Counter, defaultdict
from itertools import product

nodes = range(4)
edges = [(v, u) for v in nodes for u in range(v)]
counts = Counter()
compatible = defaultdict(set)
reported = {}
for switches in product((0, 1), repeat=len(edges)):
    parents = {v: set() for v in nodes}
    for on, (v, u) in zip(switches, edges):
        if on:
            parents[v].add(u)
    ancestors = {}
    for v in nodes:
        ancestors[v] = {v}.union(*(ancestors[u] for u in parents[v]))
    for mask in range(1, 16):
        have = {v for v in nodes if mask & (1 << v)}
        view = tuple((v, tuple(sorted(parents[v]))) for v in sorted(have))
        for desc in have:
            seen, todo, boundary = set(), [desc], False
            while todo:
                v = todo.pop()
                if v in seen:
                    continue
                seen.add(v)
                boundary |= bool(parents[v] - have)
                todo.extend(parents[v] & have)
            for target in have:
                truth = target in ancestors[desc]
                verdict = 'yes' if target in seen else 'unknown' if boundary else 'no'
                counts[verdict, truth] += 1
                key = (view, desc, target)
                compatible[key].add(truth)
                reported[key] = verdict
                assert verdict == 'unknown' or (verdict == 'yes') == truth
print('graph-weighted outcomes:', sorted(counts.items()))
print('distinct raw views with query:', len(compatible))
print('unknown views by number of feasible truths:',
      sorted(Counter(len(outcomes) for key, outcomes in compatible.items()
                     if reported[key] == 'unknown').items()))
```

```text
graph-weighted outcomes: [(('no', False), 1765), (('unknown', False), 415), (('unknown', True), 61), (('yes', True), 2879)]
distinct raw views with query: 2399
unknown views by number of feasible truths: [(1, 230), (2, 30)]
```
