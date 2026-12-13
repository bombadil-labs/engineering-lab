# Manual pilot and future chat workers

This is an operating agreement for people and assistants. No background
process enforces it. The orchestrator in T3 owns the portfolio, the
[ledger](STATE.md), assignment decisions and synthesis. A chat takes one
bounded attempt. Keep author, reviewer and integrator visible.

## First round trip

1. On a clean checkout inspect `python3 lab.py brief babel-review`. Check
   the exact target is reachable and the reviewer is separate from the
   original work. Start a fresh context without the author's reasoning.
   A new window alone does not establish independence. Record contributor
   overlap or uncertainty and label the result a replication if necessary.
2. When dispatch is authorized, record a unique assignment ID, attempt,
   real recipient, exact target, scope, check-in and budget in the ledger.
   Save the record before sending. Include the coordination revision and
   the following envelope with the generated brief, replacing every slot.

   ```text
   Engineering Lab assignment <id> / attempt <number>
   Operator <name> · worker <chat identifier> · ledger commit <sha>
   Target <full sha> · return here <conversation or approved branch>
   Stop after <time or compute bound> · check in by <UTC>
   Write scope <none or paths on named task branch>
   ```

3. A chat with read-only GitHub access can return evidence in its reply.
   With no private-repo access, provide only the approved pinned files,
   paths and checksums in an authorized private context. If execution is
   unavailable, request a static critique and label the missing replay.
   Never include credentials. If no dispatch route exists, retain a draft.
4. Keep the target distinct from the ledger commit. For a review, inspect
   the exact target in a detached worktree. For example, from a full clone
   choose an unused path and run
   ```sh
   git worktree add --detach ../babel-review b1e898f221345bf00ea91517a48af955950af683
   ```
   Use the current operating agreement for coordination. The historical
   target supplies evidence. Builders use separate task branches and record
   their base. Share the result SHA before asking a fresh critic to review.
5. Inspect the actual result, verify scope and reproduce the decisive check.
   Save the report under `ops/reports/<id>-<attempt>.md` when received,
   with attribution, target, evidence and limits. Link it in the ledger.
   Record a verdict and rationale even for inconclusive work. The orchestrator
   decides whether to integrate, revise, commission research or park the idea.
   Merge and scientific acceptance are separate decisions.

## Return format

```text
Assignment / attempt / contributor / UTC observation time
Target SHA, observed SHA, environment and access limitations
What I personally tried, commands, inputs and comparison
Evidence paths or inline results, result commit if any
Strongest contrary case, discrepancies and unverified assumptions
Outcome and confidence, remaining cost, next test or exact blocker
```

Reviewers state their relationship to the work, which checks they performed
independently, and whether the claim holds, needs revision or is unresolved.
Keep a negative result. A failed command, a failed hypothesis and an unavailable
input lead to different next actions.

## Recovery and automation design

- Record assigned, returned, reviewed, integrated, blocked, paused or superseded
  as appropriate. A prepared prompt proves no dispatch. A reply proves no merge.
  At each restart reconcile the ledger against remote heads, reports and actual
  chat availability. Mark unseen activity unknown.
- On a missed check-in inspect existing work before retrying. Resume an active
  attempt. Preserve a partial checkpoint, then use a new attempt number if
  replacing it. Keep late reports as evidence and reconcile them once. Do not
  silently change review targets. Honor a pause across restarts.
- For waiting reviews favor a fresh, eligible one-off critic. A contributor
  cannot clear their own review. Keep unresolved work visible while unrelated
  programs proceed.
- Before parallel scheduling, test duplicate delivery, stale results, interrupted
  commits, contributor conflicts and pause/resume. Require a single authoritative
  assignment writer or atomic claims, idempotent receipts and a recovery path
  for every unfinished state. Keep repeated polling and private Actions costs
  bounded. Decide budgets and schedules explicitly.

Research Lab's [protocol](https://github.com/bombadil-labs/research-lab/blob/e8df800ec6ce13f018067ab2219a0ac76735d0df/lab/factory/engine/PROTOCOL.md),
[reporting](https://github.com/bombadil-labs/research-lab/blob/e8df800ec6ce13f018067ab2219a0ac76735d0df/lab/factory/engine/WORKER_REPORTING.md)
and [review dispatch](https://github.com/bombadil-labs/research-lab/blob/e8df800ec6ce13f018067ab2219a0ac76735d0df/lab/factory/engine/REVIEW_DISPATCH.md)
are design references. Do not reuse its grants, command lanes, schedules or
coordination branch. If shared machinery becomes worthwhile, extract the
smallest reusable component and give Engineering Lab isolated state.

## Other draft packets

Run `python3 lab.py brief NAME --base FULL_SHA` with the reviewed base you
intend to assign. The renderer checks SHA format only. Confirm the commit
and paths exist on the intended remote before dispatch. The baseline review
already has an immutable target and refuses a different one.

| Name | First deliverable |
| --- | --- |
| babel-review | Scoped verdict and independently reconstructed collision |
| babel-deletion | Deletion-channel codebook or first ambiguity after baseline review |
| proteus-control | Compare a linear separator with one simulated oscillator |
| polis-control | Two independent computations of coalition blocking on small profiles |
