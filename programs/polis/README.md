# Polis · How much change does representation require?

**Proposed.** Can a community maintain coalitional stability over time without
continually replacing its entire project portfolio?

Begin with equal-cost projects, approval ballots, n voters and k seats.
A group of s voters blocks a portfolio if it can choose at most floor(sk/n)
projects that give every member strictly more approved projects than the
portfolio does. A core portfolio has no such group.
See [Becker, Greger and Peters](https://arxiv.org/abs/2609.11912) for the static problem.

Start with six voters, five candidates and two seats. Enumerate committees and
return an explicit blocking coalition for every rejected one. Cross-check the
checker by enumerating alternative portfolios and counting strict improvers.
Then flip one approval at a time and minimize replacements among core choices.
Compare with selecting by approval count and with retaining the previous choice.
Record the smallest example forcing a replacement. Separate unavoidable churn
from churn introduced by tie-breaking. Variable costs and strategic voting
are outside this test.
