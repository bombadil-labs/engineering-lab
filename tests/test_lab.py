import unittest
from unittest.mock import patch

import lab
from programs.babel import nine_messages as babel


class Workbench(unittest.TestCase):
    def test_revisit(self):
        hits = lab.search(lab.obstacles(), "NOISE")
        self.assertIn("PROTEUS-01", [x["id"] for x in hits])

    def test_unknown_schema(self):
        with patch("lab.subprocess.check_output", side_effect=["a"*40, '{"schema":"new"}']):
            with self.assertRaises(ValueError):
                lab.catalog(".", "HEAD")


class Babel(unittest.TestCase):
    def test_collision(self):
        for rule in (45, 110):
            rows, start = babel.orbit("001100110011", rule)
            self.assertLessEqual(start, 3)
            self.assertEqual(len(rows)-start, 2)
            self.assertEqual("".join(row[2] for row in (rows+rows[start:]*2)[3:5]), "10")

    def test_decoder(self):
        self.assertEqual(len(set(babel.CODE)), 9)
        self.assertTrue(set(babel.CODE) <= set(babel.seeds()))
        self.assertEqual(set(babel.decoder().values()), set(range(9)))
        with self.assertRaises(ValueError):
            babel.decoder(length=1)

    def test_exact_limits(self):
        xs = list(babel.seeds())
        self.assertEqual(len(xs), 80)
        width, data = babel.records(xs)
        for length, expected in [(24, (7, 6)), (25, (8, 7)), (31, (8, 8)),
                                 (32, (9, 8)), (None, (9, 8))]:
            with self.subTest(length=length):
                adj, blocked = babel.compatibility(len(xs), width, data, length)
                sizes = tuple(len(babel.maximum_clique(adj, mask)) for mask in (0, blocked))
                self.assertEqual(sizes, expected)
