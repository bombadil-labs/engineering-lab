# Operating state — historical bootstrap below

Read [DIRECTOR.md](DIRECTOR.md) for the live briefing pointer, [WORKFORCE.md](WORKFORCE.md) for current authority and [MIGRATION.md](MIGRATION.md) for rollback. The original single-scout scaffold below is historical, not an instruction to restart the retired system.

# Engineering Lab · operator log

**Bootstrap snapshot · 2026-12-13.** Update this page when operational state
changes. Check remote state before treating a snapshot as current.

- Repository is private. The tested [initial scaffold](https://github.com/bombadil-labs/engineering-lab/commit/b1e898f221345bf00ea91517a48af955950af683)
  is the immutable Babel review target. This handoff adds documentation and
  local briefing tools. Use Git for the current head.
- No worker assigned here. No active schedules, gateway, deployment, cross-lab
  writes or compute allocation were set up by the scaffold. Research Lab workers
  remain separate. The exchange commission is a draft.
- **Direction from Myk.** T3 Code owns orchestration. ChatGPT remains the
  scheduler and execution environment for chat workers. T3's first task is
  [designing the idea-worker flow](https://github.com/bombadil-labs/engineering-lab/issues/3).
  A possible second task is reassessing Research Lab's current worker flow.
  No changes to that lab or its jobs are implied.
- [Issue #1](https://github.com/bombadil-labs/engineering-lab/issues/1) records
  a candidate moving-observer result for Babel. It awaits independent replay
  and leaves the original static review target intact. Follow
  [#2](https://github.com/bombadil-labs/engineering-lab/issues/2) for issue intake.

## Portfolio and decision points

| Track | Evidence on hand | Next decision |
| --- | --- | --- |
| [Babel](../programs/babel/README.md) | Nine-message decoder and exact finite search. Original replay passed. Independent review outstanding. | Review first. If upheld, try one deletion instead of a flip. A separate adjacent-sensor question is parked as BABEL-01. |
| [Proteus](../programs/proteus/README.md) | Design only. | Establish whether a linear time-invariant readout already suffices before inverse design. |
| [Polis](../programs/polis/README.md) | Design only. | Cross-check static coalition witnesses before studying temporal churn. |

**Packet drafts** are in [briefs.json](briefs.json). Drafts carry no assignment.
BABEL-01 names a parked obstacle, not a worker job. The deletion experiment
does not answer the adjacent-sensor commission. Neither depends on a live
Research Lab installation.

## Assignment ledger

No entries at bootstrap. Append a row on actual assignment and on each transition.
T3 maintains this operator log. Keep superseded rows as history.
Record full immutable commits instead of relying on a moving branch name.

| UTC | Assignment / attempt | Role and actual chat | Base or review target | State | Evidence or blocker | Next action and check-in UTC |
| --- | --- | --- | --- | --- | --- | --- |

## Open choices

T3 should decide how scheduled jobs receive work and return durable evidence,
how ideas are evaluated, and how to handle pauses, concurrency and costs.
The schedule, model choices and worker count for Engineering Lab remain open.
