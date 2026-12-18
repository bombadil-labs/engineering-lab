"""Three irreversible erasers. Pure Python oracle and optional CPU comparison."""

from __future__ import annotations

import argparse
from collections import Counter, defaultdict
from itertools import permutations, product
from math import factorial
import random


def world(q: int, seed: int):
    """Return opaque training IDs, then a separate scoring key for the clean world."""
    if q < 3:
        raise ValueError("need at least two nonzero symbols")
    cells = list(product(range(q), repeat=3))
    random.Random(seed).shuffle(cells)
    ids = {cell: i for i, cell in enumerate(cells)}
    train, key = {}, {}
    for cell, src in ids.items():
        for a in range(3):
            dst = ids[cell[:a] + (0,) + cell[a+1:]]
            table = key if a == 0 and all(cell) else train
            table[src, a] = dst
    return train, key


def commute(train, src, axes=(1, 2)):
    """Possible A targets if the requested squares commute. No coordinates."""
    fixed = {s for (s, a), t in train.items() if a == 0 and s == t}
    return {t for t in fixed if all(train[t, b] == train[train[src, b], 0] for b in axes)}


def plane_counts(m: int):
    """Counts for one hidden plane of side m under the slice-bijection prior."""
    return factorial(m*m), factorial(m)**m, 1


def enumerate_plane(m=2):
    """Independent tiny enumeration. Count permutations by laws and correct cells."""
    cells = list(product(range(m), repeat=2))
    hist = Counter()
    for perm in permutations(cells):
        keep = tuple(all(x[i] == y[i] for x, y in zip(cells, perm)) for i in range(2))
        hist[keep, sum(x == y for x, y in zip(cells, perm))] += 1
    return hist


def quotient_sizes(train):
    """Join vs intersection of B and C same-successor relations."""
    nodes = [s for s, a in train if a == 1]
    labels = {s: s for s in nodes}
    for a in (1, 2):
        for s in nodes:
            i, j = labels[s], labels[train[s, a]]
            if i != j:
                for t in nodes:
                    if labels[t] == j:
                        labels[t] = i
    return len(set(labels.values())), len({(train[s, 1], train[s, 2]) for s in nodes})


def hidden_planes(train):
    """Index missing A sources by their slice and proposed output projections."""
    planes = defaultdict(dict)
    for s, a in train:
        if a != 1 or (s, 0) in train:
            continue
        t, = commute(train, s)
        base = train[train[s, 1], 2]
        pair = (train[t, 1], train[t, 2])
        planes[base][pair] = (s, t)
    return planes


def twist(train):
    """Cycle one residual coordinate within each slice, preserving one square law."""
    key = {}
    for plane in hidden_planes(train).values():
        first = sorted({a for a, b in plane})
        shift = dict(zip(first, first[1:] + first[:1]))
        for (a, b), (s, _) in plane.items():
            key[s, 0] = plane[shift[a], b][1]
    return key


def certify(train, actual):
    """Route equality probes to observers B and C. Return checks and mismatches."""
    from .audit import minimum_plan

    checks = errors = 0
    for plane in hidden_planes(train).values():
        for pair, k in minimum_plan(set(plane)):
            s, _ = plane[pair]
            checks += 1
            errors += int(train[actual[s, 0], k+1] != pair[k])
    return checks, errors


def geometry(train, q, seed, bundle, weight, dim):
    """Fit on opaque transitions only. Score against the key in a separate pass."""
    import numpy as np
    from .benchmark import spectral_embedding, row_l2_normalize

    n = q**3
    eye = np.eye(n)
    K = np.zeros((n, n))
    for action in range(3):
        T = np.zeros_like(K)
        for (s, a), dst in train.items():
            if a == action:
                T[s, dst] = 1
        K += T + T.T + weight * (T @ T.T)
    np.fill_diagonal(K, 0)
    osc, bath = bundle.solve_coherence_capital_lohe(
        K, dim=dim, p=0.5, steps=600, seed=seed, tol=1e-7, center_K=True)
    codes = {"osc": osc, "spec": spectral_embedding(K, dim),
             "random": row_l2_normalize(np.random.default_rng(seed).normal(size=(n, dim))),
             "id": eye}
    src, dst = zip(*[(s, t) for (s, a), t in train.items() if a == 0])
    missing = [s for s in range(n) if (s, 0) not in train]
    out = {}
    for name, Z in codes.items():
        X = np.column_stack((Z, np.ones(n)))
        penalty = np.eye(X.shape[1]) * 0.01
        penalty[-1, -1] = 0
        fit = X[list(src)]
        W = np.linalg.solve(fit.T @ fit + penalty, fit.T @ Z[list(dst)])
        scores = X[missing] @ W @ row_l2_normalize(Z).T
        out[name] = {s: int(np.argmax(row)) for s, row in zip(missing, scores)}
    return out, bath.converged


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--geometry", action="store_true")
    args = parser.parse_args()
    if args.geometry:
        from .green_loom_loader import load_green_loom
        bundle = load_green_loom()
    print("q training hidden join/meet plane_counts clean_audit twisted_audit")
    for q in (3, 4, 5):
        train, key = world(q, 0)
        assert all(commute(train, s) == {t} for (s, _), t in key.items())
        other = twist(train)
        assert all(key[k] != other[k] for k in key)
        print(q, len(train), len(key), quotient_sizes(train), plane_counts(q-1),
              certify(train, key), certify(train, other))
        if not args.geometry:
            continue
        print("q weight dim converged clean_hits twisted_hits total")
        for w in (0, 1, 6):
            for dim in (3*(q-1), 2*3*(q-1)):
                hits, wrong_world = Counter(), Counter()
                converged = 0
                for seed in range(5):
                    train, key = world(q, seed)
                    pred, ok = geometry(train, q, 42+seed, bundle, w, dim)
                    other = twist(train)
                    converged += int(ok)
                    for name, table in pred.items():
                        hits[name] += sum(table[s] == t for (s, _), t in key.items())
                        wrong_world[name] += sum(table[s] == t for (s, _), t in other.items())
                print(q, w, dim, converged, dict(hits), dict(wrong_world), 5*len(key), flush=True)


if __name__ == "__main__":
    main()
