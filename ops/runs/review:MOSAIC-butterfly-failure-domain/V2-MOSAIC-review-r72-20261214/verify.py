#!/usr/bin/env python3
"""Independent truth-table enumeration of frozen MOSAIC packet (no author code)."""
from itertools import product
from collections import defaultdict
import json
A,B=0b1010,0b1100
def mix(mask, signals):
    x=0
    for j,v in enumerate(signals):
        if mask>>j&1: x ^= v
    return x
def good(p,q):
    return len({((p>>i)&1,(q>>i)&1) for i in range(4)})==4
def output(k,c,fail):
    def slot(i,inputs):
        return 0 if i in fail else mix(c[i],inputs)
    su,sv=slot(0,(A,B)),slot(1,(A,B))
    ut,vt,uw,vw=slot(2,(su,)),slot(3,(sv,)),slot(4,(su,)),slot(5,(sv,))
    wx=tuple(slot(6+j,(uw,vw)) for j in range(k))
    return (ut,slot(6+k,wx)),(vt,slot(7+k,wx))
def census(k):
    dims=[4,4,2,2,2,2]+[4]*k+[2**k]*2
    n=len(dims); all_fail=[frozenset()]+[frozenset([i]) for i in range(n)]
    groups={'nominal':[0], 'central':[0]+[7+j for j in range(k)], 'physical':list(range(n+1))}
    rows=defaultdict(lambda:{'count':0,'min':None,'witness':None})
    full=common_mode=table_checks=baseline_count=0
    for c in product(*(range(d) for d in dims)):
        full+=1;active=sum(x!=0 for x in c)
        xor_edges=[i for i,x in enumerate(c) if x.bit_count()>1]
        nodes=['s','s','u','v','u','v']+['w']*k+['x','x']
        xor_nodes=len({nodes[i] for i in xor_edges})
        if not xor_edges: baseline_count+=1
        flags=[]
        for fail in all_fail:
            out=output(k,c,fail)
            flags.append(all(good(*pair) for pair in out));table_checks+=1
        if all(good(*pair) for pair in output(k,c,frozenset(range(6,6+k)))): common_mode+=1
        for regime,idx in groups.items():
            if not all(flags[i] for i in idx): continue
            for metric,category in [('architecture','linear'),('xor_edges',str(len(xor_edges))),('xor_nodes',str(xor_nodes))]+([('architecture','forwarding')] if not xor_edges else []):
                row=rows[(regime,metric,category)];row['count']+=1
                if row['min'] is None or active<row['min']:
                    row['min']=active;row['witness']=list(c)
    return {'policies':full,'forwarding_policies':baseline_count,'failure_checks':table_checks,'common_mode_successes':common_mode,'rows':{'/'.join(key):v for key,v in sorted(rows.items())}}
if __name__=='__main__':
    results={str(k):census(k) for k in (1,2)}
    assert [results[str(k)]['policies'] for k in (1,2)]==[4096,65536]
    for r in results.values():
        assert r['common_mode_successes']==0
        assert not any(key.startswith('physical/') for key in r['rows'])
    print(json.dumps(results,indent=2,sort_keys=True))
