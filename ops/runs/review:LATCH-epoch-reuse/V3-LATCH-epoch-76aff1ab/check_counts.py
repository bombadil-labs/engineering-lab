"""Compare aggregate certificate fields with combinatorial counts for the frozen horizon."""
import json
import sys
from itertools import product

with open(sys.argv[1]) as f:
    data = json.load(f)

domain = {(n,w,m,p) for n,m,p in product((2,3),(2,3),("monotone","wrap","retire","stop"))
          for w in (1,n)}
seen = set()
totals = dict(states=0, transitions=0, collisionEdges=0, blocked=0)
for row in data["rows"]:
    n,w,m,p = (row[k] for k in ("N","W","M","policy"))
    key = n,w,m,p
    assert key in domain and key not in seen
    seen.add(key)
    ordered = w == 1
    masks = n+1 if ordered else 2**n
    epochs = m if p=="stop" else m+1
    # One membership summary per class in each admitted epoch.
    states = epochs*masks
    current = n*states
    # Each earlier completed epoch supplies n possible identities. At first
    # reuse the retirement contract removes the matching generation.
    stale = n*masks*(epochs*(epochs-1)//2 - int(p=="retire"))
    # At final reuse, number of admissible unseen choices summed over masks.
    ambiguous = (n if ordered else n*2**(n-1)) if p=="wrap" else 0
    flag = int(p=="stop")
    rolls = epochs-1
    transfers = current+stale+rolls+flag
    width = ((m+1 if p=="monotone" else m)-1).bit_length()
    expected = dict(states=states,current=current,stale=stale,rolls=rolls,
        blocked=flag,reached=epochs-1,transitions=transfers,collisionEdges=ambiguous,
        membershipBits=n,wireBits=width,receiverTagBits=width,stopFlagBits=flag,
        retirementContract=p=="retire",defers=epochs*n*(n-1)//2 if ordered else 0)
    for k,v in expected.items():
        assert row[k]==v, (key,k,row[k],v)
    for k in totals:
        totals[k]+=expected[k]
assert seen==domain
assert (totals["states"],totals["transitions"])==(data["totalStates"],data["totalTransitions"])
print(len(seen),"configurations",totals)
