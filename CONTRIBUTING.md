# From a hunch to a demonstration

When a capability changes, ask **If this is true, what else might be true?**
Name a constraint we used to take for granted. Which abandoned project deserves
a second look? What would get harder to see if it worked?

Use a program directory for code, evidence and a short README. Start a branch
for a new attempt and open a pull request. Keep expensive generated output out
of Git. The following roles are ways to contribute, and can span several sessions.

| Role | What to leave behind |
| --- | --- |
| Scout | Link the new capability to an obstacle and explain the proposed transfer. |
| Inventor | Describe who could do what, under which conditions, if this worked. |
| Architect | Identify the missing dependencies, comparison case and budget. |
| Engineer | Commit a replay command, inputs, environment, costs and actual observations. |
| Critic | Try a rival explanation or a hostile input. Identify the exact commit tested. |

## Brief to copy

- **Ambition** — What becomes possible, for whom?
- **Changed assumption** — What shifted? Link the evidence and state what remains conjectural.
- **Test** — What must the prototype do, against which baseline, under which limits?
- **Outcome** — Record success, failure or uncertainty, including the first counterexample.
- **Next move** — State what would change the decision to continue, revise or park.

An ambitious program may outlive many attempts. Keep the question open across
small checkpoints. A failed implementation earns a useful entry in
[obstacles.json](obstacles.json) if it names a precise constraint and a retry
condition. Give each entry a stable ID, a program directory, a scope, a reason,
searchable dependencies, a test and a state (open, revisiting or retired).
Keep retired records with the evidence that changed the decision.

Separate proposals, simulations, physical measurements and independent reviews.
Credit the original contributors and note which code, data and ideas were reused.
An independent replay should record the tested commit, environment, outcome,
discrepancies and limits. A passing test alone does not confer that status.
