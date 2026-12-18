# Oscillator · Non-neural JEPA-inspired latent prediction on a folded 12-ring

See the [irreversible eraser follow-up](ERASERS.md) and [what pooled geometry loses](SENSORS.md).

**Engineering Lab special order.** Neon 4 implemented the prototype. The director added the copy and inverse controls. This exploratory CPU simulation has no independent lab verdict. It tests a graph embedding followed by fitted action predictors on one small ring. It does not establish a solution to JEPA.

## What does a perfect prediction tell us?

Imagine walking around a ring using a sensor that gives the same reading on the left and right. Remembering your last reading still leaves the reflection ambiguous. Remembering which way you moved resolves it here. The history supplied to the graph already contains enough information to identify the position.

The first split holds out zero physical moves. It hides one move from one of two histories at each position. A table can **copy** the missing move from another history that reaches the same context under the opposite move. On this ring each move is invertible, so a shared successor under the same move identifies a common position. The table uses only training triples of context ID, action and successor ID. It recovers **60/60 exact target contexts** across seeds 10–14. The graph's co-successor term puts weight on this same relation.

For a harder control, pair adjacent positions and hide one direction per pair for **both** histories, balanced across directions. This keeps 36 training and 12 test transitions per split. All contexts remain training sources, but six target IDs no longer occur as destinations. Copy abstains on all 60 queries. At D=6 and w=6, nearest-prototype state decoding gets **22/60** for the oscillator and **0/60** for weighted spectral. This also changes target coverage, so the drop cannot be attributed to copy removal alone.

The reverse moves remain visible. Give a second rule the prior that opposite moves cancel. Search for a context tagged with the requested move whose reverse reaches the starting position, identified by the same shared-successor test. This **inverse** rule gets **60/60 exact contexts** on the blocked splits. Neither control needs a hidden state label. Scores count repeated trials on one ring. Dimensions and weights were explored on these splits. A useful next test would hide both directions and check identifiability before fitting anything.

## Brief

- **Ambition** — Test whether a small CPU, eigendecomposition-free spherical oscillator equilibrium (`solve_coherence_capital_lohe`, $p = 0.5$) paired with simple action-conditioned linear latent predictors can learn non-collapsed, alias-repaired predictive world-state representations in a finite partially observed environment, and compare its behavior and geometry directly against plain spectral, matched-random, direct-observation, and collapsed controls.
- **Changed assumption** — Green Loom's `solve_coherence_capital_lohe` (`project-89/platonic-manifolds@5fdfa762261ca4bf6aa0f54d56d8c70be41e7b88`, $p = 0.5$) maximizes $C_{1/2}(Z) = I_\phi(Z)\,\mathrm{PR}(Z)^{1/2}$ on $(S^{D-1})^N$ via certified monotone backtracking ascent (`monotone_legal`) without eigendecomposition or a manual repulsion hyperparameter $\gamma$, approaching the trace-only spectrahedron Diffusion Nystrom $t = 1/2$ relaxation while supporting frozen-bath online query insertion. What remains conjectural is whether this non-neural oscillator mechanism scales beyond small finite graphs with known discrete transition contexts or survives stochastic/continuous observations.
- **Test** — A deterministic 12-position ring ($s \in \mathbb{Z}_{12}$, actions $a \in \{-1, +1\}$) under:
  1. **Clean full-state control** (12 states, 18 train / 6 held-out directed edges).
  2. **Discriminating lossy reflection fold + action-tagged history**: fold $y(s) = \min(s, 12 - s)$ (7 symbols; fixed points $0, 6$, 5 aliased pairs) and zero-fixed-point check $y(s) = \min(s, 11 - s)$ (6 symbols). Contexts are 1-step histories $h_t = (y_{t-1}, a_{t-1}, y_t)$ (24 contexts, indexed strictly by lexicographic observation tuple so physical ring order never leaks). Hold out 12 of 48 `(context, action)` combinations (1 per ring state, averaged over 5 irregular random splits `seeds=(10..14)`), never unseen contexts, actions, or observations.
  3. **Coupling ablation, dimension sweep ($D \in \{2,4,6,8\}$), and explicit edge-leakage control**.
  4. **Frozen-bath online insertion** (20 anchor contexts + 4 query contexts).
  5. **Two-observer common-start geometry** comparing `fold_0_6` vs orthogonal `fold_3_9` on the 12 common starts with independent context orderings, seeds, and disjoint held-out splits.
- **Outcome** — Measured on CPU in ~1.8s (details below). On the folded 12-ring with train-only binary adjacency plus action-matched co-successor coupling ($w = 6.0$), `oscillator_p0.5` groups histories by position (`sibling_cos = 0.99`, `alias_pair_cos = -0.20`), avoids collapse (`PR_centered = 5.91` at $D=6$, `7.71` at $D=8$; all runs `monotone_legal = True`), achieves `1.000` held-out combination accuracy, `1.000` simultaneous counterfactual action-flip accuracy, and `1.000` 2-step open-loop latent rollout accuracy at $D = 6$ and $D = 8$, while direct additive history (`0.250`), direct one-hot history (`0.067` obs / `0.000` state), memoryless (`0.350` obs / `0.133` state), and matched random (`0.217` obs / `0.117` state) fail. **Critical caveat:** this requires strong co-successor coupling ($w = 6.0$); with pure 1-step transition adjacency ($w = 0$), both oscillator (`0.133`) and spectral (`0.167`) fail under irregular continuation-edge holdout, and at $D = 2$ plain spectral (`0.750`) outperforms oscillator (`0.633`).
- **Next move** — Test stochastic transitions / observation noise and longer multi-step histories ($k \ge 2$) where exact 1-step co-successor equivalence breaks, and check whether an online/streaming coupling estimator without full-context graph access preserves alias repair.

## External dependency & reproduction (no vendoring, no auto-download)

This prototype does **not** vendor Green Loom code and never downloads files automatically. You must supply an explicit local directory containing the two pinned files from `project-89/platonic-manifolds` at commit `5fdfa762261ca4bf6aa0f54d56d8c70be41e7b88`:

| File | Pinned SHA-256 |
| --- | --- |
| `nematic_lohe.py` | `db7ff75e93f7dda13a0dedc8ea756f2c55fcca975e337def8f721bab9595762c` |
| `coherence_capital.py` | `dd15d2912373c69fba4b0680b5e37c26e37a516caba0fd6a0dc0b87af0f1ab80` |

To obtain and verify the external modules locally:

```sh
git clone --filter=blob:none --no-checkout https://github.com/project-89/platonic-manifolds.git /tmp/platonic-manifolds
git -C /tmp/platonic-manifolds checkout 5fdfa762261ca4bf6aa0f54d56d8c70be41e7b88 -- zero_nn/nematic_lohe.py zero_nn/coherence_capital.py
sha256sum /tmp/platonic-manifolds/zero_nn/nematic_lohe.py /tmp/platonic-manifolds/zero_nn/coherence_capital.py
```

`programs/oscillator/green_loom_loader.py` verifies both SHA-256 digests before importing and refuses to load missing or modified files.

### Replay commands

```sh
# 1. Root unit test suite (runs offline; stdlib tests pass even without NumPy/SciPy)
python3 -m unittest discover -s tests -v

# 2. Full CPU benchmark replay (requires NumPy + SciPy + pinned external Green Loom dir)
python3 programs/oscillator/benchmark.py --green-loom-dir /path/to/zero_nn

# 3. Optional real-Green-Loom integration unit test
GREEN_LOOM_DIR=/path/to/zero_nn python3 -m unittest tests/test_oscillator.py -v
```

Measured replay environment: Python 3.10.12, NumPy 2.2.6, SciPy 1.15.3 (CPU), wall time ~1.7–1.8s.

## Transductive boundary & leakage controls

- **Bounded transductive context set (primary benchmark)**: Because the primary test holds out `(context, action)` *combinations* (12 of 48 edges) rather than unseen categories, all 24 discrete history context IDs appear in the training transition set. Context IDs are ordered purely by lexicographic observation tuple `(y_prev, a_prev, y_cur)` — physical ring positions are never given to any encoder or predictor.
- **Direct edge exclusion**: `build_train_coupling`, `fit_action_linear_predictors`, and `fit_linear_readouts` consume strictly `train_transitions`. `assert_no_edge_leakage` enforces disjointness, and an explicit negative control at `w = 1.0, D = 6` confirms that deliberately leaking held-out edges into `K` inflates held-out state accuracy from `0.433` (`cos = 0.773`) to `1.000` (`cos = 0.972`).
- **Frozen insertion** — In each split, choose one query history at each of four positions. Only edges between the 20 remaining anchors enter the graph solve and predictor fit. Each incoming query gets its own incident training edges to and from anchors. It is decoded against the frozen anchor dictionary. There is no fitted label probe in this test. With positions (0,3,6,9), state hits were 4,4,4,4,3 out of four per split. For (0,1,2,3) they were 0,4,1,3,2. Anchor drift was zero. Predictions use individual insertions. Batch embeddings differed by up to 2.7e-8. This test needs observed links for each new query.
- **Scoring** — Nearest-prototype state scores use a labeled dictionary of all contexts. State probes use training target labels. The action flip includes the observed action alongside the withheld one. Two-step rollouts cover all contexts and action pairs, including training moves. The exact ceilings below assume uniform full trajectories and need not hold on a test subset.


## Measured results

### 0. Exact grouped-count Bayes ceilings (all 48 two-step trajectories)

| Fold | Feature key | Unique keys | Best next-obs acc | Best next-state acc |
| --- | --- | ---: | ---: | ---: |
| `fold_0_6` (7 symbols) | `(y_t, a_t)` memoryless | 14 | `28/48 (0.583)` | `28/48 (0.583)` |
| `fold_0_6` (7 symbols) | `(y_{t-1}, y_t, a_t)` obs-only history | 24 | `28/48 (0.583)` | `28/48 (0.583)` |
| `fold_0_6` (7 symbols) | `(y_{t-1}, a_{t-1}, y_t, a_t)` action-tagged history | 48 | `48/48 (1.000)` | `48/48 (1.000)` |
| `fold_midpoint` (6 symbols) | `(y_t, a_t)` or `(y_{t-1}, y_t, a_t)` | 12 / 24 | `24/48 (0.500)` | `24/48 (0.500)` |
| `fold_midpoint` (6 symbols) | `(y_{t-1}, a_{t-1}, y_t, a_t)` action-tagged history | 48 | `48/48 (1.000)` | `48/48 (1.000)` |

Observation-only history buys **zero** alias repair on a reflection-folded ring because reflection maps $(s_{t-1}, a_{t-1}, s_t)$ to a twin trajectory with identical $(y_{t-1}, y_t)$ and opposite action $-a_{t-1}$. Including `a_{t-1}` lifts the exact Bayes ceiling to `1.000`, although the fitted additive baseline struggles on this split.

### 1. Clean control: full-state 12-ring (18 train / 6 held-out edges, $D = 4$)

| Model | trNN | teNN | teLP | teMSE | teCos | PR_c | cfSep | cfOk | r2s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `oscillator_p0.5` (binary $A$) | 1.000 | 1.000 | 1.000 | 0.0000 | 1.000 | 3.73 | 1.31 | 1.000 | 1.000 |
| `oscillator_count_adj_caveat` (raw multiplicity $A$) | 1.000 | 0.000 | 0.000 | 0.1197 | 0.759 | 3.83 | 0.94 | 0.000 | 0.625 |
| `spectral_nys` (binary $A$) | 1.000 | 1.000 | 1.000 | 0.0000 | 1.000 | 3.73 | 1.31 | 1.000 | 1.000 |
| `spectral_unw` (binary $A$) | 1.000 | 1.000 | 1.000 | 0.0000 | 1.000 | 4.00 | 1.41 | 1.000 | 1.000 |
| `matched_random` (5 seeds) | 0.411 | 0.067 | 0.000 | 0.5597 | -0.046 | 2.96 | 1.12 | 0.033 | 0.221 |
| `direct_onehot` | 1.000 | 0.000 | 0.000 | 0.0926 | 0.000 | 11.00 | 0.93 | 0.000 | 0.500 |
| `collapsed_const` | 0.111 | 0.000 | 0.000 | 0.0000 | 1.000 | 0.00 | 0.00 | 0.000 | 0.083 |

Notice two diagnostic findings already visible in the control: (1) `collapsed_const` obtains `0.0000` latent MSE and `1.000` cosine while collapsing completely (`teNN = 0.000`, `PR_c = 0.00`, `cfSep = 0.00`), confirming why latent loss must be reported separately from decoding, rank, and intervention response; (2) raw count-weighted adjacency (`A += 1`) introduces an artificial 2:1 dimerization when one direction of an edge is held out, collapsing held-out accuracy to `0.000`.

### 2. Primary discriminating benchmark: `fold_0_6` + action-tagged history (36 train / 12 held-out, 5 random splits, $w = 6.0$)

At $D = 6$ (all 5 oscillator runs `monotone_legal = True`):

| Model | trNNy | teNNy | teNNs | teLPy | teLPs | teMSE | teCos | PR_u | PR_c | sibCos | aliCos | cfSep | cfOk | r2s | revCos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `oscillator_p0.5` | 1.000 | 1.000 | 1.000 | 0.783 | 1.000 | 0.0167 | 0.948 | 5.91 | 5.91 | 0.99 | -0.20 | 1.47 | 1.000 | 1.000 | 0.996 |
| `spectral_nys` | 1.000 | 0.967 | 0.967 | 0.767 | 1.000 | 0.0234 | 0.927 | 5.86 | 5.86 | 0.99 | -0.20 | 1.43 | 0.967 | 0.996 | 0.993 |
| `spectral_unw` | 1.000 | 0.967 | 0.967 | 0.767 | 1.000 | 0.0240 | 0.925 | 5.96 | 5.96 | 0.99 | -0.20 | 1.47 | 0.967 | 1.000 | 0.993 |
| `matched_random` | 0.439 | 0.217 | 0.117 | 0.167 | 0.067 | 0.2445 | 0.115 | 4.98 | 4.92 | 0.07 | -0.05 | 1.04 | 0.083 | 0.188 | 0.412 |
| `direct_memoryless` | 0.661 | 0.350 | 0.133 | 0.350 | 0.233 | 0.0854 | 0.635 | 6.55 | 5.63 | 1.00 | 1.00 | 0.00 | 0.000 | 0.296 | 0.824 |
| `direct_additive_hist` | 0.872 | 0.250 | 0.250 | 0.233 | 0.167 | 0.0398 | 0.693 | 7.04 | 7.70 | 0.39 | 0.67 | 0.91 | 0.200 | 0.442 | 0.636 |
| `direct_onehot_hist` | 1.000 | 0.067 | 0.000 | 0.033 | 0.000 | 0.0408 | 0.186 | 24.00 | 23.00 | 0.00 | 0.00 | 1.04 | 0.000 | 0.567 | 0.354 |
| `collapsed_const` | 0.167 | 0.167 | 0.050 | 0.167 | 0.117 | 0.0000 | 1.000 | 1.00 | 0.00 | 1.00 | 1.00 | 0.00 | 0.000 | 0.083 | 1.000 |

The five-split population SD for held-out state accuracy was 0.000 for the oscillator and 0.041 for weighted spectral at D=6. These are descriptive statistics on the same ring. The memoryless training majority can favor the branch opposite to the withheld example, so 0.350 is also attainable by empirical lookup. Restricting two-step rollouts to paths crossing a withheld edge gives state accuracy 1.000 for the oscillator, 0.990 for weighted spectral and 0.000 for direct one-hot history. The table's r2s includes all paths.

### Does grouping histories first help?

Merge sources connected by shared same-action successors from training. The resulting 12 classes coincide with the physical positions. Use either their one-hot codes or the binary undirected graph of transitions between classes. Lift each class vector back to its member histories and fit the same predictors. These are nearest-prototype state hits across the same five splits.

| Representation | Original | Blocked |
| --- | ---: | ---: |
| Class one-hot (12D) | 60/60 | 0/60 |
| Class graph oscillator (6D) | 60/60 | 60/60 |
| Class graph weighted spectral (6D) | 60/60 | 60/60 |

Every undirected edge survives via the opposite move. Grouping restores the ring before either solver starts. The blocked result therefore depends on the reversibility available to both methods.

### Additional dimensions and folds

At $D = 8$: `oscillator_p0.5` reaches `1.000` on `teNNy`, `teNNs`, `teLPy`, `teLPs`, `cfOk`, and `r2s` (`teMSE = 0.0053`, `teCos = 0.979`, `PR_c = 7.71`); `spectral_nys` and `spectral_unw` tie at `1.000` on `teNNy`, `teNNs`, `teLPs`, `cfOk`, `r2s` (`teLPy = 0.983`, `teMSE = 0.0079 / 0.0084`). Notice that at $D = 6$, linear observation readout `teLPy` (`0.783`) lags state readout `teLPs` (`1.000`) because the folded observation $y = \min(s, 12 - s)$ slices the ring into interior stripes requiring higher harmonics for linear separability, whereas nearest-prototype retrieval (`teNNy = 1.000`) decodes cleanly.

On `fold_midpoint` (zero fixed points, $D = 6$): `oscillator_p0.5` still scores `1.000` (`teNNy`, `teNNs`, `cfOk`, `r2s`) vs `spectral_nys` `0.967`, `direct_additive_hist` `0.117`, and `direct_onehot_hist` `0.133` obs / `0.000` state.

### 3. Dimension sweep, coupling-weight ablation, and leakage control (`fold_0_6`, 5 splits)

- **Dimension sweep ($w = 6.0$)**:
  - $D = 2$: `oscillator_p0.5` `0.633` vs `spectral_nys` `0.750` / `spectral_unw` `0.767` (on $S^1$, unit-circle nonconvex ascent can settle in local harmonic basins).
  - $D = 4$: `oscillator_p0.5` `0.900` vs `spectral_nys` `0.783`.
  - $D = 6$: `oscillator_p0.5` `1.000` vs `spectral_nys` `0.967`.
  - $D = 8$: both `1.000`.
- **Coupling-weight ablation ($D = 6$)**:
  - `w = 0.0` (pure 1-step adjacency): OSC `0.133`, SPEC `0.167` (`sibCos = 0.46`). Holding out a continuation edge `(h^+(s), +1)` leaves all remaining 1-step neighbors of `h^+(s)` at `s - 1`.
  - `w = 1.0`: OSC `0.433`, SPEC `0.433` (`sibCos = 0.86`).
  - `w = 3.0`: OSC `0.750`, SPEC `0.717` (`sibCos = 0.97`).
  - `w = 6.0`: OSC `1.000`, SPEC `0.967` (`sibCos = 0.99`).
- **Leakage negative control (`w = 1.0, D = 6`)**: clean `K_train` `0.433` (`cos = 0.773`) vs leaked `K_all` `1.000` (`cos = 0.972`).

### 4. Two-observer common-start geometry (`fold_0_6` vs orthogonal `fold_3_9`, 12 common starts)

| Comparison | Centered RSM corr | Linear CKA | Procrustes rel | RingDist corr (A, B) |
| --- | ---: | ---: | ---: | ---: |
| Raw folded observations (`fold_0_6` vs `fold_3_9`) | -0.0777 | 0.4735 | 1.0023 | (-0.059, -0.059) |
| Matched random ($D = 6$) | -0.0693 | 0.3558 | 0.9078 | (-0.213, -0.074) |
| Oscillator, matched split, distinct obs-sorted IDs & seeds | +1.0000 | 1.0000 | 0.0000 | (+0.582, +0.582) |
| Oscillator, **disjoint** held-out splits & distinct seeds | +0.9087 | 0.9577 | 0.2034 | (+0.582, +0.582) |
| Plain spectral, **disjoint** held-out splits | +0.9035 | 0.9553 | 0.2094 | (+0.582, +0.582) |
| Oscillator, five random disjoint pairs | +0.9427 | 0.9734 | 0.1612 | (+0.571, +0.582) |
| Weighted spectral, five random disjoint pairs | +0.9109 | 0.9584 | 0.2043 | (+0.565, +0.578) |

The first disjoint pair is a rotation control. For the random pairs, each position in observer B holds out one of the three moves/history combinations left by observer A. Both observers still share the physical process and evaluation alignment.

(Note: multi-harmonic 6D embeddings combine 1st, 2nd, and 3rd Fourier modes on the ring, which explains why geodesic distance correlation is `~0.58` rather than `~0.98` for a pure 2D circle.)

## Honest limits & non-claims

1. **Finite, deterministic, discrete-context setting**: The 12-ring has 24 unambiguous 1-step action-tagged histories. No claim is made about continuous observations, stochastic dynamics, partial observability needing unbounded memory, or large-scale JEPA tasks.
2. **Coupling-matrix engineering matters**: Pure 1-step transition adjacency (`w = 0`) fails (`0.133`–`0.167`) under irregular continuation-edge holdout. Success relies on the train-only action-matched co-successor term (`w = 6.0`, a 1-step deterministic bisimulation proxy) and binary undirected adjacency (raw edge counts induce dimerization).
3. **Oscillator vs plain spectral is close, not a clean sweep**: Both optimize closely related objectives (unit-sphere $C_{1/2}$ vs its spectrahedron eigendecomposition). Spectral beats oscillator at $D = 2$ (`0.750` vs `0.633`), oscillator edges spectral at $D = 4, 6$ (`0.900` vs `0.783`, `1.000` vs `0.967`), and both tie at $D = 8$ (`1.000`). The distinctive engineering properties of Green Loom here are eigendecomposition-free certified monotone ascent (`monotone_legal`) and zero-anchor-drift frozen-bath online insertion, not universal accuracy dominance over `eigh` at $N = 24$.
4. **Two observers** — Both histories identify the underlying positions. Matched graphs differ only by relabeling. The original disjoint masks exchange under a one-position rotation, so the graphs remain isomorphic. The comparison aligns by known physical states. It cannot show general convergence across observers.
5. **Review boundary** — A separate Neon 4 technical reviewer reproduced [the initial implementation](https://github.com/bombadil-labs/engineering-lab/commit/a5ae0437ca6e677724bf51a384f99edea59d984e) and requested revisions. Query edges affected both the anchor fit and predictor, the primary split admitted a lookup shortcut, and the original observer masks were rotations. The director replaced the insertion experiment, added counterexamples, quotient baselines and random masks, and separated rollout scores. The original insertion numbers are withdrawn. These revisions have local tests and no independent verdict. No scheduled worker admission is implied.
