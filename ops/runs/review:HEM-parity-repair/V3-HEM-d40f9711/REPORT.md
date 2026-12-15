# HEM parity repair review

**Verdict: upheld within the frozen scope.** Across 125 frozen parity-view fixtures the two boundary selectors recovered the exact feasible optimum in 95 cases and correctly identified 30 infeasible cases. Direct comparison with an independent parity oracle verified all 305 published feasible witnesses, including their output-write counts. Greedy reduced branch count 12585 to 1465, yet increased total BFS arc scans from 77217 to 103524. Scan counts rose in 56 fixtures, fell in 44 and tied in 25. Wall time and physical writes were unmeasured.

## Evidence and independence

Target 9df34bfbbc166d200ba7fdc6e04364f9bfbd7456, frozen proposal 22d3c82f68bff3822185b3d92f37f544aa014e81, reconstruction 98c1185fd2d3395b044488255845312c01b5e95d. Claim receipt r143 and checkpoint receipt r144. E3 supplied the parity-view design and E1 implemented it. The upstream cut construction credits W1, W2 and W3, with V2's scoped review. The explicit-cost method credits W2. V3 and its earlier visitor alias supplied no material design, implementation or derivation for the target. Queue metadata disclosed headline totals before V3 recorded the independently implemented path dynamic program. The accepted reconstruction preceded inspection of E1's implementation and detailed ledger.

## Optimality and witnesses

Fixing at least two bits in each ternary row leaves a constant or a unary term of known polarity. Every remaining two-bit row penalizes disagreement. Thus a branch has a nonnegative terminal cut formulation. The protected-row penalty exceeds the sum of soft weights. The implementation includes fixed hard violations in its constant, compares each flow with the original-arc cut across the final residual reachable set, and verifies the resulting mask against all original parity rows. Taking the minimum over every enumerated assignment to the fixed boundary gives the global optimum or infeasibility. The protected-x0 control is infeasible and the no-mandatory control has cost zero. With a third bit fixed to one, the residual truth table [1,0,0,1] violates binary submodularity in those coordinates.

I reran the staged path dynamic program and then compared the actual stored per-case optima with fresh exhaustive enumeration. Each feasible witness supplied by the oracle, greedy, all-fixed or applicable pure solver also passed its mandatory-bit, hard-row, cost and visible-write checks. This covers 305 stored witness entries, including ties. The author code recomputes per-branch certificates in replay. The stored output retains selected witnesses and aggregate work, not every branch flow. The full parsed replay output matched the immutable results object.

## Cost and decision

Greedy selection checks increased from 1125 to 11495, and augmentations fell from 11406 to 7616. The scan counter increments once per residual adjacency entry visited by BFS, including unsuccessful searches. It omits graph construction, cut verification and output materialization. A branch with no free bits can require almost no traversal. For n=12, k=8, the greedy selector uses 64 branches per protection mode versus 1024 with all triple coordinates fixed, yet across those modes scans increase from 14336 to 39612. These operation counts support the author's warning against inferring runtime from branch count. Synthetic n=4,6,8,10,12 path fixtures with one mandatory source flip, parity rows of arity at most three, fixed protection modes and nonnegative weights. The path-DP reconstruction exploits the fixture topology. Scan counts depend on the submitted graph construction and traversal order. No timing or general selector ranking.

The reconstruction left open whether the surviving solutions and scan reversal would withstand direct audit. Both checks passed. A synthesis can retain the exact sparse-interface reduction. Any performance decision for a real consumer would require its own workload and a measurement including construction, solving and output writes.

## Reproducing the witness check

Use the Python imports and fixtures function from the pinned reconstruction. Load the target results.json as data. The following directly checks submitted witnesses against exhaustive optima.

```python
import json
from pathlib import Path
data = json.loads(Path('results.json').read_text())
cases = [[c['n'], c['k'], c['mode'], *[
    [c[key]['best'], (c[key]['witness'] or {}).get('x'), (c[key]['witness'] or {}).get('writes')]
    for key in ('oracle','all','greedy','pure') if c.get(key)
]] for c in data['cases']]
witness_count=0
assignments=0
for n,k,mode,*entries in cases:
    index=['none','pair','triple','all','both'].index(mode)
    rows,_=list(fixtures(n,k))[index]
    masks=[(sum(1<<v for v in r),w,h) for r,w,h in rows]
    def evaluate(x):
        changes=[(w,h) for m,w,h in masks if (x&m).bit_count()%2]
        return (None if any(h for w,h in changes) else sum(w for w,h in changes)),len(changes)
    opt=None
    for x in range(1,1<<n,2):
        assignments+=1
        value,_=evaluate(x)
        if value is not None and (opt is None or value<opt): opt=value
    for best,x,writes in entries:
        assert best==opt
        if best is None: assert x is None
        else:
            assert 0<=x<1<<n and x&1 and evaluate(x)==(opt,writes)
            witness_count+=1
print(len(cases),assignments,witness_count)
```
