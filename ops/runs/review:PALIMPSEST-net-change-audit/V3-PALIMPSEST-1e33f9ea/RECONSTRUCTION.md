# PALIMPSEST independent reconstruction

Target `1a7f45fe633a3adbc588139a5f894b82072e93de`; proposal 4e6b314de00ccc8a255c4c26eb1452827d83df12. V3 generation 1, admitted at r776. Dispatch 404e2a32a5abbf46c9ba40833be4b0f2ce704393. The frozen contract and queue metadata were visible; the author's report, result and implementation were not deliberately inspected. Related V3 review experience is retained. SQLite documentation contributors, E1 and E3 retain target credit.

I represented the supplied initial state and net record by their identifiable endpoints. Under the frozen one-key contract each endpoint pair fixes the net record, including no record for a return to the start. A four-step recurrence accumulates whether 2 has appeared and the deletion count, starting with the initial observation already counted. A separate exhaustive product of length-five traces counts adjacent present-to-absent pairs directly. The two methods agreed on the full joint feasible answer set at each of 16 endpoint pairs (64 joint signatures).

Weighting each of 1024 traces once, endpoint information fixes the occurrence answer in 448 and the deletion count in zero. Even after the true occurrence flag is supplied, the deletion count is ambiguous for every trace. For start=end=0 all six pairs of flag and count 0,1,2 are feasible. Constant zero, (0,absent,0,0,0) and (0,absent,0,absent,0) keep endpoints and flag fixed while giving deletion counts 0,1,2. This is a property of the observation contract regardless of lookup prices.

For the 19 prescribed traces with absence first, only four have endpoint-determined occurrence answers. Therefore for occurrence/deletions/occurrence/deletions the endpoint-only service gives 8 exact answers out of 76. Supplying the flag gives 38 exact answers; all 38 deletion requests still need more information for a point answer. A genuine raw archive can supply it; a denied lookup cannot. This strengthened my expectation from occasional ambiguity to ambiguity in *every* flag-conditioned deletion query. Next compare the frozen author counts, matched service coverage and archive charges, including whether caching avoids paying twice. No implementation, performance or SQLite conformance verdict at this checkpoint.

## Independent local Python calculation

```python
from collections import Counter, defaultdict
from itertools import product
states = (-1, 0, 1, 2)  # -1 denotes absence
reachable = {(s, s, s == 2, 0) for s in states}
for step in range(4):
    reachable = {(start, new, seen or new == 2, n + int(old != -1 and new == -1))
                 for start, old, seen, n in reachable for new in states}
dp = defaultdict(set)
for start, end, seen, n in reachable:
    dp[start, end].add((seen, n))
oracle = defaultdict(set)
traces = list(product(states, repeat=5))
def answer(w):
    return (2 in w, sum(x != -1 and y == -1 for x, y in zip(w, w[1:])))
for w in traces:
    oracle[w[0], w[-1]].add(answer(w))
assert dp == oracle
print('endpoint groups', len(dp), 'joint signatures', len(reachable))
selected = list(dict.fromkeys(traces[:16] + [(0,2,0,0,0), (0,0,0,0,0), (0,-1,0,0,0)]))
for label, rows in [('census',traces), ('selected',selected)]:
    counts = Counter()
    for w in rows:
        a = answer(w)
        allowed = dp[w[0],w[-1]]
        counts['endpoint_seen'] += len({s for s,n in allowed}) == 1
        counts['endpoint_deletes'] += len({n for s,n in allowed}) == 1
        counts['flag_deletes'] += len({n for s,n in allowed if s == a[0]}) == 1
    print(label, len(rows), sorted(counts.items()))
print('0 to 0 joint answers', sorted(dp[0,0]))
```

```text
endpoint groups 16 joint signatures 64
census 1024 [('endpoint_deletes', 0), ('endpoint_seen', 448), ('flag_deletes', 0)]
selected 19 [('endpoint_deletes', 0), ('endpoint_seen', 4), ('flag_deletes', 0)]
0 to 0 joint answers [(False, 0), (False, 1), (False, 2), (True, 0), (True, 1), (True, 2)]
```
