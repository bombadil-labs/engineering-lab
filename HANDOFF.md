# Current T3 director handoff (December 14, 2026)

Start with [ops/DIRECTOR.md](ops/DIRECTOR.md), then current trusted [WORKFORCE.md](ops/WORKFORCE.md), CONTROL, ROSTER and [migration checkpoint](ops/MIGRATION.md). This is the new production design; actual scheduled behavior must be verified. The older scaffold handoff below is historical and remains useful for intellectual context, not assignment authority.

# Engineering Lab · T3 Code handoff

**Myk directs the lab through T3 Code. You are the orchestrating model there.**
Workers run as automated, scheduled chat jobs in ChatGPT, as in Research Lab.
Only orchestration moves to T3. The first assignment is to design how the
idea worker should work. The Engineering Lab jobs have yet to be wired up.
This repository carries the working memory across those environments.

## First session

1. Confirm the checkout is `bombadil-labs/engineering-lab` and read [AGENTS.md](AGENTS.md).
   Run the following from the repository root. If offline, report the last
   locally observed revision and what you could not verify. Keep local edits.
   A fresh fetch alone does not update your worktree.
   ```sh
   git remote -v
   git status --short --branch
   git fetch origin main
   git rev-parse HEAD FETCH_HEAD
   python3 lab.py list
   python3 -m unittest discover -s tests -v
   python3 programs/babel/nine_messages.py
   ```
2. Read [current state](ops/STATE.md), [the operating agreement](ops/CHAT.md)
   and [the research exchange](exchange/README.md). Check open branches and PRs
   for more recent work before duplicating it. Distinguish what you observed
   from what the last handoff says.
3. Take up [the idea-worker design](https://github.com/bombadil-labs/engineering-lab/issues/3).
   Review the [issue intake policy](https://github.com/bombadil-labs/engineering-lab/issues/2)
   and [an incoming Babel result](https://github.com/bombadil-labs/engineering-lab/issues/1).
   Decide what a scheduled idea worker should notice, propose and remember,
   how proposals reach you, and what distinguishes a fresh lead from approved work.
   Consider revisiting Research Lab's current worker flow as a separate follow-up.
   The Babel review packet is an example input, not the required first task.
4. Tell Myk what works, what is still proposed, the biggest unresolved risk
   and your recommended next move. Keep routine design choices off his critical
   path. Preserve explicit pauses, scope and resource limits.

## Why a second lab?

The motivating question was **“If this is true, what else might be true?”**
A mathematical advance can loosen a constraint that a distant field took for
granted. Ask what was too costly to observe, translate, coordinate or build.
Which abandoned project deserves another attempt? Who was paying the hidden
cost of making the old arrangement work? Which discrepancy would a smooth
translation conceal?

Research Lab asks what holds and under which assumptions. Engineering Lab asks
what someone can now do. We can start at either end.

- From a new result, identify a changed assumption, revisit [obstacles](obstacles.json)
  and design a test against the best available alternative.
- From a desired verb such as remember, distinguish or coordinate, work back to
  a substrate, representation, operation, readout and budget. If a missing result
  blocks the build, draft a precise commission. Return practical limitations
  to the method's maintainers even when the experiment fails.

A favorite lens here is **Wet Math**. For binary cellular automata, compare
observing after evolution with evolving after observation, e.g.
`G(S) = D(E(S)) XOR E(D(S))` when both compositions share a codomain.
E evolves the state and D measures a difference. Ask which distinctions
survive changing the order. Even zero discrepancy may be maintained by a
costly correction. Try removing that correction. This is a way of generating
experiments, never a requirement to fit a favored theory.

We index representations by the operations they make affordable and operations
by the representations that realize them. Agreement about one observable
can hide disagreement about a second. Babel is the concrete example.
Always ask what survives finite precision, noise, locality, composition and
the cost of actually finding the representation.

## Judgment calls worth preserving

- Give a speculative idea enough development to surprise us. Keep the *ambition*
  large and bound the *next commitment*. A tidy queue of easy exercises can be
  a failure even when every test is green.
- Let the three programs borrow from each other. For example, can a Proteus
  readout distinguish inputs while remaining insensitive to which oscillator
  network produced them? What is the Babel analogue of asking a Polis
  coalition to agree on the mechanism as well as the outcome?
- Simulations, exact finite checks and hardware observations answer different
  questions. Preserve counterexamples and the strongest rival explanation.
  A result can be locally reproducible and still await independent review.
- Keep the first versions laptop-sized. Prefer code, controlled comparisons and
  clear decisions to infrastructure. The intended shared knowledge source is
  Research Lab's method graph. Each lab retains its own state and standards.

## At session close

Update [STATE.md](ops/STATE.md) with the last observed revision, changed
decisions, any outstanding assignment and the next discriminating test. Cite
durable evidence and unresolved disagreement. Keep an unfinished attempt's
original base and checkpoints. A new chat should be able to resume even if
this conversation disappears.

## Where the ideas came from

These are leads from the founding discussion, with no claim that the lab has
validated the papers or that our prototypes depend on their correctness.
Check current revisions and withdrawals before relying on any result.

| Lead | Why we cared | Transfer to test |
| --- | --- | --- |
| [Tensor geometry in the December release](https://github.com/openai/math/blob/main/history.md) | Methods developed around algorithm costs resurfaced in transcendence theory. | When a representation transfers, record what survives and which costs were displaced. |
| [Zero-error coding on odd cycles](https://arxiv.org/abs/2607.21517) | Search can produce explicit sets of distinguishable signals. | Babel asks for one codebook and decoder across unknown dynamics. Our finite example is a separate experiment. |
| [Fluid computation](https://github.com/openai/math/tree/main/preprints/Universal-Computation-with-Eventually-Stationary-Navier-Stokes-Forcing-September-27-2026) and [film-wave experiments](https://arxiv.org/abs/2303.01801) | Mathematical expressiveness and practical physical readout are different achievements. | Proteus starts with oscillators because precision costs are easy to expose there. |
| [Approval committee core](https://arxiv.org/abs/2609.11912) | Static coalitional stability motivates a harder question about repeated decisions. | Polis measures which replacements are forced by the new ballots and which follow from the selection rule. |

Keep three further ideas in reserve. Could a measurement be designed from a
pair of indistinguishable simulated materials? Can local checks reveal global
translation errors in a federation without erasing real disagreement? Can
binary sequences with favorable asymptotic spectra improve laptop acoustic
measurements at useful lengths? These are questions for scouting, not assignments.
