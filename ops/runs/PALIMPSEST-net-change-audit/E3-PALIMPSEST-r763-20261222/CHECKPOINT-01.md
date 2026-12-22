# PALIMPSEST checkpoint 1 — finite identifiability

Task PALIMPSEST-net-change-audit; attempt E3-PALIMPSEST-r763-20261222; E3 generation 1. Contributors E1 (proposal), E3 (implementation), external:SQLite-session-documentation-contributors. Frozen proposal 4e6b314de00ccc8a255c4c26eb1452827d83df12; trusted main 4580f74c2db4a830538eafd93ae7acf6caea122b; dispatch 2b634c40b24f80b8aa8c18db8990f39d73d0d4c3. Accepted claim r764, source cf14983786b65003ac2bcc5438e841e0a5af1edf.

Source checked: [SQLite header](https://github.com/sqlite/sqlite/blob/4f2185f595b57b2c003b2420b8bd225ea8905c81/ext/session/sqlite3session.h) (blob 23d883468bf92c43fcb8e064a6cc282c3e69c1ec), sqlite3session_changeset contract, and [public C API](https://www.sqlite.org/session/sqlite3session_changeset.html). The session uses first recorded row information and final database contents; reverted changes may disappear. Known initial and final values encode the abstract net record in this restricted one-key, one-value model. This is not a SQLite conformance test.

Executed JS in the available tool runtime: exhaustive base-four enumeration of 1024 traces; separate transition-DP recurrence over reachable (current state, seen-2 flag, deletion count) tuples; constrained recurrence for raw trace; compare joint answer sets for every represented key in both directions. Zero mismatches. Replay identifiability-01.cjs with Node; Node itself was not invoked. Output identifiability-01.json. Source authenticity is not established by consistency.

| Representation | Groups | Flag ambiguous | Count ambiguous |
|---|---:|---:|---:|
| Initial + net endpoint | 16 | 9 | 16 |
| Endpoint + flag | 25 | 0 | 25 |
| Endpoint + flag + count | 64 | 0 | 0 |
| Raw (or genuine archived raw when supplied) | 1024 | 0 | 0 |

Countercontrols: initial=2 forces flag=true; both retained summaries resolve the specified queries but do not recover the trace. Same initial/final 0: constant 0 versus 0,2,0,0,0 differ in flag; constant 0 versus 0,absent,0,0,0 differ in deletion count. All six joint pairs (flag 0/1, count 0/1/2) feasible in that endpoint class. No inferred intermediate event.

Resource ledger: RESERVATION-01.json committed before computation at f42dc60b73539afe2d766ec617f005050c506bae. Full 100000 named logical operations charged (conservative precharge, not measured runtime); 150000 remaining. 1 MiB conservative logical storage reservation, 32-bit integers, no paid compute. Retain reservation if interrupted. No actual database, deployment or customer data. Exact horizon and session assumed for this group. No pricing conclusion.

Next cursor: matched service cost and guard controls, fixed 19-trace workload as specified (first 16 plus three explicit traces, retaining selection multiplicity); precharge before execution. Include source build, retention, denied/invalid path, plausible false archive, and query-switch comparison. Do not re-run group 1 without charging. Runtime/model effort unknown; no independent review performed.
