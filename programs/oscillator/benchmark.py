"""CPU non-neural JEPA-inspired oscillator prediction benchmark on a 12-position ring.

Compares Green Loom's solve_coherence_capital_lohe (p=0.5) against plain spectral
eigendecomposition, matched-dimension random embeddings, direct observation
baselines, and an explicit constant-collapse control using simple action-conditioned
linear latent predictors.

Usage:
    python programs/oscillator/benchmark.py --green-loom-dir /path/to/zero_nn
"""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import platform
import random
import importlib.metadata
import importlib.util
import sys
import time
from typing import Any, Callable, Dict, List, Optional, Sequence, Tuple

import numpy as np

# Allow running both as `python -m programs.oscillator.benchmark` and as a script
if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from programs.oscillator.green_loom_loader import (
    GreenLoomBundle,
    PINNED_FILES,
    UPSTREAM_COMMIT,
    UPSTREAM_REPO,
    load_green_loom,
)
from programs.oscillator.ring_env import (
    ACTIONS,
    RING_SIZE,
    RingContextDataset,
    Transition,
    assert_no_edge_leakage,
    build_folded_history_dataset,
    build_full_state_dataset,
    compute_alias_bayes_ceilings,
    fold_0_6,
    fold_3_9,
    copy_successor,
    inverse_successor,
    make_blocked_split,
    make_combination_split,
    make_full_state_split,
    make_physical_edge_split,
    ring_geodesic_distance,
)


def row_l2_normalize(Z: np.ndarray, eps: float = 1e-12) -> np.ndarray:
    arr = np.asarray(Z, dtype=np.float64)
    norms = np.linalg.norm(arr, axis=-1, keepdims=True)
    return arr / np.maximum(norms, eps)


def build_train_coupling(
    n_contexts: int,
    train_transitions: Sequence[Transition],
    cosucc_weight: float = 6.0,
    binary_adj: bool = True,
) -> np.ndarray:
    """Build symmetric coupling matrix K strictly from training transitions.

    K = A_sym + cosucc_weight * sum_{a in {-1,+1}} offdiag(T_a T_a^T)
    where A_sym is undirected training transition adjacency (binary by default to
    avoid artificial 2:1 edge-weight dimerization when one direction is held out)
    and T_a(i, j) = 1 iff (i, a, j) is in train_transitions. No held-out edge is touched.
    """
    A = np.zeros((n_contexts, n_contexts), dtype=np.float64)
    T_by_action = {a: np.zeros((n_contexts, n_contexts), dtype=np.float64) for a in ACTIONS}
    for tr in train_transitions:
        if binary_adj:
            A[tr.src_idx, tr.dst_idx] = 1.0
            A[tr.dst_idx, tr.src_idx] = 1.0
        else:
            A[tr.src_idx, tr.dst_idx] += 1.0
            A[tr.dst_idx, tr.src_idx] += 1.0
        T_by_action[tr.action][tr.src_idx, tr.dst_idx] = 1.0
    if cosucc_weight == 0.0:
        return A
    cosucc = sum(T @ T.T for T in T_by_action.values())
    np.fill_diagonal(cosucc, 0.0)
    return A + float(cosucc_weight) * cosucc


def spectral_embedding(
    K: np.ndarray,
    dim: int,
    center_K: bool = True,
    weighted: bool = True,
) -> np.ndarray:
    """Plain eigendecomposition baseline on symmetric (optionally centered) K.

    weighted=True scales top-dim positive eigenvectors by sqrt(lambda_k^+),
    matching the Diffusion Nystrom t=1/2 spectrahedron relaxation of p=0.5.
    """
    Ks = 0.5 * (np.asarray(K, dtype=np.float64) + np.asarray(K, dtype=np.float64).T)
    if center_K:
        Ks = Ks - Ks.mean(axis=0, keepdims=True) - Ks.mean(axis=1, keepdims=True) + Ks.mean()
        Ks = 0.5 * (Ks + Ks.T)
    vals, vecs = np.linalg.eigh(Ks)
    idx = np.argsort(vals)[::-1][:dim]
    top_vecs = vecs[:, idx]
    if weighted:
        top_vals = np.maximum(vals[idx], 0.0)
        Z = top_vecs * np.sqrt(top_vals)[None, :]
    else:
        Z = top_vecs
    return row_l2_normalize(Z)


def matched_random_embedding(n_contexts: int, dim: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(int(seed))
    return row_l2_normalize(rng.standard_normal((n_contexts, dim)))


def collapsed_constant_embedding(n_contexts: int, dim: int) -> np.ndarray:
    Z = np.zeros((n_contexts, dim), dtype=np.float64)
    Z[:, 0] = 1.0
    return Z


def direct_memoryless_embedding(dataset: RingContextDataset) -> np.ndarray:
    Z = np.zeros((dataset.n_contexts, dataset.n_obs_symbols), dtype=np.float64)
    for idx, ctx in enumerate(dataset.contexts):
        Z[idx, ctx[-1]] = 1.0
    return Z


def direct_additive_history_embedding(dataset: RingContextDataset) -> np.ndarray:
    """Additive feature concat [one_hot(y_{t-1}), one_hot(a_{t-1}), one_hot(y_t)]."""
    n_y = dataset.n_obs_symbols
    Z = np.zeros((dataset.n_contexts, 2 * n_y + 2), dtype=np.float64)
    for idx, ctx in enumerate(dataset.contexts):
        if len(ctx) != 3:
            raise ValueError("Additive history embedding requires 3-tuple contexts (y_prev, a_prev, y_cur)")
        y_prev, a_prev, y_cur = ctx
        Z[idx, y_prev] = 1.0
        Z[idx, n_y + (0 if a_prev == -1 else 1)] = 1.0
        Z[idx, n_y + 2 + y_cur] = 1.0
    return row_l2_normalize(Z)


def direct_onehot_context_embedding(dataset: RingContextDataset) -> np.ndarray:
    return np.eye(dataset.n_contexts, dtype=np.float64)


def fit_action_linear_predictors(
    Z: np.ndarray,
    train_transitions: Sequence[Transition],
    ridge: float = 1e-2,
) -> Dict[int, Tuple[np.ndarray, np.ndarray]]:
    """Fit simple action-conditioned affine ridge predictors z_{t+1} = W_a z_t + b_a."""
    dim = Z.shape[1]
    predictors: Dict[int, Tuple[np.ndarray, np.ndarray]] = {}
    for action in ACTIONS:
        pairs = [(t.src_idx, t.dst_idx) for t in train_transitions if t.action == action]
        if not pairs:
            raise ValueError(f"No training transitions for action {action}")
        X = np.array([Z[i] for i, _ in pairs], dtype=np.float64)
        Y = np.array([Z[j] for _, j in pairs], dtype=np.float64)
        X_aug = np.hstack([X, np.ones((len(X), 1), dtype=np.float64)])
        reg = float(ridge) * np.eye(dim + 1, dtype=np.float64)
        reg[-1, -1] = 0.0
        W_aug = np.linalg.solve(X_aug.T @ X_aug + reg, X_aug.T @ Y)
        predictors[action] = (W_aug[:-1].T, W_aug[-1])
    return predictors


def fit_linear_readouts(
    Z: np.ndarray,
    dataset: RingContextDataset,
    train_transitions: Sequence[Transition],
    ridge: float = 1e-2,
) -> Tuple[np.ndarray, np.ndarray]:
    """Fit linear probes z -> y_obs and z -> true_state on unique training targets.

    Using unique observed target contexts avoids 2:1 class-frequency bias when
    specific edges are held out while staying strictly inside training targets.
    """
    dim = Z.shape[1]
    seen_targets = sorted({t.dst_idx for t in train_transitions})
    X = np.array([Z[idx] for idx in seen_targets], dtype=np.float64)
    Y_obs = np.zeros((len(seen_targets), dataset.n_obs_symbols), dtype=np.float64)
    Y_state = np.zeros((len(seen_targets), dataset.ring_size), dtype=np.float64)
    for row, idx in enumerate(seen_targets):
        Y_obs[row, dataset.contexts[idx][-1]] = 1.0
        Y_state[row, dataset.ctx_true_state[idx]] = 1.0
    X_aug = np.hstack([X, np.ones((len(X), 1), dtype=np.float64)])
    reg = float(ridge) * np.eye(dim + 1, dtype=np.float64)
    reg[-1, -1] = 0.0
    W_obs = np.linalg.solve(X_aug.T @ X_aug + reg, X_aug.T @ Y_obs)
    W_state = np.linalg.solve(X_aug.T @ X_aug + reg, X_aug.T @ Y_state)
    return W_obs, W_state


def rank_and_collapse_metrics(
    Z: np.ndarray,
    dataset: RingContextDataset,
) -> Dict[str, float]:
    """Measure effective rank, collapse, sibling merging, and reflection-alias separation."""
    Zn = row_l2_normalize(Z)
    n_rows = float(Zn.shape[0])
    C_unc = (Zn.T @ Zn) / n_rows
    tr_u = float(np.trace(C_unc))
    tr2_u = float(np.sum(C_unc * C_unc))
    pr_uncentered = (tr_u * tr_u) / max(tr2_u, 1e-12)

    Zc = Zn - Zn.mean(axis=0, keepdims=True)
    svals = np.linalg.svd(Zc, compute_uv=False)
    s2 = svals * svals
    s2_sum = float(np.sum(s2))
    if s2_sum <= 1e-15:
        pr_centered = 0.0
        eff_rank_entropy = 0.0
        numerical_rank = 0.0
    else:
        pr_centered = (s2_sum * s2_sum) / max(float(np.sum(s2 * s2)), 1e-30)
        p = svals / np.sum(svals)
        p_pos = p[p > 1e-15]
        eff_rank_entropy = float(math.exp(-float(np.sum(p_pos * np.log(p_pos)))))
        numerical_rank = float(np.sum(svals > 1e-3 * svals[0]))

    # Sibling merge cosine (two incoming histories of same true ring state)
    state_groups: Dict[int, List[int]] = {}
    for idx, s in enumerate(dataset.ctx_true_state):
        state_groups.setdefault(s, []).append(idx)
    sib_coss = [
        float(np.dot(Zn[idxs[0]], Zn[idxs[1]]))
        for idxs in state_groups.values()
        if len(idxs) == 2
    ]

    # Reflection-alias cosine (distinct true ring states sharing the same raw folded obs y)
    obs_groups: Dict[int, List[int]] = {}
    for idx, ctx in enumerate(dataset.contexts):
        obs_groups.setdefault(ctx[-1], []).append(idx)
    alias_coss: List[float] = []
    for idxs in obs_groups.values():
        for a_i in range(len(idxs)):
            for b_i in range(a_i + 1, len(idxs)):
                i, j = idxs[a_i], idxs[b_i]
                if dataset.ctx_true_state[i] != dataset.ctx_true_state[j]:
                    alias_coss.append(float(np.dot(Zn[i], Zn[j])))

    return {
        "pr_uncentered": float(pr_uncentered),
        "pr_centered": float(pr_centered),
        "eff_rank_entropy": float(eff_rank_entropy),
        "numerical_rank": float(numerical_rank),
        "sibling_cos": float(np.mean(sib_coss)) if sib_coss else float("nan"),
        "alias_pair_cos": float(np.mean(alias_coss)) if alias_coss else float("nan"),
    }


def evaluate_representation(
    Z: np.ndarray,
    dataset: RingContextDataset,
    train_transitions: Sequence[Transition],
    test_transitions: Sequence[Transition],
    ridge: float = 1e-2,
) -> Dict[str, float]:
    """Evaluate latent loss, nearest-prototype & linear-probe decoding, collapse, and interventions."""
    assert_no_edge_leakage(train_transitions, test_transitions)
    Z_arr = np.asarray(Z, dtype=np.float64)
    Zn = row_l2_normalize(Z_arr)
    predictors = fit_action_linear_predictors(Z_arr, train_transitions, ridge=ridge)
    W_obs, W_state = fit_linear_readouts(Z_arr, dataset, train_transitions, ridge=ridge)

    def _decode_nn(z_vec: np.ndarray) -> Tuple[int, int]:
        z_norm = float(np.linalg.norm(z_vec))
        z_unit = z_vec / max(z_norm, 1e-12)
        best_idx = int(np.argmax(Zn @ z_unit))
        return dataset.contexts[best_idx][-1], dataset.ctx_true_state[best_idx]

    def _score_split(trs: Sequence[Transition], prefix: str) -> Dict[str, float]:
        mses: List[float] = []
        coss: List[float] = []
        nn_obs = nn_st = lp_obs = lp_st = 0
        for tr in trs:
            W, b = predictors[tr.action]
            z_hat = W @ Z_arr[tr.src_idx] + b
            z_true = Z_arr[tr.dst_idx]
            mses.append(float(np.mean((z_hat - z_true) ** 2)))
            zh_n = z_hat / max(float(np.linalg.norm(z_hat)), 1e-12)
            coss.append(float(np.dot(zh_n, Zn[tr.dst_idx])))
            p_obs_nn, p_st_nn = _decode_nn(z_hat)
            nn_obs += int(p_obs_nn == tr.dst_obs)
            nn_st += int(p_st_nn == tr.dst_state)
            z_aug = np.append(z_hat, 1.0)
            lp_obs += int(int(np.argmax(z_aug @ W_obs)) == tr.dst_obs)
            lp_st += int(int(np.argmax(z_aug @ W_state)) == tr.dst_state)
        m = float(len(trs))
        return {
            f"{prefix}_latent_mse": float(np.mean(mses)),
            f"{prefix}_latent_cos": float(np.mean(coss)),
            f"{prefix}_nn_obs_acc": nn_obs / m,
            f"{prefix}_nn_state_acc": nn_st / m,
            f"{prefix}_lp_obs_acc": lp_obs / m,
            f"{prefix}_lp_state_acc": lp_st / m,
        }

    metrics: Dict[str, float] = {}
    metrics.update(_score_split(train_transitions, "train"))
    metrics.update(_score_split(test_transitions, "test"))
    metrics.update(rank_and_collapse_metrics(Z_arr, dataset))

    # 1-step counterfactual action intervention on held-out source contexts
    held_sources = sorted({t.src_idx for t in test_transitions})
    cf_seps: List[float] = []
    cf_both_obs = cf_both_st = 0
    ctx_next_obs = {(t.src_idx, t.action): t.dst_obs for t in dataset.transitions}
    ctx_next_st = {(t.src_idx, t.action): t.dst_state for t in dataset.transitions}
    for src_idx in held_sources:
        z_p = predictors[1][0] @ Z_arr[src_idx] + predictors[1][1]
        z_m = predictors[-1][0] @ Z_arr[src_idx] + predictors[-1][1]
        cf_seps.append(float(np.linalg.norm(z_p - z_m)))
        obs_p, st_p = _decode_nn(z_p)
        obs_m, st_m = _decode_nn(z_m)
        cf_both_obs += int(obs_p == ctx_next_obs[(src_idx, 1)] and obs_m == ctx_next_obs[(src_idx, -1)])
        cf_both_st += int(st_p == ctx_next_st[(src_idx, 1)] and st_m == ctx_next_st[(src_idx, -1)])
    metrics["cf_sep_l2"] = float(np.mean(cf_seps))
    metrics["cf_both_obs_acc"] = cf_both_obs / float(len(held_sources))
    metrics["cf_both_state_acc"] = cf_both_st / float(len(held_sources))

    # 2-step open-loop latent rollout intervention across all contexts and action pairs
    seen = {(t.src_idx, t.action) for t in train_transitions}
    next_id = {(t.src_idx, t.action): t.dst_idx for t in dataset.transitions}
    held_correct = held_total = 0
    r2_obs = r2_st = r2_total = 0
    rev_coss: List[float] = []
    state_to_obs = {t.src_state: t.src_obs for t in dataset.transitions}
    for src_idx in range(dataset.n_contexts):
        s0 = dataset.ctx_true_state[src_idx]
        for a1 in ACTIONS:
            z1 = predictors[a1][0] @ Z_arr[src_idx] + predictors[a1][1]
            for a2 in ACTIONS:
                z2 = predictors[a2][0] @ z1 + predictors[a2][1]
                p_obs2, p_st2 = _decode_nn(z2)
                true_s2 = (s0 + a1 + a2) % dataset.ring_size
                r2_obs += int(p_obs2 == state_to_obs[true_s2])
                r2_st += int(p_st2 == true_s2)
                r2_total += 1
                if (src_idx, a1) not in seen or (next_id[src_idx, a1], a2) not in seen:
                    held_total += 1
                    held_correct += int(p_st2 == true_s2)
                if a1 + a2 == 0:
                    z2n = z2 / max(float(np.linalg.norm(z2)), 1e-12)
                    rev_coss.append(float(np.dot(z2n, Zn[src_idx])))
    if held_total:
        metrics["rollout2_with_heldout_state_acc"] = held_correct / held_total
    metrics["rollout2_obs_acc"] = r2_obs / float(r2_total)
    metrics["rollout2_state_acc"] = r2_st / float(r2_total)
    metrics["reversibility_cos"] = float(np.mean(rev_coss))
    return metrics


def aggregate_common_state_geometry(
    Z: np.ndarray,
    dataset: RingContextDataset,
) -> np.ndarray:
    """Average context representations per common underlying ring start s in 0..11."""
    S = np.zeros((dataset.ring_size, Z.shape[1]), dtype=np.float64)
    for s in range(dataset.ring_size):
        idxs = [i for i, st in enumerate(dataset.ctx_true_state) if st == s]
        S[s] = Z[idxs].mean(axis=0)
    return row_l2_normalize(S)


def compare_geometries(X: np.ndarray, Y: np.ndarray, ring_size: int = RING_SIZE) -> Dict[str, float]:
    """Orthogonal-invariant geometry alignment metrics on common ring starts."""
    Xa = np.asarray(X, dtype=np.float64)
    Ya = np.asarray(Y, dtype=np.float64)
    Xc = Xa - Xa.mean(axis=0, keepdims=True)
    Yc = Ya - Ya.mean(axis=0, keepdims=True)
    Gx = Xc @ Xc.T
    Gy = Yc @ Yc.T
    iu = np.triu_indices(len(Xa), k=1)

    gx_u, gy_u = Gx[iu], Gy[iu]
    if np.std(gx_u) <= 1e-12 or np.std(gy_u) <= 1e-12:
        rsm_corr = 0.0
    else:
        rsm_corr = float(np.corrcoef(gx_u, gy_u)[0, 1])

    denom = float(np.linalg.norm(Gx, "fro") * np.linalg.norm(Gy, "fro"))
    linear_cka = float(np.sum(Gx * Gy) / denom) if denom > 1e-15 else 0.0

    # Pad smaller dimension with zeros if X and Y have different widths
    d_max = max(Xc.shape[1], Yc.shape[1])
    Xp = np.pad(Xc, ((0, 0), (0, d_max - Xc.shape[1])))
    Yp = np.pad(Yc, ((0, 0), (0, d_max - Yc.shape[1])))
    U, _, Vt = np.linalg.svd(Xp.T @ Yp)
    Q = U @ Vt
    y_norm = float(np.linalg.norm(Yp, "fro"))
    procrustes_rel = float(np.linalg.norm(Xp @ Q - Yp, "fro") / y_norm) if y_norm > 1e-15 else 0.0

    # Correlation between latent Euclidean distances and true geodesic ring distance
    D_ring = np.array(
        [[ring_geodesic_distance(i, j, ring_size) for j in range(ring_size)] for i in range(ring_size)],
        dtype=np.float64,
    )
    Dx = np.linalg.norm(Xa[:, None, :] - Xa[None, :, :], axis=-1)
    Dy = np.linalg.norm(Ya[:, None, :] - Ya[None, :, :], axis=-1)
    ring_corr_a = float(np.corrcoef(Dx[iu], D_ring[iu])[0, 1]) if np.std(Dx[iu]) > 1e-12 else 0.0
    ring_corr_b = float(np.corrcoef(Dy[iu], D_ring[iu])[0, 1]) if np.std(Dy[iu]) > 1e-12 else 0.0

    return {
        "rsm_corr": rsm_corr,
        "linear_cka": linear_cka,
        "procrustes_rel": procrustes_rel,
        "ring_dist_corr_a": ring_corr_a,
        "ring_dist_corr_b": ring_corr_b,
    }


def _mean_metrics(rows: Sequence[Dict[str, float]]) -> Dict[str, float]:
    keys = list(rows[0].keys())
    out: Dict[str, float] = {}
    for k in keys:
        vals = [r[k] for r in rows if not math.isnan(r[k])]
        out[k] = float(np.mean(vals)) if vals else float("nan")
    return out


def insertion_blocks(n, train, queries):
    """Build the anchor graph first. Each incoming query sees only its anchor links."""
    anchors = [i for i in range(n) if i not in queries]
    fixed = [t for t in train if t.src_idx in anchors and t.dst_idx in anchors]
    aa = build_train_coupling(n, fixed)[np.ix_(anchors, anchors)]
    rows = []
    for q in queries:
        incident = [t for t in train if (t.src_idx == q and t.dst_idx in anchors)
                    or (t.dst_idx == q and t.src_idx in anchors)]
        # No other query is present. Only anchor destinations can be shared by
        # q and an anchor because q has no self-loop in this graph.
        rows.append(build_train_coupling(n, fixed + incident)[q, anchors])
    return anchors, fixed, aa, np.array(rows)


def quotient_graph(n, train):
    """Merge sources sharing any action-matched successor and drop multiplicity."""
    adjacency = build_train_coupling(n, train, cosucc_weight=0)
    shared = build_train_coupling(n, train, cosucc_weight=1) - adjacency
    labels = np.arange(n)
    for i, j in zip(*np.nonzero(shared)):
        labels[labels == labels[j]] = labels[i]
    classes, ids = np.unique(labels, return_inverse=True)
    code = np.eye(len(classes))[ids]
    return code, (code.T @ adjacency @ code > 0).astype(float)


def run_benchmark(
    bundle: GreenLoomBundle,
    split_seeds: Sequence[int] = (10, 11, 12, 13, 14),
    steps: int = 600,
    tol: float = 1e-7,
    ridge: float = 1e-2,
) -> Dict[str, Any]:
    """Execute the full reproducible benchmark suite using verified Green Loom modules."""
    t0 = time.perf_counter()
    solve_lohe = bundle.solve_coherence_capital_lohe
    insert_online = bundle.insert_online_coherence_capital

    # 0. Exact grouped-count Bayes ceilings
    bayes_ceilings = {
        "fold_0_6": compute_alias_bayes_ceilings("fold_0_6"),
        "fold_midpoint": compute_alias_bayes_ceilings("fold_midpoint"),
    }

    # 1. Full-state 12-ring clean control (18 train / 6 held-out edges)
    ds_full = build_full_state_dataset()
    tr_full, te_full = make_full_state_split(ds_full)
    K_full = build_train_coupling(ds_full.n_contexts, tr_full, cosucc_weight=0.0, binary_adj=True)
    K_full_counts = build_train_coupling(ds_full.n_contexts, tr_full, cosucc_weight=0.0, binary_adj=False)
    full_dim = 4
    Z_full_osc, bath_full = solve_lohe(
        K_full, dim=full_dim, p=0.5, steps=steps, seed=42, tol=tol, center_K=True
    )
    Z_full_osc_cnt, _ = solve_lohe(
        K_full_counts, dim=full_dim, p=0.5, steps=steps, seed=42, tol=tol, center_K=True
    )
    full_control = {
        "dim": full_dim,
        "n_train": len(tr_full),
        "n_test": len(te_full),
        "oscillator_p0.5": evaluate_representation(Z_full_osc, ds_full, tr_full, te_full, ridge=ridge),
        "oscillator_count_adj_caveat": evaluate_representation(
            Z_full_osc_cnt, ds_full, tr_full, te_full, ridge=ridge
        ),
        "spectral_nys": evaluate_representation(
            spectral_embedding(K_full, full_dim, center_K=True, weighted=True),
            ds_full, tr_full, te_full, ridge=ridge,
        ),
        "spectral_unw": evaluate_representation(
            spectral_embedding(K_full, full_dim, center_K=True, weighted=False),
            ds_full, tr_full, te_full, ridge=ridge,
        ),
        "matched_random": _mean_metrics([
            evaluate_representation(
                matched_random_embedding(ds_full.n_contexts, full_dim, seed=100 + s),
                ds_full, tr_full, te_full, ridge=ridge,
            )
            for s in range(5)
        ]),
        "direct_onehot": evaluate_representation(
            direct_onehot_context_embedding(ds_full), ds_full, tr_full, te_full, ridge=ridge
        ),
        "collapsed_const": evaluate_representation(
            collapsed_constant_embedding(ds_full.n_contexts, full_dim),
            ds_full, tr_full, te_full, ridge=ridge,
        ),
        "osc_cert": {
            "monotone_legal": bool(bath_full.monotone_legal),
            "converged": bool(bath_full.converged),
            "stop_reason": str(bath_full.stop_reason),
            "capital_value": float(bath_full.capital_value),
            "pr": float(bath_full.pr),
            "n_accepted_steps": int(bath_full.n_accepted_steps),
        },
    }

    # 2. Primary discriminating benchmark: folded ring (fold_0_6) + action-tagged history
    ds_fold = build_folded_history_dataset("fold_0_6")
    splits = [make_combination_split(ds_fold, seed=sd, structured=False) for sd in split_seeds]

    controls = []
    for idx, seed in enumerate(split_seeds):
        for name, (tr, te) in (("combination", splits[idx]),
                               ("blocked", make_blocked_split(ds_fold, seed))):
            edges = {(t.src_idx, t.action): t.dst_idx for t in tr}
            guesses = [copy_successor(edges, t.src_idx, t.action) for t in te]
            row = dict(split=name, seed=seed, total=len(te),
                       inverse_exact=sum(inverse_successor(edges, ds_fold.contexts, t.src_idx, t.action)
                                         == t.dst_idx for t in te),
                       answered=sum(g is not None for g in guesses),
                       exact=sum(g == t.dst_idx for g, t in zip(guesses, te)))
            if name == "blocked":
                K = build_train_coupling(ds_fold.n_contexts, tr, cosucc_weight=6.0)
                osc, _ = solve_lohe(K, dim=6, p=0.5, steps=steps, seed=42 + idx,
                                    tol=tol, center_K=True)
                spec = spectral_embedding(K, 6, center_K=True, weighted=True)
                for method, Z in (("osc", osc), ("spec", spec)):
                    row[method] = evaluate_representation(
                        Z, ds_fold, tr, te, ridge=ridge)["test_nn_state_acc"]
            code, graph = quotient_graph(ds_fold.n_contexts, tr)
            qosc, _ = solve_lohe(graph, dim=6, p=0.5, steps=steps, seed=42 + idx,
                                 tol=tol, center_K=True)
            qspec = spectral_embedding(graph, 6, center_K=True, weighted=True)
            for method, Z in (("onehot", code), ("osc", code @ qosc), ("spec", code @ qspec)):
                row["quotient_" + method] = evaluate_representation(
                    Z, ds_fold, tr, te, ridge=ridge)["test_nn_state_acc"]
            controls.append(row)

    primary_by_dim: Dict[str, Any] = {}
    for dim in (6, 8):
        per_model: Dict[str, List[Dict[str, float]]] = {
            "oscillator_p0.5": [],
            "spectral_nys": [],
            "spectral_unw": [],
            "matched_random": [],
            "direct_memoryless": [],
            "direct_additive_hist": [],
            "direct_onehot_hist": [],
            "collapsed_const": [],
        }
        osc_certs: List[Dict[str, Any]] = []
        for idx, (tr, te) in enumerate(splits):
            K_tr = build_train_coupling(ds_fold.n_contexts, tr, cosucc_weight=6.0)
            Z_osc, bath = solve_lohe(
                K_tr, dim=dim, p=0.5, steps=steps, seed=42 + idx, tol=tol, center_K=True
            )
            osc_certs.append({
                "split_seed": int(split_seeds[idx]),
                "monotone_legal": bool(bath.monotone_legal),
                "converged": bool(bath.converged),
                "stop_reason": str(bath.stop_reason),
                "capital_value": float(bath.capital_value),
                "I_phi": float(bath.I_phi),
                "pr": float(bath.pr),
                "gamma_self": float(bath.gamma_self),
                "n_accepted_steps": int(bath.n_accepted_steps),
            })
            per_model["oscillator_p0.5"].append(evaluate_representation(Z_osc, ds_fold, tr, te, ridge=ridge))
            per_model["spectral_nys"].append(
                evaluate_representation(
                    spectral_embedding(K_tr, dim, center_K=True, weighted=True),
                    ds_fold, tr, te, ridge=ridge,
                )
            )
            per_model["spectral_unw"].append(
                evaluate_representation(
                    spectral_embedding(K_tr, dim, center_K=True, weighted=False),
                    ds_fold, tr, te, ridge=ridge,
                )
            )
            per_model["matched_random"].append(
                evaluate_representation(
                    matched_random_embedding(ds_fold.n_contexts, dim, seed=200 + idx),
                    ds_fold, tr, te, ridge=ridge,
                )
            )
            per_model["direct_memoryless"].append(
                evaluate_representation(direct_memoryless_embedding(ds_fold), ds_fold, tr, te, ridge=ridge)
            )
            per_model["direct_additive_hist"].append(
                evaluate_representation(direct_additive_history_embedding(ds_fold), ds_fold, tr, te, ridge=ridge)
            )
            per_model["direct_onehot_hist"].append(
                evaluate_representation(direct_onehot_context_embedding(ds_fold), ds_fold, tr, te, ridge=ridge)
            )
            per_model["collapsed_const"].append(
                evaluate_representation(collapsed_constant_embedding(ds_fold.n_contexts, dim), ds_fold, tr, te, ridge=ridge)
            )
        primary_by_dim[str(dim)] = {
            "models": {k: _mean_metrics(v) for k, v in per_model.items()},
            "state_acc_sd": {k: float(np.std([r["test_nn_state_acc"] for r in v]))
                             for k, v in per_model.items()},
            "all_monotone_legal": all(c["monotone_legal"] for c in osc_certs),
            "osc_certs": osc_certs,
        }

    # Zero-fixed-point check: fold_midpoint (6 obs symbols, 50% memoryless ceiling) at D=6
    ds_mid = build_folded_history_dataset("fold_midpoint")
    mid_splits = [make_combination_split(ds_mid, seed=sd, structured=False) for sd in split_seeds]
    mid_osc, mid_sp, mid_add, mid_oh = [], [], [], []
    for idx, (tr, te) in enumerate(mid_splits):
        K_tr = build_train_coupling(ds_mid.n_contexts, tr, cosucc_weight=6.0)
        Z_o, _ = solve_lohe(K_tr, dim=6, p=0.5, steps=steps, seed=42 + idx, tol=tol, center_K=True)
        Z_s = spectral_embedding(K_tr, 6, center_K=True, weighted=True)
        mid_osc.append(evaluate_representation(Z_o, ds_mid, tr, te, ridge=ridge))
        mid_sp.append(evaluate_representation(Z_s, ds_mid, tr, te, ridge=ridge))
        mid_add.append(evaluate_representation(direct_additive_history_embedding(ds_mid), ds_mid, tr, te, ridge=ridge))
        mid_oh.append(evaluate_representation(direct_onehot_context_embedding(ds_mid), ds_mid, tr, te, ridge=ridge))
    midpoint_check = {
        "dim": 6,
        "oscillator_p0.5": _mean_metrics(mid_osc),
        "spectral_nys": _mean_metrics(mid_sp),
        "direct_additive_hist": _mean_metrics(mid_add),
        "direct_onehot_hist": _mean_metrics(mid_oh),
    }

    # 3. Dimension sweep (D in 2, 4, 6, 8) and coupling weight ablation (w in 0, 1, 3, 6) + leakage control
    dim_sweep: Dict[str, Dict[str, Dict[str, float]]] = {}
    for dim in (2, 4, 6, 8):
        osc_l, spw_l, spu_l = [], [], []
        for idx, (tr, te) in enumerate(splits):
            K_tr = build_train_coupling(ds_fold.n_contexts, tr, cosucc_weight=6.0)
            Z_o, _ = solve_lohe(K_tr, dim=dim, p=0.5, steps=steps, seed=42 + idx, tol=tol, center_K=True)
            osc_l.append(evaluate_representation(Z_o, ds_fold, tr, te, ridge=ridge))
            spw_l.append(evaluate_representation(spectral_embedding(K_tr, dim, center_K=True, weighted=True), ds_fold, tr, te, ridge=ridge))
            spu_l.append(evaluate_representation(spectral_embedding(K_tr, dim, center_K=True, weighted=False), ds_fold, tr, te, ridge=ridge))
        dim_sweep[str(dim)] = {
            "oscillator_p0.5": _mean_metrics(osc_l),
            "spectral_nys": _mean_metrics(spw_l),
            "spectral_unw": _mean_metrics(spu_l),
        }

    cosucc_ablation: Dict[str, Dict[str, Dict[str, float]]] = {}
    for w in (0.0, 1.0, 3.0, 6.0):
        osc_l, sp_l = [], []
        for idx, (tr, te) in enumerate(splits):
            K_tr = build_train_coupling(ds_fold.n_contexts, tr, cosucc_weight=w)
            Z_o, _ = solve_lohe(K_tr, dim=6, p=0.5, steps=steps, seed=42 + idx, tol=tol, center_K=True)
            osc_l.append(evaluate_representation(Z_o, ds_fold, tr, te, ridge=ridge))
            sp_l.append(evaluate_representation(spectral_embedding(K_tr, 6, center_K=True, weighted=True), ds_fold, tr, te, ridge=ridge))
        cosucc_ablation[f"w={w:.1f}"] = {
            "oscillator_p0.5": _mean_metrics(osc_l),
            "spectral_nys": _mean_metrics(sp_l),
        }

    # Explicit leakage negative control at w=1.0, D=6: compare K_train vs deliberately leaked K_all
    leak_osc_clean, leak_osc_leaked = [], []
    K_leaked = build_train_coupling(ds_fold.n_contexts, ds_fold.transitions, cosucc_weight=1.0)
    for idx, (tr, te) in enumerate(splits):
        K_clean = build_train_coupling(ds_fold.n_contexts, tr, cosucc_weight=1.0)
        Z_c, _ = solve_lohe(K_clean, dim=6, p=0.5, steps=steps, seed=42 + idx, tol=tol, center_K=True)
        Z_l, _ = solve_lohe(K_leaked, dim=6, p=0.5, steps=steps, seed=42 + idx, tol=tol, center_K=True)
        leak_osc_clean.append(evaluate_representation(Z_c, ds_fold, tr, te, ridge=ridge))
        leak_osc_leaked.append(evaluate_representation(Z_l, ds_fold, tr, te, ridge=ridge))
    leakage_control = {
        "cosucc_weight": 1.0,
        "dim": 6,
        "clean_train_only_K": _mean_metrics(leak_osc_clean),
        "leaked_all_edges_K": _mean_metrics(leak_osc_leaked),
    }

    # 4. Each trial freezes the anchor fit before inserting four queries.
    insertion_trials = []
    for seed, (tr, te) in zip(split_seeds, splits):
        sources = {t.src_state: t.src_idx for t in te}
        for layout, states in (("spaced", (0, 3, 6, 9)), ("adjacent", (0, 1, 2, 3))):
            queries = [sources[state] for state in states]
            anchors, fixed, aa, qa = insertion_blocks(ds_fold.n_contexts, tr, queries)
            Z, bath = solve_lohe(aa, dim=6, p=0.5, steps=steps, seed=42, tol=tol, center_K=True)
            before = bath.Z_anchors.copy()
            dictionary = row_l2_normalize(Z)
            indexed = np.full((ds_fold.n_contexts, 6), np.nan)
            indexed[anchors] = Z
            predictors = fit_action_linear_predictors(indexed, fixed, ridge)
            batch = insert_online(qa, bath, query_steps=40, tol=tol)
            single = np.vstack([insert_online(row, bath, query_steps=40, tol=tol) for row in qa])
            correct = 0
            for t in te:
                if t.src_idx in queries:
                    W, b = predictors[t.action]
                    pred = W @ single[queries.index(t.src_idx)] + b
                    nearest = anchors[int(np.argmax(dictionary @ pred))]
                    correct += int(ds_fold.ctx_true_state[nearest] == t.dst_state)
            insertion_trials.append(dict(seed=seed, layout=layout, correct=correct,
                anchor_edges=len(fixed), unsupported=int(np.sum(~qa.any(axis=1))),
                drift=float(np.max(np.abs(bath.Z_anchors - before))),
                batch_delta=float(np.max(np.abs(batch - single)))))
    frozen_insertion = {"trials": insertion_trials,
                        "anchor_drift_max_abs": max(t["drift"] for t in insertion_trials)}

    # 5. Two observers on common starts: fold_0_6 vs orthogonal fold_3_9
    ds_obs_a = build_folded_history_dataset("fold_0_6")
    ds_obs_b = build_folded_history_dataset("fold_3_9")
    held_phys_a = {(s, -1 if s % 2 == 0 else 1, 1 if s % 2 == 0 else -1) for s in range(RING_SIZE)}
    held_phys_b = {(s, 1 if s % 2 == 0 else -1, -1 if s % 2 == 0 else 1) for s in range(RING_SIZE)}
    tr_a, _ = make_physical_edge_split(ds_obs_a, held_phys_a)
    tr_b_matched, _ = make_physical_edge_split(ds_obs_b, held_phys_a)
    tr_b_disjoint, _ = make_physical_edge_split(ds_obs_b, held_phys_b)

    K_obs_a = build_train_coupling(ds_obs_a.n_contexts, tr_a, cosucc_weight=6.0)
    K_obs_b_matched = build_train_coupling(ds_obs_b.n_contexts, tr_b_matched, cosucc_weight=6.0)
    K_obs_b_disjoint = build_train_coupling(ds_obs_b.n_contexts, tr_b_disjoint, cosucc_weight=6.0)

    Z_a_osc, _ = solve_lohe(K_obs_a, dim=6, p=0.5, steps=steps, seed=101, tol=tol, center_K=True)
    Z_bm_osc, _ = solve_lohe(K_obs_b_matched, dim=6, p=0.5, steps=steps, seed=202, tol=tol, center_K=True)
    Z_bd_osc, _ = solve_lohe(K_obs_b_disjoint, dim=6, p=0.5, steps=steps, seed=303, tol=tol, center_K=True)

    Z_a_sp = spectral_embedding(K_obs_a, dim=6, center_K=True, weighted=True)
    Z_bm_sp = spectral_embedding(K_obs_b_matched, dim=6, center_K=True, weighted=True)
    Z_bd_sp = spectral_embedding(K_obs_b_disjoint, dim=6, center_K=True, weighted=True)

    raw_a = np.zeros((RING_SIZE, 7), dtype=np.float64)
    raw_b = np.zeros((RING_SIZE, 7), dtype=np.float64)
    for s in range(RING_SIZE):
        raw_a[s, fold_0_6(s)] = 1.0
        raw_b[s, fold_3_9(s)] = 1.0

    two_observer = {
        "observer_a": "fold_0_6 (7 symbols, axis 0-6)",
        "observer_b": "fold_3_9 (7 symbols, orthogonal axis 3-9)",
        "raw_observations": compare_geometries(raw_a, raw_b),
        "matched_random_D6": compare_geometries(
            matched_random_embedding(RING_SIZE, 6, seed=101),
            matched_random_embedding(RING_SIZE, 6, seed=202),
        ),
        "oscillator_matched_split_diff_seeds": compare_geometries(
            aggregate_common_state_geometry(Z_a_osc, ds_obs_a),
            aggregate_common_state_geometry(Z_bm_osc, ds_obs_b),
        ),
        "oscillator_disjoint_splits_diff_seeds": compare_geometries(
            aggregate_common_state_geometry(Z_a_osc, ds_obs_a),
            aggregate_common_state_geometry(Z_bd_osc, ds_obs_b),
        ),
        "spectral_disjoint_splits": compare_geometries(
            aggregate_common_state_geometry(Z_a_sp, ds_obs_a),
            aggregate_common_state_geometry(Z_bd_sp, ds_obs_b),
        ),
    }

    # Keep the rotation control above and sample independent disjoint masks below.
    random_pairs = {"oscillator": [], "spectral": []}
    for seed, (train_a, test_a) in zip(split_seeds, splits):
        rng = random.Random(seed + 1000)
        held_b = set()
        for t in test_a:
            choices = [(prev, act) for prev in ACTIONS for act in ACTIONS
                       if (prev, act) != (t.prev_action, t.action)]
            held_b.add((t.src_state, *rng.choice(choices)))
        train_b, _ = make_physical_edge_split(ds_obs_b, held_b)
        reps = []
        for ds, tr, solver_seed in ((ds_obs_a, train_a, 101 + seed),
                                    (ds_obs_b, train_b, 303 + seed)):
            K = build_train_coupling(ds.n_contexts, tr)
            osc, _ = solve_lohe(K, dim=6, p=0.5, steps=steps, seed=solver_seed,
                                tol=tol, center_K=True)
            spec = spectral_embedding(K, 6, center_K=True, weighted=True)
            reps.append({"oscillator": aggregate_common_state_geometry(osc, ds),
                         "spectral": aggregate_common_state_geometry(spec, ds)})
        for method in random_pairs:
            random_pairs[method].append(compare_geometries(reps[0][method], reps[1][method]))
    for method, trials in random_pairs.items():
        two_observer[method + "_random_disjoint"] = _mean_metrics(trials)

    elapsed = time.perf_counter() - t0
    return {
        "meta": {
            "python": platform.python_version(),
            "numpy": np.__version__,
            "scipy": importlib.metadata.version("scipy") if importlib.util.find_spec("scipy") else None,
            "upstream_repo": UPSTREAM_REPO,
            "upstream_commit": UPSTREAM_COMMIT,
            "verified_hashes": bundle.verified_hashes,
            "split_seeds": list(split_seeds),
            "steps": int(steps),
            "tol": float(tol),
            "ridge": float(ridge),
            "elapsed_seconds": float(elapsed),
        },
        "bayes_ceilings": bayes_ceilings,
        "full_state_control": full_control,
        "copy_controls": controls,
        "primary_folded_ring": primary_by_dim,
        "midpoint_fold_check": midpoint_check,
        "dim_sweep": dim_sweep,
        "cosucc_ablation": cosucc_ablation,
        "leakage_control": leakage_control,
        "frozen_insertion": frozen_insertion,
        "two_observer_geometry": two_observer,
    }


def format_report(res: Dict[str, Any]) -> str:
    lines: List[str] = []
    meta = res["meta"]
    lines.append("=== Oscillator Prediction Prototype (12-Ring, Green Loom p=0.5) ===")
    lines.append(
        f"Python {meta['python']} | NumPy {meta['numpy']} | "
        f"Upstream {meta['upstream_repo']}@{meta['upstream_commit'][:12]} | "
        f"Runtime {meta['elapsed_seconds']:.2f}s"
    )
    for fname, digest in meta["verified_hashes"].items():
        lines.append(f"  verified sha256 {fname}: {digest}")

    lines.append("\n[0] Exact Grouped-Count Bayes Ceilings (48 two-step trajectories)")
    for fold_name, table in res["bayes_ceilings"].items():
        lines.append(f"  Fold: {fold_name}")
        for feat, row in table.items():
            lines.append(
                f"    {feat:22s} | keys={row['n_unique_keys']:2d} | "
                f"obs={row['obs_correct']:2d}/{row['obs_total']} ({row['obs_bayes_acc']:.3f}) | "
                f"state={row['state_correct']:2d}/{row['state_total']} ({row['state_bayes_acc']:.3f})"
            )

    lines.append("\n[1] Clean Control: Full-State 12-Ring (18 train / 6 held-out edges, D=4)")
    fc = res["full_state_control"]
    lines.append(
        f"  Green Loom cert: monotone_legal={fc['osc_cert']['monotone_legal']} "
        f"converged={fc['osc_cert']['converged']} ({fc['osc_cert']['stop_reason']}) "
        f"PR={fc['osc_cert']['pr']:.2f}"
    )
    for name in (
        "oscillator_p0.5",
        "oscillator_count_adj_caveat",
        "spectral_nys",
        "spectral_unw",
        "matched_random",
        "direct_onehot",
        "collapsed_const",
    ):
        m = fc[name]
        lines.append(
            f"  {name:27s} | tr_nn={m['train_nn_state_acc']:.3f} te_nn={m['test_nn_state_acc']:.3f} "
            f"te_lp={m['test_lp_state_acc']:.3f} | te_mse={m['test_latent_mse']:.4f} te_cos={m['test_latent_cos']:.3f} "
            f"| PRc={m['pr_centered']:4.2f} cf_sep={m['cf_sep_l2']:.2f} cf_ok={m['cf_both_state_acc']:.3f} r2={m['rollout2_state_acc']:.3f}"
        )

    lines.append("\n[2] Primary Benchmark: Folded 12-Ring (fold_0_6) + Action History (36 train / 12 held-out, 5 random splits, w=6.0)")
    for dim_key in ("6", "8"):
        block = res["primary_folded_ring"][dim_key]
        lines.append(f"  -- Latent dim D={dim_key} (all_monotone_legal={block['all_monotone_legal']}) --")
        lines.append(
            f"  {'Model':21s} | {'trNNy':>5s} {'teNNy':>5s} {'teNNs':>5s} {'teLPy':>5s} {'teLPs':>5s} | "
            f"{'teMSE':>6s} {'teCos':>5s} | {'PRu':>4s} {'PRc':>4s} {'sib':>5s} {'ali':>5s} | {'cfSep':>5s} {'cfOk':>5s} {'r2s':>5s} {'rev':>5s} r2held stSD"
        )
        for name, m in block["models"].items():
            lines.append(
                f"  {name:21s} | {m['train_nn_obs_acc']:5.3f} {m['test_nn_obs_acc']:5.3f} {m['test_nn_state_acc']:5.3f} "
                f"{m['test_lp_obs_acc']:5.3f} {m['test_lp_state_acc']:5.3f} | "
                f"{m['test_latent_mse']:6.4f} {m['test_latent_cos']:5.3f} | "
                f"{m['pr_uncentered']:4.2f} {m['pr_centered']:4.2f} {m['sibling_cos']:5.2f} {m['alias_pair_cos']:5.2f} | "
                f"{m['cf_sep_l2']:5.2f} {m['cf_both_state_acc']:5.3f} {m['rollout2_state_acc']:5.3f} {m['reversibility_cos']:5.3f}"
                f" {m['rollout2_with_heldout_state_acc']:6.3f} {block['state_acc_sd'][name]:5.3f}"
            )

    lines.append("\n[2b] Zero-Fixed-Point Check: fold_midpoint (6 obs symbols, 50% memoryless ceiling, D=6)")
    mc = res["midpoint_fold_check"]
    for name in ("oscillator_p0.5", "spectral_nys", "direct_additive_hist", "direct_onehot_hist"):
        m = mc[name]
        lines.append(
            f"  {name:21s} | te_nn_obs={m['test_nn_obs_acc']:.3f} te_nn_st={m['test_nn_state_acc']:.3f} "
            f"cf_ok={m['cf_both_state_acc']:.3f} r2_st={m['rollout2_state_acc']:.3f}"
        )

    lines.append("\n[3a] Dimension Sweep (fold_0_6, 5 splits, w=6.0)")
    for d_key, block in res["dim_sweep"].items():
        o, sw, su = block["oscillator_p0.5"], block["spectral_nys"], block["spectral_unw"]
        lines.append(
            f"  D={int(d_key):2d} | OSC te_st={o['test_nn_state_acc']:.3f} (cos={o['test_latent_cos']:.3f}, cf={o['cf_both_state_acc']:.3f}) | "
            f"SPEC_nys te_st={sw['test_nn_state_acc']:.3f} (cos={sw['test_latent_cos']:.3f}, cf={sw['cf_both_state_acc']:.3f}) | "
            f"SPEC_unw te_st={su['test_nn_state_acc']:.3f}"
        )

    lines.append("\n[3b] Coupling Weight Ablation & Explicit Edge-Leakage Control (fold_0_6, D=6, 5 splits)")
    for w_key, block in res["cosucc_ablation"].items():
        o, s = block["oscillator_p0.5"], block["spectral_nys"]
        lines.append(
            f"  {w_key:6s} | OSC te_st={o['test_nn_state_acc']:.3f} sib={o['sibling_cos']:.3f} r2={o['rollout2_state_acc']:.3f} | "
            f"SPEC te_st={s['test_nn_state_acc']:.3f} sib={s['sibling_cos']:.3f} r2={s['rollout2_state_acc']:.3f}"
        )
    lc = res["leakage_control"]
    lines.append(
        f"  Leakage check (w={lc['cosucc_weight']:.1f}, D={lc['dim']}): clean_K_train te_st={lc['clean_train_only_K']['test_nn_state_acc']:.3f} "
        f"vs leaked_K_all te_st={lc['leaked_all_edges_K']['test_nn_state_acc']:.3f} "
        f"(cos {lc['clean_train_only_K']['test_latent_cos']:.3f} -> {lc['leaked_all_edges_K']['test_latent_cos']:.3f})"
    )

    lines.append("\nCopy control (exact context), blocked D=6 NN scores (state)")
    for row in res["copy_controls"]:
        line = "{split} seed={seed} exact={exact}/{total} answered={answered} inverse_exact={inverse_exact}".format(**row)
        if row["split"] == "blocked":
            line += " osc={osc:.3f} spec={spec:.3f}".format(**row)
        lines.append(line + " quotient onehot={quotient_onehot:.3f} osc={quotient_osc:.3f} spec={quotient_spec:.3f}".format(**row))

    lines.append("\n[4] Frozen-Bath Online Insertion (20 anchors + 4 query contexts, D=6)")
    for trial in res["frozen_insertion"]["trials"]:
        lines.append("  {layout} seed={seed} correct={correct}/4 unsupported={unsupported} "
                     "anchor_drift={drift:.1e} batch_delta={batch_delta:.1e}".format(**trial))

    lines.append("\n[5] Two-Observer Common-Start Geometry (fold_0_6 vs orthogonal fold_3_9, 12 common starts)")
    to = res["two_observer_geometry"]
    for key in (
        "raw_observations",
        "matched_random_D6",
        "oscillator_matched_split_diff_seeds",
        "oscillator_disjoint_splits_diff_seeds",
        "spectral_disjoint_splits",
        "oscillator_random_disjoint",
        "spectral_random_disjoint",
    ):
        g = to[key]
        lines.append(
            f"  {key:38s} | RSM={g['rsm_corr']:+.4f} CKA={g['linear_cka']:.4f} "
            f"Proc={g['procrustes_rel']:.4f} RingDist=({g['ring_dist_corr_a']:+.3f}, {g['ring_dist_corr_b']:+.3f})"
        )
    return "\n".join(lines)


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--green-loom-dir",
        default=None,
        help="Explicit directory containing pinned Green Loom modules (or set GREEN_LOOM_DIR).",
    )
    parser.add_argument("--steps", type=int, default=600, help="Max oscillator ascent steps.")
    parser.add_argument("--tol", type=float, default=1e-7, help="Oscillator step tolerance.")
    parser.add_argument("--ridge", type=float, default=1e-2, help="Linear predictor ridge penalty.")
    parser.add_argument("--json-out", default=None, help="Optional path to write full JSON results.")
    args = parser.parse_args(argv)

    bundle = load_green_loom(args.green_loom_dir)
    results = run_benchmark(bundle, steps=args.steps, tol=args.tol, ridge=args.ridge)
    print(format_report(results))
    if args.json_out:
        out_path = Path(args.json_out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(results, indent=2, sort_keys=True), encoding="utf8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
