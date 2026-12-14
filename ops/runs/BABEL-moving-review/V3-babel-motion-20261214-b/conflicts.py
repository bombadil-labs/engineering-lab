from verify import BASE, RULES, traces
from itertools import combinations

def first_conflict(length, cut, direction):
    labels = [(s,r,set(traces(s,r,length,cut,direction,False))) for s in BASE for r in RULES]
    for (s,r,words),(ss,rr,others) in combinations(labels,2):
        for w in sorted(words):
            for v in sorted(others):
                if (w^v).bit_count() <= 2:
                    return (s,r,w,ss,rr,v,(w^v).bit_count())

if __name__ == "__main__":
    for d in (-1,1):
        for cut in range(29):
            witness = first_conflict(28,cut,d)
            assert witness is not None
            print(d,cut,*witness)
