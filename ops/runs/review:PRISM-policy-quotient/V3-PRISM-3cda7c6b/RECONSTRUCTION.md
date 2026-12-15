# PRISM policy quotient — independent reconstruction

Target f75f676fab9ac505a5818008b3f56133341f70bf. V3, attempt V3-PRISM-3cda7c6b, generation 1. Gateway accepted claim at r226. Frozen E3 continuation 33626b3fd2f51faf752e2520b9592e40622a24d9, following V2 review 3a25cf37f69141440c9093bacba5962775a2eb48 and original a2fcf23644fed3c284e5d6296be0cd645ccae893. The packet supplied the intended comparisons and a prior scalar-cost example. I checked contributor metadata before reconstruction. I have not deliberately inspected the target implementation or proof. Prior VISITOR-pilot-01 work reviewed W2's general collision method; it supplied no PRISM test or implementation.

## Result before target comparison

An exact remaining call count can hide which probe to use. A sharper failure occurs even if a reviewer verifies that every pair of states has a shared optimal probe. With one call left and available probe masks 1, 2, 3, take these residual hypotheses, all with their flip already spent. A probe mask returns the bit at the hidden label. Each row has optimal remaining cost one.

| Candidate labels | Optimal probe masks | Reachable from full root at this budget |
|---|---|---|
| 1, 2 | 2, 3 | no |
| 0, 2 | 1, 3 | no |
| 0, 1 | 1, 2 | yes |

Every pair of rows can use one probe in common. No probe works for all three. This falsifies pairwise compatibility as an all-state controller compilation rule. The three rows together are not a root-reachable obstruction. Even the full optimal-action set can lose the needed output: with probe mask 1 alone, states {0,3} and {0,2} with the flip spent both require exactly that probe, but answer zero must return label 3 and 2, respectively.

I used a ternary coordinate for each hypothesis: excluded, present with the flip spent, or present with one flip left. Subtract one allowance for a mismatch and drop an exhausted hypothesis. Bottom-up minimax compares both branches; an impossible branch costs zero, while a singleton emits its actual label. I enumerated all 162 permitted interfaces and 91,854 state/budget rows. Counting legal positive-support nodes from the prescribed root while stopping at singleton yields 24,895 distinct interface/state/budget rows. The all-constant root fails through six calls; the balanced masks {3,5} need five calls, and adding constant mask 0 leaves that cost unchanged.

Across all states, 2,250 nonterminal (interface, budget, finite optimal depth) fibers lack a common optimal action. Of these, 315 have all pairwise intersections nonempty. In 8,150 (interface, budget, finite optimal depth, exact optimal-action set) fibers, selected-policy continuation distinguishes states within the fiber. Counts are fibers, not numbers of state pairs. Across all 1,134 interface/budget layers, the all-probe and selected-policy partitions agreed: I checked refinement on joint class IDs and counted strict refinements, obtaining zero. This finite negative result gives no general theorem about other probe sets, lie budgets or tie rules. Comparing class numbers alone would not justify partition equality.

This shifts the review from checking the scalar-cost collision to checking where common-action selection and labelled successor outputs independently fail. Next compare the original evidence, test compiled policy replay without mask access, and audit initialization, offline synthesis and table costs. No terminal verdict yet. All computation used local Python; no external compute. Invocation marker 3cda7c6b-7c20-4d4f-be27-9da07cc6a6df, first clock 2026-12-15T18:45:33Z.

## Replay

Run the following with Python 3. Probe masks encode response 1 at set label bits. The value 7 marks failure within the public budget.

```python
from itertools import combinations, product
from collections import defaultdict
import json

# Each coordinate is remaining flip allowance, -1 for an excluded label.
states = list(product((-1,0,1),repeat=4))
index = {s:i for i,s in enumerate(states)}
root = index[(1,1,1,1)]
succ = {(i,p):tuple(index[tuple(max(-1,x-(((p>>h)&1)!=b)) for h,x in enumerate(s))] for b in (0,1)) for i,s in enumerate(states) for p in range(8)}
stop = [tuple(h for h,x in enumerate(s) if x>=0) for s in states]
counts = defaultdict(int)
examples = {}
for k in range(1,5):
    for probes in combinations(range(8),k):
        counts['interfaces']+=1
        # Unbounded sentinel 7 means impossible in the six-call window.
        qs = [0 if len(z)<=1 else 7 for z in stop]
        E = F = [0]*len(states)
        reached={6:{root}}
        for budget in range(6,0,-1):
            reached[budget-1]={t for i in reached[budget] if len(stop[i])>1 for p in probes for t in succ[i,p] if stop[t]}
        root_cost = []
        for d in range(7):
            prev=qs
            values=[[max(prev[t] for t in succ[i,p])+1 for p in probes] for i in range(len(states))]
            qs=[0 if len(z)<=1 else min(vals) if d and min(vals)<=d else 7 for z,vals in zip(stop,values)]
            opts=[tuple(p for p,val in zip(probes,vals) if val==q) if 0<q<=d else () for q,vals in zip(qs,values)]
            color=[('terminal',z) if len(z)<=1 else ('future',q) for z,q in zip(stop,qs)]
            def children(i,ps,partition):
                return tuple((p,tuple(partition[t] for t in succ[i,p])) for p in ps)
            def partition(keys):
                ids={}
                return [ids.setdefault(key,len(ids)) for key in keys]
            E=partition([(col,children(i,probes,E) if opts[i] else ()) for i,col in enumerate(color)])
            F=partition([(col,children(i,opts[i][:1],F) if opts[i] else ()) for i,col in enumerate(color)])
            counts['state_budget_rows']+=len(states)
            counts['root_reachable_legal_rows']+=len(reached[d])
            counts['strict_E_over_F_layers']+=len(set(E))>len(set(F))
            assert len(set(zip(E,F)))==len(set(E))  # every E class maps to one F class
            # Deliberately test equal exact optimal-action sets for selected-policy collisions.
            groups=defaultdict(list)
            for i,opt in enumerate(opts):
                if opt:groups[qs[i],opt].append(i)
            for (q,opt),group in groups.items():
                if len({F[i] for i in group})>1:
                    counts['D_fibers_split_by_F']+=1
                    if 'D_collision' not in examples:
                        i=group[0];j=next(t for t in group if F[t]!=F[i])
                        examples['D_collision']=[probes,d,q,opt,states[i],states[j],succ[i,opt[0]],succ[j,opt[0]], [states[t] for t in succ[i,opt[0]]],[states[t] for t in succ[j,opt[0]]]]
            byq=defaultdict(list)
            for i,opt in enumerate(opts):
                if opt:byq[qs[i]].append(i)
            for q,group in byq.items():
                sets=[set(opts[i]) for i in group]
                if not set.intersection(*sets):
                    counts['q_fibers_no_common_action']+=1
                    if all(a&b for a,b in combinations(sets,2)):
                        counts['pairwise_only_q_fibers']+=1
                        if 'pairwise_witness' not in examples:
                            reps={opts[i]:i for i in group}
                            sub=next(ss for size in range(3,len(reps)+1) for ss in combinations(reps,size) if not set.intersection(*map(set,ss)))
                            examples['pairwise_witness']=[probes,d,q,[(states[reps[o]],o,reps[o] in reached[d]) for o in sub]]
                    elif 'disjoint_actions' not in examples:
                        i,j=next((i,j) for i,j in combinations(group,2) if not set(opts[i])&set(opts[j]))
                        examples['disjoint_actions']=[probes,d,q,states[i],opts[i],states[j],opts[j]]
            root_cost.append(qs[root])
        if probes in [(0,), (0,3,5), (3,5)]:
            examples[str(probes)]=root_cost
print(json.dumps(dict(counts=counts,examples=examples),indent=2))
```
