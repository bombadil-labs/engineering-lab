"""Finite Babel replay. Python 3.10+, standard library; no external solvers."""
from itertools import combinations
from functools import lru_cache

RULES = (30, 45, 110)
BASE = "000000111111 000001110111 000010011111 000101001111 000101011101 000110011101 000111010101 001001110101 001100110011".split()
TEN = BASE + ["001011001101"]
LEFT = "001001110101 000100101111 001100110011 000101001111 000101010111 001011001011 000111010101 001001110011 001010100111 000010111101".split()
DOUBLE = "010101010101 001101001101 001100110101 001010011101 001010011011 001001110101 001001101101 000110100111 000110010111 000101010111 000101001111 000100101111 000011010111 000010011111".split()

def evolve(row, rule):
    def bit(i):
        return (row >> (i % 12)) & 1
    return sum(((rule >> (4*bit(i-1)+2*bit(i)+bit(i+1))) & 1) << i for i in range(12))

@lru_cache(None)
def streams(seed, rule):
    row = int(seed[::-1], 2)
    cols = [0]*12
    for t in range(36):
        for i in range(12):
            cols[i] |= ((row >> i) & 1) << t
        row = evolve(row, rule)
    return cols

def traces(seed, rule, length, cut, direction, both):
    cols = streams(seed,rule)
    low = (1 << cut)-1
    full = (1 << length)-1
    for start in range(1,5):
        for i in range(12):
            first, second = cols[i] >> start, cols[(i+direction)%12] >> start
            if both: # all readings from first sensor followed by all from second
                yield (first & full) | ((second & full) << length)
            else:
                yield (first & low) | (second & (full ^ low))

def reception_words(word, width):
    yield word
    for bit in range(width):
        yield word ^ (1 << bit)

def replay(book, length, cut, direction, both=False):
    decoded = {}
    cases = 0
    width = length*(2 if both else 1)
    for s in book:
        for r in RULES:
            for word in traces(s,r,length,cut,direction,both):
                for noisy in reception_words(word,width):
                    assert decoded.setdefault(noisy,(s,r)) == (s,r)
                    cases += 1
    print("replay",length,cut,direction,both,cases,len(decoded),flush=True)

def graph(seeds, length, cut, direction):
    # Each received string indexes every seed that could have produced it.
    previous = {}
    conflict = [0]*len(seeds)
    eligible = 0
    for i,s in enumerate(seeds):
        within = set()
        valid = True
        earlier = 0
        for r in RULES:
            balls = {v for w in set(traces(s,r,length,cut,direction,False))
                       for v in reception_words(w,length)}
            if not within.isdisjoint(balls):
                valid = False
                break
            within.update(balls)
        if not valid:
            continue
        eligible |= 1 << i
        for v in within:
            seen = previous.get(v,0)
            earlier |= seen
            previous[v] = seen | (1 << i)
        conflict[i] = earlier
        while earlier:
            bit = earlier & -earlier
            conflict[bit.bit_length()-1] |= 1 << i
            earlier ^= bit
    return eligible, [eligible & ~(c | (1 << i)) for i,c in enumerate(conflict)]

def maximum(pool, adjacency):
    best = 0
    def visit(p, size):
        nonlocal best
        best = max(best,size)
        remaining, order, bounds, color = p, [], [], 0
        while remaining:
            color += 1
            layer = remaining
            while layer:
                b = layer & -layer
                j = b.bit_length()-1
                order.append(j)
                bounds.append(color)
                remaining ^= b
                layer &= ~b & ~adjacency[j]
        for j, bound in zip(reversed(order), reversed(bounds)):
            if size+bound <= best:
                return
            visit(p & adjacency[j],size+1)
            p ^= 1 << j
    visit(pool,0)
    return best

def main():
    # Verify indefinite stationary equality using repetition of the full states.
    for r in (45,110):
        row = int("001100110011"[::-1],2)
        for _ in range(3):
            row = evolve(row,r)
        seen, bits, moved = {}, [], []
        while row not in seen:
            seen[row] = len(bits)
            bits.append((row>>2)&1)
            moved.append((row>>3)&1)
            row = evolve(row,r)
        print("stationary/site-right cycles",r,seen[row],bits,moved)
    for args in [(TEN,32,16,1),(TEN,29,16,1),(LEFT,26,18,-1),(BASE,32,32,1,True),(DOUBLE,32,32,1,True)]:
        replay(*args)
    seeds = sorted({min(s[i:]+s[:i] for i in range(12))
                    for n in range(4096) if n.bit_count()==6
                    for s in [format(n,'012b')]})
    assert len(seeds)==80
    base = sum(1 << seeds.index(s) for s in BASE)
    for length in (25,28,32):
        results = []
        for direction in (-1,1):
            for cut in range(length+1):
                allowed, adj = graph(seeds,length,cut,direction)
                if length == 28:
                    if base & ~allowed or any(base & ~(adj[i] | 1<<i) for i,s in enumerate(seeds) if s in BASE):
                        continue
                    candidates = allowed & ~base
                    for i,s in enumerate(seeds):
                        if s in BASE:
                            candidates &= adj[i]
                    results.append((candidates.bit_count(),direction,cut))
                else:
                    results.append((maximum(allowed,adj),direction,cut))
        print("extenders" if length==28 else "maximum",length,max(results,default=None),"qualifying schedules",len(results),flush=True)

if __name__ == "__main__":
    main()
