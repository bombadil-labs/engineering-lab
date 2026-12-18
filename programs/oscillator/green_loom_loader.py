"""Explicit external loader for Green Loom oscillator modules with pinned SHA-256 verification.

Never vendors upstream code and never performs automatic downloads. Callers must
provide an explicit directory path (via argument or GREEN_LOOM_DIR) containing
the exact pinned files from project-89/platonic-manifolds.
"""

from __future__ import annotations

from dataclasses import dataclass
import hashlib
import importlib.util
import os
from pathlib import Path
import sys
import types
from typing import Any, Callable, Dict, Mapping, Optional

UPSTREAM_REPO = "project-89/platonic-manifolds"
UPSTREAM_COMMIT = "5fdfa762261ca4bf6aa0f54d56d8c70be41e7b88"

PINNED_FILES: Dict[str, str] = {
    "nematic_lohe.py": "db7ff75e93f7dda13a0dedc8ea756f2c55fcca975e337def8f721bab9595762c",
    "coherence_capital.py": "dd15d2912373c69fba4b0680b5e37c26e37a516caba0fd6a0dc0b87af0f1ab80",
}


@dataclass(frozen=True)
class GreenLoomBundle:
    """Verified, dynamically loaded Green Loom modules."""

    directory: Path
    upstream_repo: str
    upstream_commit: str
    verified_hashes: Dict[str, str]
    nematic_lohe: types.ModuleType
    coherence_capital: types.ModuleType
    solve_coherence_capital_lohe: Callable[..., Any]
    insert_online_coherence_capital: Callable[..., Any]
    participation_ratio: Callable[..., float]
    row_l2_normalize: Callable[..., Any]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_external_files(
    directory: Path,
    expected_hashes: Mapping[str, str] = PINNED_FILES,
) -> Dict[str, str]:
    """Verify all required external files exist and match their pinned SHA-256 digests."""
    if not directory.is_dir():
        raise FileNotFoundError(
            f"External Green Loom directory does not exist: {directory}. "
            f"Pass --green-loom-dir or set GREEN_LOOM_DIR to a local checkout of "
            f"{UPSTREAM_REPO}@{UPSTREAM_COMMIT}."
        )
    verified: Dict[str, str] = {}
    for filename, expected in expected_hashes.items():
        file_path = directory / filename
        if not file_path.is_file():
            raise FileNotFoundError(
                f"Missing required external file {file_path}. Expected {filename} "
                f"from {UPSTREAM_REPO}@{UPSTREAM_COMMIT} (sha256={expected})."
            )
        actual = sha256_file(file_path)
        if actual != expected:
            raise ValueError(
                f"SHA-256 mismatch for {file_path}: expected {expected}, got {actual}. "
                f"Refusing to load unverified external code."
            )
        verified[filename] = actual
    return verified


def resolve_green_loom_dir(green_loom_dir: Optional[str | Path] = None) -> Path:
    if green_loom_dir is not None and str(green_loom_dir).strip():
        return Path(green_loom_dir).expanduser().resolve()
    env_val = os.environ.get("GREEN_LOOM_DIR", "").strip()
    if env_val:
        return Path(env_val).expanduser().resolve()
    raise FileNotFoundError(
        "No external Green Loom directory provided. Pass --green-loom-dir PATH or "
        f"set GREEN_LOOM_DIR to a local directory containing pinned modules from "
        f"{UPSTREAM_REPO}@{UPSTREAM_COMMIT} (no vendoring or auto-download)."
    )


def load_green_loom(
    green_loom_dir: Optional[str | Path] = None,
    expected_hashes: Mapping[str, str] = PINNED_FILES,
    package_name: str = "_green_loom_pinned",
) -> GreenLoomBundle:
    """Verify pinned SHA-256 hashes and load nematic_lohe + coherence_capital cleanly."""
    directory = resolve_green_loom_dir(green_loom_dir)
    verified = verify_external_files(directory, expected_hashes=expected_hashes)

    pkg = types.ModuleType(package_name)
    pkg.__path__ = [str(directory)]  # type: ignore[attr-defined]
    pkg.__package__ = package_name
    sys.modules[package_name] = pkg

    loaded: Dict[str, types.ModuleType] = {}
    for mod_name in ("nematic_lohe", "coherence_capital"):
        mod_file = directory / f"{mod_name}.py"
        full_name = f"{package_name}.{mod_name}"
        spec = importlib.util.spec_from_file_location(full_name, mod_file)
        if spec is None or spec.loader is None:
            raise ImportError(f"Unable to build import spec for {mod_file}")
        module = importlib.util.module_from_spec(spec)
        module.__package__ = package_name
        sys.modules[full_name] = module
        spec.loader.exec_module(module)
        setattr(pkg, mod_name, module)
        loaded[mod_name] = module

    nl = loaded["nematic_lohe"]
    cc = loaded["coherence_capital"]
    return GreenLoomBundle(
        directory=directory,
        upstream_repo=UPSTREAM_REPO,
        upstream_commit=UPSTREAM_COMMIT,
        verified_hashes=verified,
        nematic_lohe=nl,
        coherence_capital=cc,
        solve_coherence_capital_lohe=cc.solve_coherence_capital_lohe,
        insert_online_coherence_capital=cc.insert_online_coherence_capital,
        participation_ratio=nl.participation_ratio,
        row_l2_normalize=nl.row_l2_normalize,
    )
