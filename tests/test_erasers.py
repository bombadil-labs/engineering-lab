"""Independent exhaustive checks for the irreversible observer experiments."""

from collections import Counter
from itertools import combinations, permutations, product
import unittest

from programs.oscillator import audit, erasers


def subsets(items):
    items = list(items)
    for n in range(len(items)+1):
        for subset in combinations(items, n):
            yield set(subset)


class ObserverTests(unittest.TestCase):
    def test_worlds_differ_only_where_hidden(self):
        for q in (3, 4, 5):
            train, key = erasers.world(q, 17)
            other = erasers.twist(train)
            self.assertEqual(len(key), (q-1)**3)
            self.assertEqual(set(key), set(other))
            self.assertTrue(key.keys().isdisjoint(train))
            self.assertEqual(Counter(key.values()), Counter(other.values()))
            self.assertEqual(erasers.quotient_sizes(train), (q, q**3))
            self.assertEqual(erasers.certify(train, key), (2*(q-1)**2*(q-2), 0))
            self.assertGreater(erasers.certify(train, other)[1], 0)
            for (s, a), t in key.items():
                self.assertEqual(erasers.commute(train, s), {t})
                self.assertNotEqual(other[s, a], t)
                self.assertIn(other[s, a], erasers.commute(train, s, (2,)))
                self.assertNotIn(other[s, a], erasers.commute(train, s, (1,)))
            for truth in (key, other):
                edges = train | truth
                for a in range(3):
                    targets = Counter(edges[s, a] for s in range(q**3))
                    self.assertEqual(len(targets), q*q)
                    self.assertEqual(set(targets.values()), {q})
                    self.assertTrue(all(edges[t, a] == t for t in targets))
                for s, a in truth:
                    self.assertFalse(any(edges[truth[s, a], b] == s for b in range(3)))

    def test_plane_counts(self):
        hist = erasers.enumerate_plane()
        self.assertEqual((sum(hist.values()), sum(v for (k, n), v in hist.items() if k[0]),
                          sum(v for (k, n), v in hist.items() if all(k))),
                         erasers.plane_counts(2))

    def test_minimum_on_all_nonempty_two_by_three_supports(self):
        for cells in subsets(product(range(2), range(3))):
            if not cells:
                continue
            plan = audit.minimum_plan(cells)
            self.assertIsNone(audit.alternative(cells, plan))
            self.assertEqual(len(plan), audit.exact_minima(cells)[0])

    def test_all_plans_and_witnesses_on_sparse_supports(self):
        # Precompute every alternative independently by the comparisons it passes.
        for cells in subsets(product(range(2), range(3))):
            points = sorted(cells)
            probes = audit.all_probes(cells)
            possible = []
            for p in permutations(points):
                if list(p) != points:
                    move = dict(zip(points, p))
                    possible.append({(e, k) for e, k in probes if move[e][k] == e[k]})
            for plan in subsets(probes):
                witness = audit.alternative(cells, plan)
                self.assertEqual(witness is not None, any(plan <= ok for ok in possible))
                if witness is not None:
                    self.assertTrue(witness)
                    self.assertEqual(set(witness), set(witness.values()))
                    self.assertTrue(set(witness) <= cells)
                    self.assertTrue(all(e != t for e, t in witness.items()))
                    self.assertTrue(all(witness.get(e, e)[k] == e[k] for e, k in plan))

    def test_square_counts(self):
        self.assertEqual(audit.exact_minima(set(product(range(2), range(3)))), (7, 48))
        self.assertEqual(audit.square_survey(2), (12, 16))
        self.assertEqual(audit.square_survey(3), (405, 729))

    def test_iterable_support_and_plans(self):
        self.assertEqual(audit.exact_minima([(0, 0)]*2), (0, 1))
        plan = audit.minimum_plan(product(range(2), repeat=2))
        self.assertIsNone(audit.alternative(product(range(2), repeat=2), list(plan)))
        with self.assertRaises(ValueError):
            audit.alternative([(0, 0)], [((0, 1), 0)])

    def test_all_sensor_subsets_have_matching_frequency_profiles(self):
        from programs.oscillator import sensors
        cyclic, klein = sensors.pair_of_tables()
        self.assertEqual(sensors.signatures(cyclic), sensors.signatures(klein))
        self.assertEqual((sensors.rectangles(cyclic), sensors.rectangles(klein)), (4, 12))
        for rows, target in ((cyclic, 22), (klein, 23), ([x[:2] for x in cyclic], 24)):
            cost, order = sensors.optimal(rows)
            self.assertEqual(cost, target)
            self.assertEqual(sum(len(cols) for _, cols in order), cost)
            self.assertTrue(sensors.verify(rows, order))
            self.assertFalse(sensors.verify(rows, [(order[0][0], ())] + order[1:]))

    def test_generic_optimizer_matches_two_sensor_formula(self):
        from programs.oscillator import sensors
        for cells in subsets(product(range(2), range(3))):
            if cells:
                self.assertEqual(sensors.optimal(sorted(cells))[0], len(audit.minimum_plan(cells)))
        with self.assertRaises(ValueError):
            sensors.optimal([(0,), (0,)])

    def test_geometry_twins(self):
        from programs.oscillator import sensors
        left, right = sensors.twins()
        self.assertEqual(sensors.signatures(left), sensors.signatures(right))
        self.assertEqual(sensors.pooled(left), sensors.pooled(right))
        for rows, target in [(left, 12), (right, 11)]:
            cost, order = sensors.optimal(rows)
            self.assertEqual(cost, target)
            self.assertEqual(sum(len(cols) for _, cols in order), target)
            self.assertTrue(sensors.verify(rows, order))
        # No single sensor identifies any of these inputs inside the subset.
        core = {0, 1, 3, 6, 7, 9}
        for i in core:
            for k in range(4):
                self.assertTrue(any(i != j and left[i][k] == left[j][k] for j in core))

    def test_anonymous_triples_recover_cost(self):
        from programs.oscillator import sensors
        left, right = sensors.twins()
        self.assertNotEqual(sensors.triple_agreements(left), sensors.triple_agreements(right))
        for rows in (left, right, *sensors.pair_of_tables()):
            K = sensors.pooled(rows)
            triples = sensors.triple_agreements(rows)
            expected = {frozenset(i for i, x in enumerate(rows) if x[k] == v)
                        for k, col in enumerate(zip(*rows)) for v in col}
            self.assertEqual(sensors.restored_blocks(K, triples), expected)
            self.assertEqual(sensors.anonymous_cost(K, triples), sensors.optimal(rows)[0])
        with self.assertRaises(ValueError):
            sensors.anonymous_cost([[3, 2], [2, 3]], set())

    def test_logarithmic_order_recovery(self):
        import random
        from programs.oscillator import sensors
        rng = random.Random(42)
        for width in (3, 7, 12, 24):
            for _ in range(10):
                rows = [tuple(rng.randrange(3) for _ in range(width)) for _ in range(8)]
                full = sensors.agreement_counts(rows, 8)
                r = max(v for S, v in full.items() if len(S) == 2)
                short = sensors.agreement_counts(rows, 2 + r.bit_length())
                self.assertEqual(sensors.restore_counts(short, 8), full)

    def test_parity_family_exact_threshold(self):
        from programs.oscillator import parity, sensors
        for k in range(3, 9):
            self.assertEqual(parity.replay(k)[-1], [4*k, 4*k-1])
        for k in (3, 4):
            even, odd = parity.family(k, 0), parity.family(k, 1)
            self.assertEqual(sensors.agreement_counts(even, k-1),
                             sensors.agreement_counts(odd, k-1))
            self.assertNotEqual(sensors.agreement_counts(even, k),
                                sensors.agreement_counts(odd, k))
            for bit, rows in enumerate((even, odd)):
                score, order = sensors.optimal(rows)
                self.assertEqual(score, 4*k-bit)
                self.assertTrue(sensors.verify(rows, order))

    def test_verification_cost_from_anonymous_counts(self):
        import random
        from programs.oscillator import sensors
        rng = random.Random(818)
        examples = list(sensors.twins())
        for width in (3, 4, 5, 6):
            examples.extend(rng.sample(list(product(range(2), repeat=width)), 8)
                            for _ in range(5))
        for rows in examples:
            pairs = sensors.agreement_counts(rows, 2)
            r = max(v for S, v in pairs.items() if len(S) == 2)
            short = sensors.agreement_counts(rows, 2 + r.bit_length())
            self.assertEqual(sensors.cost_from_counts(short, len(rows)),
                             sensors.optimal(rows)[0])
