"""Exact comparison costs for a small set of jointly identifying sensors."""

from __future__ import annotations

from collections import Counter
from functools import lru_cache
from itertools import combinations, product


def signatures(rows):
    """All marginal histograms, ignoring names of the observed symbols."""
    return {cols: tuple(sorted(Counter(tuple(x[i] for i in cols) for x in rows).values()))
            for n in range(1, len(rows[0])+1)
            for cols in combinations(range(len(rows[0])), n)}


def optimal(rows):
    """Return minimum probes and a forced elimination order. Exponential in outputs."""
    if not rows or len(set(rows)) != len(rows) or len({len(x) for x in rows}) != 1:
        raise ValueError("need distinct sensor tuples of equal length")
    n = len(rows)
    width = len(rows[0])
    if n > 18 or width > 8:
        raise ValueError("exhaustive oracle for at most 18 outputs and 8 sensors")
    options = []
    for x in rows:
        choices = []
        for size in range(width+1):
            for cols in combinations(range(width), size):
                compatible = sum(1 << j for j, y in enumerate(rows)
                                 if all(x[k] == y[k] for k in cols))
                choices.append((cols, compatible))
        options.append(choices)

    @lru_cache(None)
    def solve(mask):
        if mask == 0:
            return 0, None
        best = n*width + 1
        witness = None
        for i in range(n):
            bit = 1 << i
            if not mask & bit:
                continue
            for cols, compatible in options[i]:
                if mask & compatible == bit:
                    cost = len(cols) + solve(mask ^ bit)[0]
                    if cost < best:
                        best, witness = cost, (i, cols)
                    break
        return best, witness

    mask = (1 << n) - 1
    cost = solve(mask)[0]
    order = []
    while mask:
        i, cols = solve(mask)[1]
        order.append((i, cols))
        mask ^= 1 << i
    solve.cache_clear()
    return cost, order


def verify(rows, order):
    """Check a certificate directly, without the optimizer or bit masks."""
    if not rows:
        return False
    left = set(range(len(rows)))
    for i, cols in order:
        if i not in left or any(k < 0 or k >= len(rows[i]) for k in cols):
            return False
        choices = {j for j in left if all(rows[i][k] == rows[j][k] for k in cols)}
        if choices != {i}:
            return False
        left.remove(i)
    return not left


def rectangles(rows):
    """Count two-by-two subsquares with swapped symbols in the second row."""
    table = {(x, y): z for x, y, z in rows}
    labels = sorted({x for x, _, _ in rows})
    return sum(table[a, c] == table[b, d] and table[a, d] == table[b, c]
               for a, b in combinations(labels, 2) for c, d in combinations(labels, 2))


def pair_of_tables():
    cells = list(product(range(4), repeat=2))
    return ([(x, y, (x+y) % 4) for x, y in cells],
            [(x, y, x ^ y) for x, y in cells])


def twins():
    """Two 12-output, four-sensor tables with identical pooled agreements."""
    return (
        [(2,0,0,2), (3,0,2,0), (0,0,3,4), (4,2,0,0), (0,4,0,3), (0,3,4,0),
         (4,1,1,2), (2,1,2,1), (1,1,3,5), (3,2,1,1), (1,5,1,3), (1,3,5,1)],
        [(2,3,0,0), (3,0,2,0), (4,0,0,4), (0,2,3,0), (0,4,0,2), (0,0,4,3),
         (2,1,3,1), (3,3,1,1), (4,1,1,5), (1,2,2,1), (1,1,5,2), (1,5,1,3)]
    )


def pooled(rows):
    """Gram matrix of concatenated one-hot sensor readings."""
    return [[sum(a == b for a, b in zip(x, y)) for y in rows] for x in rows]


def triple_agreements(rows):
    """Store positive triples without naming the sensors."""
    return {(i, j, k) for i, j, k in combinations(range(len(rows)), 3)
            if any(x == y == z for x, y, z in zip(rows[i], rows[j], rows[k]))}


def restored_blocks(K, triples):
    """Recover unlabeled reading classes where any pair agrees at most once."""
    n = len(K)
    if any(K[i][j] not in (0, 1) for i, j in combinations(range(n), 2)):
        raise ValueError("requires at most one shared sensor per distinct pair")
    blocks = set()
    for i, j in combinations(range(n), 2):
        if K[i][j]:
            others = {k for k in range(n) if tuple(sorted((i, j, k))) in triples}
            blocks.add(frozenset({i, j} | others))
    for i in range(n):
        if sum(i in block for block in blocks) < K[i][i]:
            blocks.add(frozenset({i}))
    return blocks


def anonymous_cost(K, triples):
    """Minimum cost from consistent anonymous agreements, without a routing plan."""
    blocks = restored_blocks(K, triples)
    if len(K) > 18 or any(K[i][i] < 2 for i in range(len(K))):
        raise ValueError("requires at least two sensors and at most 18 outputs")

    @lru_cache(None)
    def solve(left):
        if len(left) <= 1:
            return 0
        for block in blocks:
            unique = block & left
            if len(unique) == 1:
                # Taking this single now cannot make a later check more expensive.
                return 1 + solve(left - unique)
        return 2 + min(solve(left - {i}) for i in left)

    result = solve(frozenset(range(len(K))))
    solve.cache_clear()
    return result


def agreement_counts(rows, order):
    """Count sensors constant on each nonempty subset through the given order."""
    return {frozenset(S): sum(all(rows[i][k] == rows[S[0]][k] for i in S[1:])
                              for k in range(len(rows[0])))
            for size in range(1, min(order, len(rows))+1)
            for S in combinations(range(len(rows)), size)}


def restore_counts(counts, n):
    """Complete consistent counts using the logarithmic overlap bound, for n <= 12."""
    if not 1 <= n <= 12:
        raise ValueError("small-instance oracle requires 1 to 12 outputs")
    result = dict(counts)
    r = max((v for S, v in result.items() if len(S) == 2), default=0)
    limit = 2 + r.bit_length()
    for size in range(1, n+1):
        for indices in combinations(range(n), size):
            S = frozenset(indices)
            if S in result:
                continue
            if size <= limit:
                raise ValueError("missing required lower-order observations")
            low, high = 0, min(result[frozenset(p)] for p in combinations(indices, 2))
            # Invert superset sums within S with the unknown temporarily set to zero.
            freq = {T: v for T, v in result.items() if T < S}
            freq[S] = 0
            for i in S:
                for T in freq:
                    if i not in T:
                        freq[T] -= freq[T | {i}]
            for T, value in freq.items():
                if (size-len(T)) % 2:
                    high = min(high, value)
                else:
                    low = max(low, -value)
            if low != high:
                raise ValueError("inconsistent agreement counts")
            result[S] = low
    return result


def cost_from_counts(counts, n):
    """Recover minimum cost from consistent anonymous counts, without sensor IDs."""
    multiplicities = restore_counts(counts, n)
    # Möbius inversion on nonempty subsets recovers exact reading classes.
    for i in range(n):
        for block in multiplicities:
            if i not in block:
                multiplicities[block] -= multiplicities[block | {i}]
    if any(v < 0 for v in multiplicities.values()):
        raise ValueError("negative class multiplicity")
    incident = [[block for block, count in multiplicities.items() if count and i in block]
                for i in range(n)]

    @lru_cache(None)
    def force(i, candidates):
        if len(candidates) == 1:
            return 0
        choices = [candidates & block for block in incident[i] if not candidates <= block]
        if not choices:
            raise ValueError("sensors do not identify the outputs")
        return 1 + min(force(i, reduced) for reduced in choices)

    @lru_cache(None)
    def eliminate(left):
        if len(left) <= 1:
            return 0
        return min(force(i, left) + eliminate(left - {i}) for i in left)

    cost = eliminate(frozenset(range(n)))
    eliminate.cache_clear()
    force.cache_clear()
    return cost


if __name__ == "__main__":
    cyclic, klein = pair_of_tables()
    assert signatures(cyclic) == signatures(klein)
    print("joint frequency profiles", signatures(cyclic))
    print("two-symbol rectangles", rectangles(cyclic), rectangles(klein))
    for name, rows in (("two sensors", [x[:2] for x in cyclic]),
                       ("add mod 4", cyclic), ("xor", klein)):
        cost, order = optimal(rows)
        assert verify(rows, order)
        print(name, cost, order)

    left, right = twins()
    assert signatures(left) == signatures(right) and pooled(left) == pooled(right)
    for rows in (left, right):
        cost, order = optimal(rows)
        assert verify(rows, order)
        restored = anonymous_cost(pooled(rows), triple_agreements(rows))
        assert cost == restored
        print("twin", cost, "restored", restored, order)
