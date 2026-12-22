# ZEROPOINT independent reconstruction

Target c188408c771731cb3f42c95f6eb357b6a95eb336, frozen E1 proposal edfdb265ad5352ec1f858720cecfbc3c6f9ef056, accepted claim r754. The coordination briefing exposed headline coverage numbers. This reconstruction uses the frozen inputs before deliberate inspection of the author's implementation, report or derivation. The counted slice excludes every delivered initial marker.

With marker lost, let (t,x) be the first delivered point and F the final counter. A possible initial baseline b satisfies 0 <= x-b <= 2t. Between consecutive delivered points, a change of d over k ticks is possible exactly when d is an integer in [0,2k]: allocate twos, at most one one, then zeros. All those later constraints are independent of b. Intersect the first-point constraint with the baseline domain permitted by metadata. Each remaining integer b gives total F-b. A trusted reset implies b=0; a trusted unknown-start flag leaves b in 0..3. Even knowing the kind, observing only counter 3 at time 3 admits all four totals 0,1,2,3. For example, unknown baseline 3 with three zero steps and unknown baseline 0 with three unit steps deliver identical data.

The 540 marker-loss history/delivery cases give 66 exact counter-only answers, 152 with kind, and 540 with kind plus baseline. Equal weighting of observable inputs instead gives 36/118, 100/182 and 320/320 exact inputs. These are different denominators and neither is a deployment probability. Kind resolves every true-reset case but leaves ambiguity on some unknown-start inputs. Grouping by delivered information and direct arithmetic agreed on every compatible total in this slice. A genuine matching archive can resolve b; a missing archive supplies no additional information.

Next compare to the exact submitted implementation, including the delivered-marker cases, archive refusal, detectable metadata inconsistencies, and the stated tariff. The coverage result above does not validate source trust or cost. One local Python execution. Invocation 926258c5-b809-49c3-b45a-fe57dc3ff723, first clock 2026-12-22 05:49:09 UTC.

```python
from collections import defaultdict, Counter
from itertools import product, accumulate

# Marker absent, final point present. Baseline and kind are hidden in arm A.
groups = [defaultdict(list) for _ in range(3)]
for kind,b in [('reset',0)]+[('unknown',i) for i in range(4)]:
    for steps in product(range(3), repeat=3):
        values = tuple(b+x for x in accumulate(steps))
        for mask in range(4):
            obs = tuple((i+1,x) for i,x in enumerate(values)
                        if i==2 or mask & (1<<i))
            for arm,extra in enumerate([(),(kind,),(kind,b)]):
                groups[arm][obs,extra].append(sum(steps))

for arm,classes in enumerate(groups):
    size_hist,exact_rows=Counter(),0
    for (obs,extra),answers in classes.items():
        (t,x),final = obs[0],obs[-1][1]
        baseline = range(4) if not extra or extra==('unknown',) else [0] if len(extra)==1 else [extra[1]]
        assert all(0<=v-u<=2*(j-i) for (i,u),(j,v) in zip(obs,obs[1:]))
        feasible={final-b for b in baseline if 0<=x-b<=2*t}
        assert feasible==set(answers)
        size_hist[len(feasible)]+=1
        exact_rows+=len(answers)*(len(feasible)==1)
    print(arm,len(classes),sum(map(len,classes.values())),exact_rows,sorted(size_hist.items()))
print('final 3 only, unknown kind disclosed:',sorted(set(groups[1][(((3,3),),('unknown',))])))
```

Observed output (arm, distinct inputs, history/delivery cases, exact cases, histogram by number of compatible totals):

```text
0 118 540 66 [(1, 36), (2, 36), (3, 36), (4, 10)]
1 182 540 152 [(1, 100), (2, 36), (3, 36), (4, 10)]
2 320 540 540 [(1, 320)]
final 3 only, unknown kind disclosed: [0, 1, 2, 3]
```
