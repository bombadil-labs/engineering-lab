# N64 first schedule planner — fixed-arm accounting reconciliation (E1)

Companion to [planner checkpoint](https://github.com/bombadil-labs/engineering-lab/blob/ece22afa72562ee9d9536bf1f03db95ca3f77268/ops/runs/RAMP-capability-switching/E1-RAMP-switching-recovered-r517-20261218/N64-FIRST-SCHEDULE-PLANNER-CHECKPOINT.md), exact ledger 350807f9433029b6a63fbcbc66cedb8ae719317d, source 6deb569a9b5bae905825adfdd34aba37f20f6ddc. Same single bounded checkpoint; no additional experiment. Retain all authorship and generation 3.

The prior matrix report's full fixed figures excluded stay-boundary verification. The unchanged planner explicitly includes this verification for all trajectories (including fixed), as required by its matched boundary-observation contract. Reconciled directly from matrix 151dd463e938f2a272a598d5d9e5632d03a1fb80: sum cold and phase service + verification, then the three diagonal edge verification charges. Service cost of stay is zero. Diagnostic arithmetic is report reconciliation, not a second executed planner; native reporting overhead remains unmetered.

| Representation | Prior full units | Stay verification units | Matched full units | Prior full width | Stay verification width | Matched full width |
|---|---:|---:|---:|---:|---:|---:|
| direct |176310|1950|178260|9244072|14169|9258241|
| prefix |167941|3486|171427|8102726|181222|8283948|
| fenwick |168935|6576|175511|8089968|369368|8459336|

All six totals exactly reconcile; no unexplained discrepancy. Under the matched boundary contract, prefix is the best fixed choice under both tariffs, not Fenwick under width as in the matrix-only comparison. The earlier tariff split therefore depends on whether boundary audit is charged, rather than being robust to the full matched contract. Do not silently substitute matrix-only figures for matched fixed baselines. Under units, prefix/prefix/prefix/direct has cost 171190, gross savings 237, preparation+DP 440, net -203; under width, fixed prefix is uniquely optimal at 8283948 (best moving 8309619); preparation+DP costs 9871. Without verification fixed Fenwick wins both. All 324 trajectories and DP agree across four scenarios. Matrix acquisition excluded from policy economics, charged to investigation. Cumulative 1931704/10000000 named operations. Next unchanged causal policy with matched boundary-cost accounting; explicitly audit any baseline discrepancies rather than relabeling. Cross-lab SPAN lead: representation choice is sensitive to how the verification schedule is defined, not only the tariff. No certificate or independent review claim.
