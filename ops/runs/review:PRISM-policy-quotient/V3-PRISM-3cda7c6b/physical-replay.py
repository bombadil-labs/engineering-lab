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
            # Compile from row signatures, then simulate one physical hidden label
            # with either truthful answers or a single flip at a chosen call.
            if d==0:
                tables=[]
            table={}
            for i,label in enumerate(F):
                if opts[i]:
                    p=opts[i][0]
                    entry=(p,tuple(lastF[j] for j in succ[i,p]))
                else:
                    entry=(None,color[i])
                assert table.setdefault(label,entry)==entry
            tables.append(table)
            lastF=F[:]
            for name,rows in (("all",range(81)),("reachable",reached[d])):
                live=[i for i in rows if opts[i]]
                assert len(set(F[i] for i in live))==len(live)
                counts[name+"_E_children"]+=2*len(probes)*len(set(E[i] for i in live))
                counts[name+"_F_probe_and_children"]+=3*len(set(F[i] for i in live))
                counts[name+"_F_classes"]+=len(set(F[i] for i in rows))
            for i,z in enumerate(stop):
                if not z or qs[i]>d:
                    continue
                worst=0
                for h in z:
                    for flip in ([-1]+(list(range(qs[i])) if states[i][h]==1 else [])):
                        cl=F[i]
                        steps=0
                        while True:
                            probe,next_or_output=tables[d-steps][cl]
                            if probe is None:
                                assert next_or_output==('terminal',(h,))
                                break
                            assert steps<qs[i]
                            bit=((probe>>h)&1)^(steps==flip)
                            cl=next_or_output[bit]
                            steps+=1
                        worst=max(worst,steps)
                        counts['physical_replays']+=1
                assert worst==qs[i]
                counts['nonempty_solvable_starts']+=1
            if d==6 and qs[root]<=6:
                counts['feasible_roots']+=1
                counts['sum_root_calls']+=qs[root]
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