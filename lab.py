"""Search obstacles, draft worker briefs or read a pinned Research Lab catalog."""

import argparse
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CATALOG = "lab/factory/knowledge/METHODS.json"


def obstacles():
    entries = json.loads((ROOT / "obstacles.json").read_text(encoding="utf8"))
    seen = set()
    for e in entries:
        if e["id"] in seen or e["state"] not in {"open", "revisiting", "retired"}:
            raise ValueError(f"Invalid or duplicate entry {e['id']}")
        if not (ROOT / "programs" / e["program"] / "README.md").is_file():
            raise ValueError(f"Missing program brief for {e['id']}")
        if not e["dependencies"] or not all(e[k] for k in ("scope", "reason", "retry")):
            raise ValueError(f"Incomplete obstacle {e['id']}")
        seen.add(e["id"])
    return entries


def search(entries, term):
    return [e for e in entries if term.casefold() in json.dumps(e, ensure_ascii=False).casefold()]


def catalog(repo, ref):
    def git(*args):
        return subprocess.check_output(["git", "-C", repo, *args], encoding="utf8")

    commit = git("rev-parse", "--verify", "--end-of-options", ref + "^{commit}").strip()
    data = json.loads(git("show", commit + ":" + CATALOG))
    if data["schema"] != "research-method-catalog-v1":
        raise ValueError("Unexpected catalog schema. Review the adapter before proceeding.")
    return commit, data["methods"]


def brief(name, base=None):
    """Render a proposal without mutating state or contacting another service."""
    packets = json.loads((ROOT / "ops/briefs.json").read_text(encoding="utf8"))
    if name not in packets:
        raise ValueError("Choose a brief from " + ", ".join(packets))
    packet = packets[name]
    target = packet.get("target", base)
    if base is not None and target != base:
        raise ValueError("A pinned review cannot be retargeted")
    if not target or not re.fullmatch(r"[0-9a-f]{40}", target):
        raise ValueError("Provide the full approved commit with --base")
    return "\n".join([
        f"Draft · {name} · {packet['role']}",
        "Wait for a matching assignment envelope. Report missing access or evidence.",
        f"Repository bombadil-labs/engineering-lab at {target}",
        f"Read programs/{packet['program']}/README.md at that commit.",
        packet["gate"], packet["question"], packet["task"], packet["deliverable"],
        "Stay within the assigned paths and budget. No dispatch or cross-repo changes.",
        "Return ID, attempt, actor, UTC, observed SHA, commands, evidence,",
        "contrary cases, limits and next test. Distinguish replay from inference.",
    ])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("list")
    commands.add_parser("revisit").add_argument("term")
    draft = commands.add_parser("brief", help="Print a proposed chat worker assignment")
    draft.add_argument("name")
    draft.add_argument("--base", help="Full target SHA for an unpinned proposal")
    methods = commands.add_parser("methods")
    for arg in ("repo", "ref", "term"):
        methods.add_argument(arg)
    args = parser.parse_args()
    if args.command == "brief":
        print(brief(args.name, args.base))
        return
    if args.command == "methods":
        commit, rows = catalog(args.repo, args.ref)
        print(f"Catalog {commit} · discovery only")
        matches = search(rows, args.term)
        for row in matches:
            m = row["method"]
            print(f"{m['id']} · {m['title']}\n  {row['revision_id']}\n  {m['scope']}")
    else:
        matches = search(obstacles(), getattr(args, "term", ""))
        for e in matches:
            print(f"{e['id']} [{e['state']}] {e['scope']}\n  {e['reason']}\n  {e['retry']}")
    if not matches:
        print("No matches.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, subprocess.CalledProcessError, ValueError, KeyError) as exc:
        raise SystemExit(f"Lab error: {exc}") from exc
