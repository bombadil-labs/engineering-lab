"""Certify one proposed bijection with two partial observers (standard library).

Relabel the inputs by their proposed outputs. Each output is a distinct pair.
A probe (e, k) checks coordinate k of the true output at input e for equality
to that of the proposed pair e. A certificate rules out every nonidentity
permutation when all the performed checks agree.
"""

from __future__ import annotations

from collections import defaultdict
from itertools import combinations, permutations, product

Cell = tuple[int, int]
Probe = tuple[Cell, int]


def incidence(cells):
    stars = defaultdict(set)
    for cell in cells:
        for k in range(2):
            stars[k, cell[k]].add(cell)
    return dict(stars)


def all_probes(cells):
    return set(product(cells, (0, 1)))


def minimum_plan(cells):
    """Build a minimum certificate using a tree in each support component."""
    cells = set(cells)
    stars = incidence(cells)
    plan = all_probes(cells)
    seen = set()
    used_free_cell = False
    for root in sorted(stars):
        if root in seen:
            continue
        seen.add(root)
        stack = [root]
        while stack:
            v = stack.pop()
            k, _ = v
            for e in sorted(stars[v]):
                u = (1-k, e[1-k])
                if u in seen:
                    continue
                seen.add(u)
                stack.append(u)
                # Omit the check opposite each child's known coordinate.
                plan.remove((e, k))
                if not used_free_cell:
                    plan.remove((e, 1-k))
                    used_free_cell = True
    return plan


def alternative(cells, plan):
    """Return a concrete undetectable reassignment (changed cells only), or None."""
    cells, plan = set(cells), set(plan)
    if not plan <= all_probes(cells):
        raise ValueError("probe outside support")
    links = {}
    free = []
    for v, incident in incidence(cells).items():
        k = v[0]
        mobile = [e for e in incident if (e, 1-k) not in plan]
        if len(mobile) > 1:
            x, y = mobile[:2]
            return {x: y, y: x}
        if mobile:
            e = mobile[0]
            links[v] = (1-k, e[1-k]), e
    done = set()
    for start in links:
        path = {}
        v = start
        while v in links and v not in done and v not in path:
            path[v] = len(path)
            v = links[v][0]
        if v in path:
            cycle = [links[u][1] for u in path][path[v]:]
            if len(cycle) == 2:
                free.append(cycle[0])
                if len(free) > 1:
                    x, y = free
                    return {x: y, y: x}
            else:
                # Each cell can move to the preceding edge at the shared vertex.
                return {e: cycle[i-1] for i, e in enumerate(cycle)}
        done.update(path)
    return None


def exact_minima(cells):
    """Independent oracle for tiny supports via exhaustive hidden permutations."""
    cells = sorted(set(cells))
    probes = sorted(all_probes(cells))
    # Mask marks probes that detect this permutation. A valid plan hits all masks.
    masks = set()
    for perm in permutations(cells):
        mask = sum(1 << (2*i+k) for i, (e, t) in enumerate(zip(cells, perm))
                   for k in (0, 1) if e[k] != t[k])
        if mask:
            masks.add(mask)
    for size in range(len(probes)+1):
        count = 0
        for indices in combinations(range(len(probes)), size):
            bits = sum(1 << i for i in indices)
            count += all(mask & bits for mask in masks)
        if count:
            return size, count


def square_survey(m):
    """Enumerate all locally maximal omissions, one per row and column."""
    cells = set(product(range(m), repeat=2))
    probes = all_probes(cells)
    good = 0
    for choices in product(range(m), repeat=2*m):
        omit = {((r, c), 1) for r, c in enumerate(choices[:m])}
        omit.update(((r, c), 0) for c, r in enumerate(choices[m:]))
        good += alternative(cells, probes - omit) is None
    return good, m**(2*m)


if __name__ == "__main__":
    for r, c in ((2, 2), (2, 3), (3, 3)):
        print(r, c, "permutation oracle (minimum, count)", exact_minima(product(range(r), range(c))))
    for side in (2, 3, 4):
        support = set(product(range(side), repeat=2))
        print(side, "checks", len(minimum_plan(support)), "successful local plans / total",
              square_survey(side))
