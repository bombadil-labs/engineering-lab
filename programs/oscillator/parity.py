"""Sharpness witnesses for anonymous agreement counts. No third-party dependencies."""

from __future__ import annotations

from collections import Counter
from itertools import combinations
from math import comb

from .sensors import verify


def family(k: int, parity: int):
    """Four copies of k points, one column per subset of the requested parity."""
    if k < 3 or parity not in (0, 1):
        raise ValueError("need k >= 3 and a parity bit")
    rows = [[] for _ in range(4*k)]
    missing = [0]*k
    for mask in range(1 << k):
        if mask.bit_count() % 2 != parity:
            continue
        for i in range(k):
            selected = mask & (1 << i)
            if not selected:
                partner_bit = 1 << (missing[i] % 2)
                missing[i] += 1
            for copy in range(4):
                if selected:
                    symbol = copy
                else:
                    # Pair copies by flipping one bit. Labels 4 and above
                    # identify an unselected index and its matched copy pair.
                    symbol = 4 + 4*i + min(copy, copy ^ partner_bit)
                rows[k*copy+i].append(symbol)
    return list(map(tuple, rows))


def sparse_counts(rows, order):
    """Count common readings by the actual nonempty blocks. Missing keys mean zero."""
    counts = Counter()
    for col in zip(*rows):
        for value in set(col):
            block = [i for i, x in enumerate(col) if x == value]
            for size in range(1, min(order, len(block))+1):
                counts.update(combinations(block, size))
    return counts


def certificate(rows):
    """Find a peeling witness, paying for a second sensor only if necessary."""
    left = set(range(len(rows)))
    order = []
    width = len(rows[0])
    while len(left) > 1:
        for cost in (1, 2):
            for cols in combinations(range(width), cost):
                frequencies = Counter(tuple(rows[i][c] for c in cols) for i in left)
                chosen = next((i for i in sorted(left)
                               if frequencies[tuple(rows[i][c] for c in cols)] == 1), None)
                if chosen is not None:
                    break
            if chosen is not None:
                break
        if chosen is None:
            raise ValueError("no one- or two-sensor start")
        order.append((chosen, cols))
        left.remove(chosen)
    order.append((left.pop(), ()))
    return order


def replay(k: int):
    even, odd = family(k, 0), family(k, 1)
    a, b = (sparse_counts(rows, k) for rows in (even, odd))
    differences = {S for S in a.keys() | b.keys() if a[S] != b[S]}
    assert differences == {tuple(range(i*k, (i+1)*k)) for i in range(4)}
    assert max(v for S, v in a.items() if len(S) == 2) == 2**(k-3)
    assert all(min(Counter(col).values()) >= 2 for col in zip(*even))
    costs = []
    for rows in (even, odd):
        order = certificate(rows)
        assert verify(rows, order)
        costs.append(sum(len(cols) for _, cols in order))
    assert costs == [4*k, 4*k-1]
    return k, 2**(k-3), len(even[0]), sum(comb(4*k, j) for j in range(1, k)), costs


if __name__ == "__main__":
    print("k max_overlap sensors matching_subsets even_and_odd_costs")
    for degree in range(3, 9):
        print(*replay(degree))
