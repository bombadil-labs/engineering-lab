from itertools import combinations, combinations_with_replacement
from collections import Counter
from math import comb

def verify(profile, committee, candidates):
    coalitions = [group for group in combinations(range(6), 3)] + [tuple(range(6))]
    alternatives = [(x,) for x in candidates] + list(combinations(candidates, 2))
    gains = {a: {i for i, ballot in enumerate(profile)
                 if len(set(a) & ballot) > len(committee & ballot)} for a in alternatives}
    exact = [a for a in alternatives if any(set(group) <= gains[a]
             for group in coalitions if len(group) == 3 * len(a))]
    count = [a for a in alternatives if len(gains[a]) >= 3 * len(a)]
    assert exact == count
    return exact

def census():
    candidates = 'ABC'
    ballots = [frozenset(s) for n in range(4) for s in combinations(candidates, n)]
    seen, totals, example = {}, Counter(), None
    for profile in combinations_with_replacement(ballots, 6):
        tally = tuple(sum(x in b for b in profile) for x in candidates)
        for pair in combinations(candidates, 2):
            blocks = verify(profile, set(pair), candidates)
            core = not blocks
            totals[core] += 1
            key = pair, tally
            prev = seen.setdefault(key, (core, profile, blocks))
            if prev[0] != core and example is None:
                fmt = lambda p: [''.join(sorted(b)) or '-' for b in p]
                example = (pair,tally,fmt(prev[1]),prev[2],fmt(profile),blocks)
    assert sum(totals.values()) == 3 * comb(13,6)
    print("committee cases", sum(totals.values()), "core",totals[True],"blocked",totals[False])
    print("first opposing pair",example)

if __name__ == '__main__':
    census()
