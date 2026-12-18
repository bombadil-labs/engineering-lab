"""Offline synthetic tests and guarded Green Loom integration tests for programs/oscillator.

Pure-stdlib tests always run without NumPy, SciPy, or external Green Loom files,
so the repository root test suite stays runnable without optional dependencies.
"""

from __future__ import annotations

from dataclasses import dataclass
import hashlib
import importlib.util
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from programs.oscillator import green_loom_loader as loader
from programs.oscillator import ring_env

HAS_NUMPY = importlib.util.find_spec("numpy") is not None
HAS_SCIPY = importlib.util.find_spec("scipy") is not None


class RingEnvStdlibTests(unittest.TestCase):
    """Pure-stdlib checks for 12-ring folds, Bayes ceilings, and split invariants."""

    def test_copy_control_and_blocked_targets(self):
        for fold in ("fold_0_6", "fold_midpoint", "fold_3_9"):
            ds = ring_env.build_folded_history_dataset(fold)
            for seed in range(10, 15):
                for split in (ring_env.make_combination_split, ring_env.make_blocked_split):
                    tr, te = split(ds, seed=seed)
                    self.assertEqual((len(tr), len(te)), (36, 12))
                    self.assertEqual(len({t.src_idx for t in tr}), 24)
                    edges = {(t.src_idx, t.action): t.dst_idx for t in tr}
                    for t in te:
                        guess = ring_env.copy_successor(edges, t.src_idx, t.action)
                        if split == ring_env.make_blocked_split:
                            self.assertNotIn(t.dst_idx, edges.values())
                            self.assertEqual(ring_env.inverse_successor(
                                edges, ds.contexts, t.src_idx, t.action), t.dst_idx)
                            self.assertIsNone(guess)
                        else:
                            self.assertEqual(guess, t.dst_idx)

    def test_copy_abstains_on_conflict_or_missing_evidence(self):
        edges = {(0, -1): 7, (1, -1): 7, (2, -1): 7, (1, 1): 3, (2, 1): 4}
        self.assertIsNone(ring_env.copy_successor(edges, 0, 1))
        self.assertIsNone(ring_env.copy_successor(edges, 9, 1))

    def test_exact_bayes_ceilings_show_prior_action_is_required(self):
        c_06 = ring_env.compute_alias_bayes_ceilings("fold_0_6")
        self.assertEqual((c_06["memoryless_obs"]["obs_correct"], c_06["memoryless_obs"]["obs_total"]), (28, 48))
        self.assertEqual((c_06["obs_only_history"]["obs_correct"], c_06["obs_only_history"]["obs_total"]), (28, 48))
        self.assertEqual((c_06["action_tagged_history"]["obs_correct"], c_06["action_tagged_history"]["obs_total"]), (48, 48))
        self.assertEqual((c_06["action_tagged_history"]["state_correct"], c_06["action_tagged_history"]["state_total"]), (48, 48))

        c_mid = ring_env.compute_alias_bayes_ceilings("fold_midpoint")
        self.assertEqual((c_mid["memoryless_obs"]["obs_correct"], c_mid["memoryless_obs"]["obs_total"]), (24, 48))
        self.assertEqual((c_mid["obs_only_history"]["obs_correct"], c_mid["obs_only_history"]["obs_total"]), (24, 48))
        self.assertEqual((c_mid["action_tagged_history"]["obs_correct"], c_mid["action_tagged_history"]["obs_total"]), (48, 48))

    def test_exact_bayes_accuracy_grouped_counts(self):
        keys = ["a", "a", "a", "b", "b", "c"]
        targets = [1, 1, 2, 0, 1, 9]
        correct, total, acc = ring_env.exact_bayes_accuracy(keys, targets)
        self.assertEqual((correct, total), (4, 6))
        self.assertAlmostEqual(acc, 4 / 6)

    def test_folded_dataset_has_24_unambiguous_obs_sorted_contexts(self):
        for fold_name, expected_n_obs in [("fold_0_6", 7), ("fold_3_9", 7), ("fold_midpoint", 6)]:
            with self.subTest(fold_name=fold_name):
                ds = ring_env.build_folded_history_dataset(fold_name)
                self.assertEqual(ds.n_contexts, 24)
                self.assertEqual(len(ds.transitions), 48)
                self.assertEqual(ds.n_obs_symbols, expected_n_obs)
                self.assertEqual(list(ds.contexts), sorted(ds.contexts))
                # Physical state order should NOT trivially equal context index order
                self.assertNotEqual(list(ds.ctx_true_state[:12]), list(range(12)))

    def test_combination_splits_prevent_leakage_and_unseen_categories(self):
        ds_full = ring_env.build_full_state_dataset()
        tr_f, te_f = ring_env.make_full_state_split(ds_full)
        self.assertEqual((len(tr_f), len(te_f)), (18, 6))

        ds_fold = ring_env.build_folded_history_dataset("fold_0_6")
        for seed in (0, 10, 11, 12):
            tr, te = ring_env.make_combination_split(ds_fold, seed=seed, structured=False)
            self.assertEqual((len(tr), len(te)), (36, 12))
            ring_env.assert_no_edge_leakage(tr, te)
            ring_env.assert_no_unseen_categories(ds_fold, tr, te)

        # Leaking a test transition into train must raise ValueError
        with self.assertRaises(ValueError):
            ring_env.assert_no_edge_leakage(tr + (te[0],), te)


class GreenLoomLoaderStdlibTests(unittest.TestCase):
    """Pure-stdlib verification of pinned SHA-256 loading without external downloads."""

    def test_missing_directory_and_unset_env_fail_explicitly(self):
        with patch.dict(os.environ, {}, clear=False):
            os.environ.pop("GREEN_LOOM_DIR", None)
            with self.assertRaises(FileNotFoundError):
                loader.resolve_green_loom_dir(None)
        with self.assertRaises(FileNotFoundError):
            loader.verify_external_files(Path("/nonexistent/green-loom-path-12345"))

    def test_pinned_hash_verification_and_isolated_package_import(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            nl_src = (
                "def row_l2_normalize(x):\n"
                "    return x\n"
                "def participation_ratio(x):\n"
                "    return 1.0\n"
            )
            cc_src = (
                "from .nematic_lohe import row_l2_normalize, participation_ratio\n"
                "def solve_coherence_capital_lohe(K, **kw):\n"
                "    return row_l2_normalize(K), {'pr': participation_ratio(K)}\n"
                "def insert_online_coherence_capital(K_cross, bath, **kw):\n"
                "    return K_cross\n"
            )
            (root / "nematic_lohe.py").write_text(nl_src, encoding="utf8")
            (root / "coherence_capital.py").write_text(cc_src, encoding="utf8")

            good_hashes = {
                "nematic_lohe.py": hashlib.sha256(nl_src.encode("utf8")).hexdigest(),
                "coherence_capital.py": hashlib.sha256(cc_src.encode("utf8")).hexdigest(),
            }
            bundle = loader.load_green_loom(
                root, expected_hashes=good_hashes, package_name="_test_gl_mock"
            )
            self.assertEqual(bundle.verified_hashes, good_hashes)
            z_out, info = bundle.solve_coherence_capital_lohe([[1.0]])
            self.assertEqual(z_out, [[1.0]])
            self.assertEqual(info["pr"], 1.0)

            # Tampering with either file must be rejected before import
            (root / "coherence_capital.py").write_text(cc_src + "# tampered\n", encoding="utf8")
            with self.assertRaises(ValueError):
                loader.load_green_loom(
                    root, expected_hashes=good_hashes, package_name="_test_gl_tampered"
                )


@unittest.skipUnless(HAS_NUMPY, "numpy not installed")
class SyntheticOfflineBenchmarkTests(unittest.TestCase):
    """Offline synthetic tests exercising benchmark math without external Green Loom."""

    def setUp(self):
        import numpy as np
        from programs.oscillator import benchmark

        self.np = np
        self.bm = benchmark

    def test_anchor_graph_and_individual_rows_ignore_other_queries(self):
        ds = ring_env.build_folded_history_dataset()
        tr, te = ring_env.make_combination_split(ds, seed=10)
        queries = [t.src_idx for t in te if t.src_state in (0, 3, 6, 9)]
        blocks = self.bm.insertion_blocks
        anchors, fixed, aa, qa = blocks(24, tr, queries)
        self.assertEqual(len(fixed), 27)
        self.np.testing.assert_array_equal(aa, blocks(24, fixed, queries)[2])
        sliced = self.bm.build_train_coupling(24, tr)[self.np.ix_(anchors, anchors)]
        self.assertFalse(self.np.array_equal(aa, sliced))
        for index, q in enumerate(queries):
            allowed = set(anchors) | {q}
            isolated = [t for t in tr if t.src_idx in allowed and t.dst_idx in allowed]
            self.np.testing.assert_array_equal(qa[index], blocks(24, isolated, queries)[3][index])

    def test_quotient_partition_and_held_rollouts(self):
        ds = ring_env.build_folded_history_dataset()
        for split in (ring_env.make_combination_split, ring_env.make_blocked_split):
            tr, te = split(ds, seed=10)
            code, graph = self.bm.quotient_graph(24, tr)
            self.assertEqual(graph.shape, (12, 12))
            self.np.testing.assert_array_equal(code @ code.T,
                self.np.equal.outer(ds.ctx_true_state, ds.ctx_true_state))
            self.np.testing.assert_array_equal(graph.sum(axis=1), self.np.full(12, 2))
            scores = self.bm.evaluate_representation(self.np.eye(24), ds, tr, te)
            self.assertEqual(scores["rollout2_with_heldout_state_acc"], 0)

    def test_collapsed_baseline_separates_latent_loss_from_decoding(self):
        ds = ring_env.build_folded_history_dataset("fold_0_6")
        tr, te = ring_env.make_combination_split(ds, seed=10)
        Z_const = self.bm.collapsed_constant_embedding(ds.n_contexts, dim=6)
        m = self.bm.evaluate_representation(Z_const, ds, tr, te)
        self.assertAlmostEqual(m["test_latent_mse"], 0.0, places=10)
        self.assertAlmostEqual(m["test_latent_cos"], 1.0, places=10)
        self.assertAlmostEqual(m["pr_centered"], 0.0, places=10)
        self.assertAlmostEqual(m["cf_sep_l2"], 0.0, places=10)
        self.assertLess(m["test_nn_state_acc"], 0.25)

    def test_onehot_memorizes_train_and_fails_heldout_while_spectral_generalizes(self):
        ds = ring_env.build_folded_history_dataset("fold_0_6")
        tr, te = ring_env.make_combination_split(ds, seed=10)

        Z_oh = self.bm.direct_onehot_context_embedding(ds)
        m_oh = self.bm.evaluate_representation(Z_oh, ds, tr, te)
        self.assertEqual(m_oh["train_nn_state_acc"], 1.0)
        self.assertEqual(m_oh["test_nn_state_acc"], 0.0)

        K_tr = self.bm.build_train_coupling(ds.n_contexts, tr, cosucc_weight=6.0)
        Z_sp = self.bm.spectral_embedding(K_tr, dim=8, center_K=True, weighted=True)
        m_sp = self.bm.evaluate_representation(Z_sp, ds, tr, te)
        self.assertEqual(m_sp["test_nn_obs_acc"], 1.0)
        self.assertEqual(m_sp["test_nn_state_acc"], 1.0)
        self.assertEqual(m_sp["cf_both_state_acc"], 1.0)
        self.assertGreater(m_sp["sibling_cos"], 0.95)
        self.assertLess(m_sp["alias_pair_cos"], 0.1)

    def test_train_coupling_has_zero_dependence_on_test_transitions(self):
        ds = ring_env.build_folded_history_dataset("fold_0_6")
        tr, _ = ring_env.make_combination_split(ds, seed=10)
        K1 = self.bm.build_train_coupling(ds.n_contexts, tr, cosucc_weight=6.0)
        K2 = self.bm.build_train_coupling(ds.n_contexts, list(reversed(tr)), cosucc_weight=6.0)
        self.assertTrue(self.np.array_equal(K1, K2))

    def test_geometry_metrics_invariant_under_orthogonal_rotation(self):
        rng = self.np.random.default_rng(7)
        angles = self.np.linspace(0, 2 * self.np.pi, 12, endpoint=False)
        X = self.np.column_stack([self.np.cos(angles), self.np.sin(angles), self.np.cos(2 * angles), self.np.sin(2 * angles)])
        X = self.bm.row_l2_normalize(X)
        Q, _ = self.np.linalg.qr(rng.standard_normal((4, 4)))
        Y = X @ Q
        g = self.bm.compare_geometries(X, Y)
        self.assertAlmostEqual(g["rsm_corr"], 1.0, places=10)
        self.assertAlmostEqual(g["linear_cka"], 1.0, places=10)
        self.assertLess(g["procrustes_rel"], 1e-10)
        self.assertAlmostEqual(g["ring_dist_corr_a"], g["ring_dist_corr_b"], places=10)
        self.assertGreater(g["ring_dist_corr_a"], 0.5)
        # Pure first harmonic on the circle has very high geodesic distance correlation
        X_circle = self.np.column_stack([self.np.cos(angles), self.np.sin(angles)])
        g_circle = self.bm.compare_geometries(X_circle, X_circle)
        self.assertGreater(g_circle["ring_dist_corr_a"], 0.95)

    def test_synthetic_end_to_end_benchmark_harness_with_mock_bundle(self):
        np = self.np
        bm = self.bm

        @dataclass(frozen=True)
        class MockBath:
            Z_anchors: object
            monotone_legal: bool = True
            converged: bool = True
            stop_reason: str = "mock"
            capital_value: float = 1.0
            I_phi: float = 1.0
            pr: float = 4.0
            gamma_self: float = 1.0
            n_accepted_steps: int = 1

        def mock_solve(K, dim=6, p=0.5, steps=10, seed=0, tol=1e-6, center_K=True):
            Z = bm.spectral_embedding(K, dim=dim, center_K=center_K, weighted=True)
            return Z, MockBath(Z_anchors=Z.copy(), pr=float(dim))

        def mock_insert(K_cross, bath, query_steps=10, tol=1e-6):
            K_in = np.asarray(K_cross, dtype=np.float64)
            single = K_in.ndim == 1
            if single:
                K_in = K_in[None, :]
            Z = bm.row_l2_normalize(K_in @ bath.Z_anchors)
            return Z[0] if single else Z

        mock_bundle = loader.GreenLoomBundle(
            directory=Path("/synthetic/mock"),
            upstream_repo=loader.UPSTREAM_REPO,
            upstream_commit=loader.UPSTREAM_COMMIT,
            verified_hashes={"mock": "0" * 64},
            nematic_lohe=None,  # type: ignore[arg-type]
            coherence_capital=None,  # type: ignore[arg-type]
            solve_coherence_capital_lohe=mock_solve,
            insert_online_coherence_capital=mock_insert,
            participation_ratio=lambda Z: 1.0,
            row_l2_normalize=bm.row_l2_normalize,
        )
        res = bm.run_benchmark(mock_bundle, split_seeds=(10, 11), steps=10)
        report = bm.format_report(res)
        self.assertIn("Oscillator Prediction Prototype", report)
        self.assertEqual(res["frozen_insertion"]["anchor_drift_max_abs"], 0.0)


@unittest.skipUnless(
    HAS_NUMPY and HAS_SCIPY and bool(os.environ.get("GREEN_LOOM_DIR", "").strip()),
    "Requires numpy, scipy, and GREEN_LOOM_DIR pointing to pinned Green Loom modules",
)
class RealGreenLoomIntegrationTests(unittest.TestCase):
    """Guarded integration check against actual pinned Green Loom solve_coherence_capital_lohe."""

    def test_real_green_loom_lohe_p05_on_folded_ring(self):
        import numpy as np
        from programs.oscillator import benchmark as bm

        bundle = loader.load_green_loom()
        ds = ring_env.build_folded_history_dataset("fold_0_6")
        tr, te = ring_env.make_combination_split(ds, seed=10)
        K_tr = bm.build_train_coupling(ds.n_contexts, tr, cosucc_weight=6.0)
        Z_osc, bath = bundle.solve_coherence_capital_lohe(
            K_tr, dim=6, p=0.5, steps=600, seed=42, tol=1e-7, center_K=True
        )
        self.assertTrue(bath.monotone_legal)
        m = bm.evaluate_representation(Z_osc, ds, tr, te)
        self.assertGreaterEqual(m["test_nn_obs_acc"], 0.90)
        self.assertGreaterEqual(m["test_nn_state_acc"], 0.90)
        self.assertGreater(m["pr_centered"], 4.0)

        # Verify zero anchor drift on online insertion
        Z_before = bath.Z_anchors.copy()
        q_row = K_tr[0]
        _ = bundle.insert_online_coherence_capital(q_row, bath, query_steps=40, tol=1e-7)
        self.assertEqual(float(np.max(np.abs(bath.Z_anchors - Z_before))), 0.0)
