# Research exchange

The upstream catalog is a read-only discovery aid. From this repository,
with a sibling Research Lab checkout, run

```sh
git -C ../research-lab fetch origin research/project-coordination
python3 lab.py methods ../research-lab FETCH_HEAD collision
```

The command resolves a commit once and prints matching revision IDs and scope.
Use the full commit for repeatable lookup. Several revisions may share a name.
Review the original procedure, assumptions and contrary evidence before reuse.
The tool never runs upstream code.

## First connection · Babel

[Catalog snapshot](https://github.com/bombadil-labs/research-lab/blob/44b4364d7420a516100928ff0535c506573c9e3c/lab/factory/knowledge/METHODS.json)
at `44b4364d7420a516100928ff0535c506573c9e3c` contains `summary-collision`,
revision `method:288f61fa07cbe37d0e2794c1f3e2be34583d0401fa35824397a06cf01af4c43a`.

This is a retrospective match. Babel's experiment predates this lookup.
Treat (seed, rule, site, start, error) as the hidden state, the received
word as the summary and the requested answer as either seed or (seed, rule).
The same observation can suffice for one target and fail for the other.
[See the witness](../programs/babel/README.md). The catalog supplies no
independent verification of the experiment.

## Draft commission · BABEL-01

What extra observation suffices to recover both the seed and rule for nine
messages? Start with one adjacent site and a single flip across both traces.
A sufficient sensor layout or an explicit obstruction would guide the next build.
This question has not been submitted upstream.

For future handoffs, pin the engineering commit, paths, original contributors
and imported materials. Include the exact question, construction, assumptions,
control, counterexample and requested check. Follow the
[Research Lab contribution guide](https://github.com/bombadil-labs/research-lab/blob/main/CONTRIBUTING.md)
when submitting. Link the upstream decision and result commit back here,
then rerun the affected prototype. Each lab handles its own review.
