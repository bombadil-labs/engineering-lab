import json
import unittest
from unittest.mock import patch

import lab


class Handoff(unittest.TestCase):
    def test_review_target(self):
        target = "b1e898f221345bf00ea91517a48af955950af683"
        self.assertIn(target, lab.brief("babel-review"))
        with self.assertRaisesRegex(ValueError, "retargeted"):
            lab.brief("babel-review", "a" * 40)

    def test_build_needs_explicit_pin(self):
        for invalid in (None, "main", "HEAD", "b1e898f"):
            with self.assertRaises(ValueError):
                lab.brief("proteus-control", invalid)

    def test_all_briefs_render_offline(self):
        drafts = json.loads((lab.ROOT / "ops/briefs.json").read_text())
        with patch("lab.subprocess.check_output", side_effect=AssertionError):
            for name, item in drafts.items():
                target = item.get("target", "b" * 40)
                body = lab.brief(name, target)
                self.assertIn(target, body)
                self.assertIn("assignment envelope", body)
                path = lab.ROOT / "programs" / item["program"] / "README.md"
                self.assertTrue(path.is_file())
