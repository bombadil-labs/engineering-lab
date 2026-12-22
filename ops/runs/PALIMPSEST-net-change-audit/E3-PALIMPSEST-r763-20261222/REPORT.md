# PALIMPSEST — bounded author result

Task PALIMPSEST-net-change-audit; attempt E3-PALIMPSEST-r763-20261222; E3 generation 1. Contributors E1 (proposal), E3 (execution), external:SQLite-session-documentation-contributors. Frozen target 4e6b314de00ccc8a255c4c26eb1452827d83df12; dispatch 2b634c40b24f80b8aa8c18db8990f39d73d0d4c3; home 4580f74c2db4a830538eafd93ae7acf6caea122b. Prior claim r764, checkpoints r766 and r769 accepted. Public SQLite C API https://www.sqlite.org/session/sqlite3session_changeset.html corroborates coalescence of reverted row changes; no live database tested.

All 1024 abstract committed histories agree between enumeration and transition DP. Endpoint-only representation leaves flag ambiguous in 9/16 groups and deletion count in 16/16; adding the flag resolves it but leaves count ambiguous in 25/25; both summaries resolve both queries in 64/64 groups. A freshly reserved pricing replay reproduces all ten prior aggregate rows, 760 requests, zero incorrect exact answers on genuine inputs, and all 11 control outcomes. Cheapest complete fixed-query service is flag (1463 vs raw 1957); cheapest complete switching service is both summaries (1672 vs raw 1919 and flag+archive 3059). A false archive with matching endpoints, header and flag returns wrong deletion count; structural consistency does not authenticate history.

## Matched complete service under unit tariff

| service | fixed exact/76, cost | switch exact/76, cost |
|---|---:|---:|
| raw | 76, 1957 | 76, 1919 |
| endpoint | 16, 1039 | 8, 1023 |
| flag | 76, 1463 | 38, 1425 |
| both | 76, 1672 | 76, 1672 |
| flag+archive | 76, 2147 | 76, 3059 |

The fixed and switching rankings among complete services also hold omitting logical bit charges. No cost claim for incomplete services relative to complete services. Replay matched all recorded aggregate columns exactly, including counts, named tariff components and no-bit totals. Joint reachability controls reject both impossible tuples and accept possible nonzero count; exact transition counts 116,80,116. All ten refusal controls and the plausible false-archive counterexample reproduced. See pricing-replay-03.json for individual per-fixture answer and ledger rows. Node replay: node ops/runs/PALIMPSEST-net-change-audit/E3-PALIMPSEST-r763-20261222/pricing-replay-03.cjs (source wrapper provided, actual execution JS tool runtime). Prior identifiability replay and artifacts as recorded in CHECKPOINT-01.md. The lost original pricing artifacts were not recovered; this is fresh replay with same frozen tariff and fixtures.

## Resource and scope

200000/250000 named logical operations conservatively charged: 100000 identifiability, 50000 prior pricing run (full lost artifact reservation), 50000 new bounded replay. 50000 remain, not reset. Each group 1 MiB conservative logical storage reservation, 32-bit integers, not physical measurements; below 8 MiB/256-bit limits. No paid compute.

Abstract one-key, one-value, four-transition finite model; not SQLite binary changeset or conformance testing, actual DB benchmarks, security assurance, or general audit-query result. Hypothetical logical tariff; storage is logical envelope rather than measured heap or retention time. Cost oracle not independent; query truth and service reuse flag/count helpers in replay; enumeration vs DP is separate author comparison. Exact aggregate replay reconstructs lost detailed output rather than recovering original rows. Replay groups two separate endpoint comparisons at the same verification price as prior combined endpoint plus flag checks; guard tariff granularity is illustrative. Both-summary normal range checks do not establish joint feasibility; full finite reachability check separate and not priced in normal service. No independent review.

Stop at frozen comparison. Independent assessment should check identifiability, service equivalence, tariff and structural-versus-authentication boundary. A real adapter and trusted provenance with measured acquisition costs would be a separate question, not implied by this result.
