"""Nine messages across three elementary cellular automata.

Run with Python 3.10+ and no packages. Running the file checks the headline
numbers, builds a lookup decoder and prints a witness. Functions are reusable.

A message is a balanced seed on a 12-site ring. A fixed unknown Wolfram rule
from {30,45,110} acts synchronously. A listener observes one fixed unknown cell
at every tick starting at an unknown time in {1,2,3,4}. At most one bit of
the entire record is flipped. The transmitter uses one codebook regardless
of rule. No feedback, reset, time-zero observation or other side channel.

The search is exact for this one-use problem. The infinity comparison uses
eventual periodicity, not an arbitrary long simulation. This is a small,
independent example of zero-error coding, not an asymptotic capacity result.
"""
from collections import defaultdict
from itertools import combinations

N = 12
RULES = (30, 45, 110)
STARTS = (1, 2, 3, 4)
# Strings use spatial order left to right, with the two ends adjacent.
CODE = ("000000111111", "000001110111", "000010011111",
        "000101001111", "000101011101", "000110011101",
        "000111010101", "001001110101", "001100110011")


def seeds():
    # A rotation just permutes the unknown observing sites. Reflections
    # are NOT factored out. Include rings with shorter spatial periods.
    for ones in combinations(range(N), N // 2):
        x = ''.join('1' if i in ones else '0' for i in range(N))
        if x == min(x[i:] + x[:i] for i in range(N)):
            yield x


def step(x, rule):
    return ''.join(str((rule >> int(x[i-1] + x[i] + x[(i+1) % N], 2)) & 1)
                   for i in range(N))


def orbit(x, rule):
    seen, rows = {}, []
    while x not in seen:
        seen[x] = len(rows)
        rows.append(x)
        x = step(x, rule)
    return rows, seen[x]


def primitive(s):
    # Keep the phase. Two different rotations of a tail may be distinguishable.
    return s[:(s+s).find(s, 1)]


def records(xs):
    orbits = {(i,r): orbit(x,r) for i,x in enumerate(xs) for r in RULES}
    width = max(32, max(p for rows,p in orbits.values()))
    data = set()
    for (i,r), (rows,p) in orbits.items():
        period = len(rows) - p
        for col in zip(*rows):
            stream = ''.join(col) + ''.join(col[p:]) * (2 + (width+max(STARTS))//period)
            for start in STARTS:
                stop = start + width
                head = int(stream[start:stop], 2)
                tail = primitive(stream[stop:stop+period])
                data.add((i,r,head,tail))
    return width, data


def variants(w, length):
    yield w
    for bit in range(length):
        yield w ^ (1 << bit)


def compatibility(n, width, data, length):
    """An edge means every pair of admissible observations stays separable.
    Radius-one error balls intersect exactly at Hamming distance <= 2.
    For unlimited observation, distinct periodic tails differ infinitely often.
    For identical tails check the entire preperiod, using the first 32 bits
    only as an index to cheaply find pairs that might collide.
    """
    adj = [((1 << n) - 1) ^ (1 << i) for i in range(n)]
    forbidden = 0
    buckets = defaultdict(list)
    k = length if length is not None else 32
    if not 1 <= k <= width:
        raise ValueError('Increase the minimum prefix width in records()')
    for i,rule,head,tail in data:
        w = head >> (width-k)
        for v in variants(w,k):
            key = v if length is not None else (v,tail)
            for j,other,h in buckets[key]:
                if length is None and (head ^ h).bit_count() > 2:
                    continue
                if i != j:
                    adj[i] &= ~(1 << j)
                    adj[j] &= ~(1 << i)
                elif rule != other:
                    # Such a message is legal when the task is just decoding.
                    forbidden |= 1 << i
            buckets[key].append((i,rule,head))
    return adj, forbidden


def maximum_clique(adj, forbidden=0):
    """Branch on the least remaining vertex, try inclusion and exclusion."""
    def search(mask):
        best = []
        while mask.bit_count() > len(best):
            bit = mask & -mask
            mask ^= bit
            i = bit.bit_length()-1
            candidate = [i] + search(mask & adj[i])
            if len(candidate) > len(best):
                best = candidate
        return best
    return search(((1 << len(adj))-1) & ~forbidden)


def decoder(code=CODE, length=32):
    """Independent finite check. Directly enumerate all received words."""
    table = {}
    for i,x in enumerate(code):
        for r in RULES:
            rows = [x]
            for _ in range(max(STARTS)+length-1):
                rows.append(step(rows[-1], r))
            for col in zip(*rows):
                for start in STARTS:
                    w = int(''.join(col[start:start+length]), 2)
                    for v in variants(w,length):
                        if table.setdefault(v,i) != i:
                            raise ValueError('Incompatible codewords')
    return table


def main():
    xs = sorted(seeds())
    width,data = records(xs)
    print(f'{len(xs)} balanced rotation classes. Common prefix length {width}.')
    assert len(xs) == 80 and set(CODE) <= set(xs)
    print('Readings | message only | message and rule')
    for length,expected in [(24,7), (25,8), (31,8), (32,9), (None,9)]:
        adj,forbidden = compatibility(len(xs),width,data,length)
        a = maximum_clique(adj)
        b = maximum_clique(adj,forbidden)
        print(f"{length or 'infinite':>8} | {len(a):>12} | {len(b):>16}")
        assert len(a) == expected
        if length in (32,None):
            assert len(b) == 8
            print('  Ambiguous rules for', ', '.join(x for i,x in enumerate(xs)
                                                        if (forbidden >> i) & 1))
    table = decoder()
    print(f'Checked {len(CODE)*len(RULES)*N*len(STARTS)*33:,} reception scenarios.')
    print('Codebook in message order:', *CODE)
    # A concrete impossibility witness for also learning the dynamics.
    # At site 2 (zero-based), starting at tick 3, both rules give 1010...
    for rule in (45,110):
        h,p = orbit(CODE[-1], rule)
        assert p <= 3 and len(h)-p == 2
        assert ''.join((h+h[p:]*2)[t][2] for t in (3,4)) == '10'
        print('Site 2 from tick 3 for rule', rule, 'repeats 10 forever.')
    x = CODE[4]
    rows = [x]
    for _ in range(35):
        rows.append(step(rows[-1], 45))
    word = ''.join(row[7] for row in rows[4:36])
    received = int(word,2) ^ (1 << 11)
    assert table[received] == 4
    print(f'Example with one flip: {received:032b} -> {CODE[table[received]]}')


if __name__ == '__main__':
    main()
