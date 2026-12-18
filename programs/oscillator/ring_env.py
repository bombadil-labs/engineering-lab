"""Pure-stdlib 12-position ring environment, reflection folds, splits, and exact Bayes ceilings.

Zero optional dependencies: designed so root unit tests can validate environment
invariants, alias disambiguation, exact grouped-count ceilings, and no-leakage
combination splits without NumPy, SciPy, or external solver modules.
"""

from __future__ import annotations

from collections import Counter, defaultdict
from dataclasses import dataclass
import random
from typing import Callable, Dict, Hashable, Iterable, List, Sequence, Set, Tuple

RING_SIZE = 12
ACTIONS: Tuple[int, int] = (-1, 1)


def step_ring(state: int, action: int, n: int = RING_SIZE) -> int:
    if action not in ACTIONS:
        raise ValueError(f"Unsupported action {action!r}; expected one of {ACTIONS}")
    return (state + action) % n


def ring_geodesic_distance(s1: int, s2: int, n: int = RING_SIZE) -> int:
    diff = abs((s1 - s2) % n)
    return min(diff, n - diff)


def fold_0_6(state: int, n: int = RING_SIZE) -> int:
    """Reflection fold fixing 0 and n/2 (7 observation symbols for n=12)."""
    s = state % n
    return min(s, (n - s) % n)


def fold_3_9(state: int, n: int = RING_SIZE) -> int:
    """Orthogonal reflection fold fixing 3 and 9 (rotated 90 deg on the 12-ring)."""
    r = (state - (n // 4)) % n
    return min(r, (n - r) % n)


def fold_midpoint(state: int, n: int = RING_SIZE) -> int:
    """Reflection fold between 0 and n-1 with zero fixed points (6 symbols for n=12)."""
    s = state % n
    return min(s, (n - 1 - s) % n)


FOLD_FUNCTIONS: Dict[str, Callable[[int, int], int]] = {
    "fold_0_6": fold_0_6,
    "fold_3_9": fold_3_9,
    "fold_midpoint": fold_midpoint,
}


@dataclass(frozen=True)
class Transition:
    """One deterministic transition between observed context indices."""

    src_idx: int
    action: int
    dst_idx: int
    src_state: int
    dst_state: int
    src_obs: int
    dst_obs: int
    prev_action: int  # 0 for memoryless full-state transitions, else in {-1, +1}


@dataclass(frozen=True)
class RingContextDataset:
    """Finite transition dataset over observed contexts (no physical order leakage)."""

    name: str
    ring_size: int
    n_obs_symbols: int
    contexts: Tuple[Tuple[int, ...], ...]  # observed context tuples, sorted lexicographically
    ctx_true_state: Tuple[int, ...]        # ground-truth hidden ring position (evaluation only)
    transitions: Tuple[Transition, ...]

    @property
    def n_contexts(self) -> int:
        return len(self.contexts)


def build_full_state_dataset(n: int = RING_SIZE) -> RingContextDataset:
    """Clean control: direct observation o(s) = s on the 12-ring (12 contexts, 24 edges)."""
    contexts = tuple((s,) for s in range(n))
    ctx_true_state = tuple(range(n))
    transitions: List[Transition] = []
    for s in range(n):
        for a in ACTIONS:
            sn = step_ring(s, a, n)
            transitions.append(
                Transition(
                    src_idx=s,
                    action=a,
                    dst_idx=sn,
                    src_state=s,
                    dst_state=sn,
                    src_obs=s,
                    dst_obs=sn,
                    prev_action=0,
                )
            )
    return RingContextDataset(
        name="full_state_ring12",
        ring_size=n,
        n_obs_symbols=n,
        contexts=contexts,
        ctx_true_state=ctx_true_state,
        transitions=tuple(transitions),
    )


def build_folded_history_dataset(
    fold_name: str = "fold_0_6",
    n: int = RING_SIZE,
) -> RingContextDataset:
    """Lossy folded ring with 1-step action-tagged history h_t = (y_{t-1}, a_{t-1}, y_t).

    Context indices are assigned strictly by lexicographic order of the observed
    tuple (y_{t-1}, a_{t-1}, y_t) so physical ring order never leaks into node IDs.
    """
    if fold_name not in FOLD_FUNCTIONS:
        raise ValueError(f"Unknown fold {fold_name!r}; expected one of {sorted(FOLD_FUNCTIONS)}")
    fold_fn = FOLD_FUNCTIONS[fold_name]

    obs_to_states: Dict[Tuple[int, int, int], Set[int]] = defaultdict(set)
    for s_cur in range(n):
        for a_prev in ACTIONS:
            s_prev = (s_cur - a_prev) % n
            h = (fold_fn(s_prev, n), a_prev, fold_fn(s_cur, n))
            obs_to_states[h].add(s_cur)

    for h, states in obs_to_states.items():
        if len(states) != 1:
            raise ValueError(
                f"Expected unambiguous 1-step action-tagged history for {fold_name}, "
                f"but context {h} maps to {sorted(states)}"
            )

    contexts = tuple(sorted(obs_to_states.keys()))
    ctx_to_idx = {h: idx for idx, h in enumerate(contexts)}
    ctx_true_state = tuple(next(iter(obs_to_states[h])) for h in contexts)
    n_obs = max(fold_fn(s, n) for s in range(n)) + 1

    transitions: List[Transition] = []
    for src_idx, h in enumerate(contexts):
        s_cur = ctx_true_state[src_idx]
        y_cur = h[2]
        a_prev = h[1]
        for a_cur in ACTIONS:
            s_next = step_ring(s_cur, a_cur, n)
            y_next = fold_fn(s_next, n)
            h_next = (y_cur, a_cur, y_next)
            dst_idx = ctx_to_idx[h_next]
            transitions.append(
                Transition(
                    src_idx=src_idx,
                    action=a_cur,
                    dst_idx=dst_idx,
                    src_state=s_cur,
                    dst_state=s_next,
                    src_obs=y_cur,
                    dst_obs=y_next,
                    prev_action=a_prev,
                )
            )

    return RingContextDataset(
        name=f"folded_history_{fold_name}",
        ring_size=n,
        n_obs_symbols=n_obs,
        contexts=contexts,
        ctx_true_state=ctx_true_state,
        transitions=tuple(transitions),
    )


def exact_bayes_accuracy(
    keys: Sequence[Hashable],
    targets: Sequence[Hashable],
) -> Tuple[int, int, float]:
    """Exact best achievable deterministic accuracy via grouped counts.

    Computes (sum_k max_u count(key=k, target=u), N, accuracy).
    """
    if len(keys) != len(targets):
        raise ValueError(f"Mismatched lengths: {len(keys)} keys vs {len(targets)} targets")
    if not keys:
        raise ValueError("Cannot compute exact Bayes accuracy on empty sequences")
    groups: Dict[Hashable, Counter] = defaultdict(Counter)
    for k, t in zip(keys, targets):
        groups[k][t] += 1
    best_correct = sum(max(counts.values()) for counts in groups.values())
    total = len(keys)
    return best_correct, total, best_correct / total


def compute_alias_bayes_ceilings(
    fold_name: str = "fold_0_6",
    n: int = RING_SIZE,
) -> Dict[str, Dict[str, float | int]]:
    """Exact grouped-count Bayes ceilings across observation/history information levels.

    Evaluated uniformly over all 48 two-step trajectories (s_{t-1}, a_{t-1}, s_t, a_t, s_{t+1}).
    """
    if fold_name not in FOLD_FUNCTIONS:
        raise ValueError(f"Unknown fold {fold_name!r}")
    fold_fn = FOLD_FUNCTIONS[fold_name]

    rows = []
    for s_cur in range(n):
        for a_prev in ACTIONS:
            s_prev = (s_cur - a_prev) % n
            for a_cur in ACTIONS:
                s_next = step_ring(s_cur, a_cur, n)
                rows.append((
                    fold_fn(s_prev, n),
                    a_prev,
                    fold_fn(s_cur, n),
                    a_cur,
                    fold_fn(s_next, n),
                    s_cur,
                    s_next,
                ))

    feature_extractors = {
        "memoryless_obs": lambda r: (r[2], r[3]),
        "obs_only_history": lambda r: (r[0], r[2], r[3]),
        "action_tagged_history": lambda r: (r[0], r[1], r[2], r[3]),
        "full_state": lambda r: (r[5], r[3]),
    }

    out: Dict[str, Dict[str, float | int]] = {}
    for label, fn in feature_extractors.items():
        keys = [fn(r) for r in rows]
        obs_c, obs_n, obs_acc = exact_bayes_accuracy(keys, [r[4] for r in rows])
        st_c, st_n, st_acc = exact_bayes_accuracy(keys, [r[6] for r in rows])
        out[label] = {
            "n_unique_keys": len(set(keys)),
            "obs_correct": obs_c,
            "obs_total": obs_n,
            "obs_bayes_acc": obs_acc,
            "state_correct": st_c,
            "state_total": st_n,
            "state_bayes_acc": st_acc,
        }
    return out


def assert_no_edge_leakage(
    train_transitions: Sequence[Transition],
    test_transitions: Sequence[Transition],
) -> None:
    """Verify strict disjointness between training and held-out (src_idx, action) edges."""
    train_edges = {(t.src_idx, t.action) for t in train_transitions}
    test_edges = {(t.src_idx, t.action) for t in test_transitions}
    overlap = train_edges & test_edges
    if overlap:
        raise ValueError(f"Edge leakage detected: {len(overlap)} shared (src_idx, action) pairs")


def assert_no_unseen_categories(
    dataset: RingContextDataset,
    train_transitions: Sequence[Transition],
    test_transitions: Sequence[Transition],
) -> None:
    """Verify held-out edges test unseen combinations, not unseen contexts/actions/obs."""
    train_srcs = {t.src_idx for t in train_transitions}
    train_dsts = {t.dst_idx for t in train_transitions}
    train_actions = {t.action for t in train_transitions}
    train_obs = {t.src_obs for t in train_transitions} | {t.dst_obs for t in train_transitions}

    for t in test_transitions:
        if t.src_idx not in train_srcs:
            raise ValueError(f"Held-out src_idx {t.src_idx} never appears as a train source")
        if t.dst_idx not in train_dsts:
            raise ValueError(f"Held-out dst_idx {t.dst_idx} never appears as a train target")
        if t.action not in train_actions:
            raise ValueError(f"Held-out action {t.action} never appears in train")
        if t.dst_obs not in train_obs:
            raise ValueError(f"Held-out observation {t.dst_obs} never appears in train")
    if len(train_srcs) != dataset.n_contexts:
        raise ValueError(
            f"Expected all {dataset.n_contexts} contexts in train sources, got {len(train_srcs)}"
        )


def make_full_state_split(
    dataset: RingContextDataset,
    held_out_edges: Iterable[Tuple[int, int]] | None = None,
) -> Tuple[Tuple[Transition, ...], Tuple[Transition, ...]]:
    """Hold out 6 balanced (state, action) edges on the 12-ring (18 train, 6 test)."""
    if held_out_edges is None:
        held = {(0, 1), (4, 1), (8, 1), (3, -1), (7, -1), (11, -1)}
    else:
        held = set(held_out_edges)
    train = tuple(t for t in dataset.transitions if (t.src_idx, t.action) not in held)
    test = tuple(t for t in dataset.transitions if (t.src_idx, t.action) in held)
    assert_no_edge_leakage(train, test)
    assert_no_unseen_categories(dataset, train, test)
    return train, test


def make_combination_split(
    dataset: RingContextDataset,
    seed: int = 0,
    structured: bool = False,
) -> Tuple[Tuple[Transition, ...], Tuple[Transition, ...]]:
    """Hold out 12/48 (context, action) combinations (1 per hidden ring state).

    For each ring state s in 0..11, exactly one of its two incoming-history
    contexts loses one action while its sibling context keeps BOTH actions in
    training. Thus no context, action, observation, or physical state is unseen;
    only specific (context, action) combinations are held out.
    """
    state_to_ctxs: Dict[int, List[int]] = defaultdict(list)
    for idx, s in enumerate(dataset.ctx_true_state):
        state_to_ctxs[s].append(idx)

    held: Set[Tuple[int, int]] = set()
    if structured:
        # Deterministic alternating holdout by physical (state, prev_action, action)
        for s in range(dataset.ring_size):
            target_prev = -1 if s % 2 == 0 else 1
            target_act = 1 if s % 2 == 0 else -1
            c_idx = next(
                idx for idx in state_to_ctxs[s] if dataset.contexts[idx][1] == target_prev
            )
            held.add((c_idx, target_act))
    else:
        rng = random.Random(int(seed))
        for s in range(dataset.ring_size):
            # Sort by prev_action so split depends on physical state, not obs tuple order
            ctxs_sorted = sorted(state_to_ctxs[s], key=lambda idx: dataset.contexts[idx][1])
            c_idx = rng.choice(ctxs_sorted)
            a_pick = rng.choice(ACTIONS)
            held.add((c_idx, a_pick))

    train = tuple(t for t in dataset.transitions if (t.src_idx, t.action) not in held)
    test = tuple(t for t in dataset.transitions if (t.src_idx, t.action) in held)
    assert_no_edge_leakage(train, test)
    assert_no_unseen_categories(dataset, train, test)
    return train, test


def make_physical_edge_split(
    dataset: RingContextDataset,
    held_physical_triples: Set[Tuple[int, int, int]],
) -> Tuple[Tuple[Transition, ...], Tuple[Transition, ...]]:
    """Split transitions by physical (src_state, prev_action, action) triples.

    Used in the two-observer comparison to assign either matched or strictly
    disjoint held-out transition sets to observers with different observation folds.
    """
    train = tuple(
        t for t in dataset.transitions
        if (t.src_state, t.prev_action, t.action) not in held_physical_triples
    )
    test = tuple(
        t for t in dataset.transitions
        if (t.src_state, t.prev_action, t.action) in held_physical_triples
    )
    assert_no_edge_leakage(train, test)
    assert_no_unseen_categories(dataset, train, test)
    return train, test


def copy_successor(edges: Dict[Tuple[int, int], int], src: int, action: int) -> int | None:
    """Copy a unanimous donor's answer using only observed transition IDs."""
    other = edges.get((src, -action))
    if other is None:
        return None
    votes = {dst for (i, a), dst in edges.items()
             if i != src and a == action and edges.get((i, -action)) == other}
    return next(iter(votes)) if len(votes) == 1 else None


def make_blocked_split(dataset: RingContextDataset, seed: int):
    """Hide both histories for one direction of each of six disjoint ring edges."""
    rng = random.Random(seed)
    offset = rng.randrange(2)
    directions = [-1, 1] * 3
    rng.shuffle(directions)
    hidden = {((2 * i + offset + int(a == -1)) % RING_SIZE, a)
              for i, a in enumerate(directions)}
    train, test = [], []
    for t in dataset.transitions:
        (test if (t.src_state, t.action) in hidden else train).append(t)
    assert_no_edge_leakage(train, test)
    return tuple(train), tuple(test)


def inverse_successor(edges: Dict[Tuple[int, int], int], contexts: Sequence[Tuple[int, ...]],
                      src: int, action: int) -> int | None:
    """Assume opposite moves cancel. Find the unique tagged context that returns here."""
    other = edges.get((src, -action))
    if other is None:
        return None
    candidates = {i for (i, a), dst in edges.items()
                  if a == -action and contexts[i][1] == action
                  and edges.get((dst, -action)) == other}
    return next(iter(candidates)) if len(candidates) == 1 else None
