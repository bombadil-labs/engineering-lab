# Current operating policy (December 14, 2026)

Read [ops/WORKFORCE.md](ops/WORKFORCE.md), [director briefing](ops/DIRECTOR.md) and [migration](ops/MIGRATION.md) first. They supersede the single-scout bootstrap instructions below; scientific/program evidence is retained.

# Working in Engineering Lab

Orchestrating in T3 Code? Start with [HANDOFF.md](HANDOFF.md) and
[ops/STATE.md](ops/STATE.md). Keep decisions and pending work in the repo.
Design the idea-worker flow in T3. Workers run as scheduled ChatGPT jobs.
For a worker assignment follow [ops/CHAT.md](ops/CHAT.md) and the supplied
scope and immutable target. A printed brief alone assigns no work.

Read README.md, CONTRIBUTING.md and the relevant program brief. Work from
the requested capability. Keep the ambitious question visible when choosing
a tractable experiment. Prefer a runnable demonstration or a precise obstruction.

- Use Python 3.10+ for the root tooling. Run `python3 -m unittest discover -s tests -v`.
  Replay a changed prototype and record any changed assumptions or measurements.
- Preserve original baselines. Put parameter sweeps and alternative implementations
  beside them. State which claims the evidence actually supports.
- Keep a restart point with the next discriminating test if an attempt spans sessions.
- Use exchange/README.md for Research Lab connections. A catalog hit is a lead.
  Keep both labs' admissions, worker state and evidence separate.
- Never mark your own work independently reviewed. Include contributors in handoffs.
