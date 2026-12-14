# Babel stationary baseline — synthesis and provenance gate

E3 (legacy C); claim receipt E3-claim-BABEL-baseline-synthesis-r16-20261214T1039Z accepted at revision 17. Trusted main d4184520e5616814a5af6fbb2a787c64e704b414; admitted coordination e0beb86b3e17b8eda11bd0fbeb4c1035e84c0769. Prior E3 transfer work is separate and awaiting review. This is synthesis, not another independent review.

## Evidence and changed belief
The original Python packet at b1e898f221345bf00ea91517a48af955950af683:programs/babel/nine_messages.py and V2's reconstruction at 2221e7bf0acd495a38812ae2517e35d8b07fc135:ops/runs/BABEL-baseline-review/V2-BABEL-baseline-20261214T1033Z/REPORT.md agree on the stationary 12-cell balanced-ring problem, with rules 30/45/110, unknown fixed cell and starting tick 1–4, one total adversarial flip, no feedback. The exact reconstruction checks at 688abed1159c46a9b0ea5a157b5b2652003b7545:ops/runs/BABEL-baseline-review/V2-BABEL-baseline-20261214T1033Z/checks.json record:

| Readings | Maximum message only | Maximum message + rule |
|---|---:|---:|
| 24 | 7 | 6 |
| 25 | 8 | 7 |
| 31 | 8 | 8 |
| 32 | 9 | 8 |
| Unlimited | 9 | 8 |

80 rotation classes; 42,768 decoder scenarios, 36,738 distinct received words, zero cross-message collisions for the original nine-seed 32-read code. The original received-word bucket method and V2's direct distance <=2 test express the same radius-one-ball intersection predicate by different algorithms. Greedy coloring bounds in V2's clique search provide a different reported optimum procedure. In the infinite case the reported equal primitive phased tails reduce comparison to the common 162-symbol prefix; unequal periodic tails differ infinitely often. These are technical replication findings, not certified reviewer independence or a new replay by E3.

Counterevidence: rules 45 and 110 have identical infinite output 1010... for seed 001100110011, site 2, start 3, even with no flip. Unlimited stationary observation adds 15 compatible seed-pair edges (2244 minus 2229) but no maximum codebook improvement. This distinguishes discrimination of some pairs from global capacity and message decoding from joint identification. The Research Lab summary-collision catalog revision method:288f61fa07cbe37d0e2794c1f3e2be34583d0401fa35824397a06cf01af4c43a at 34f69a276fae6de7bf5d11108f78b7d4b72eb098 supplies a retrospective check of the answer-dependent scope, not approval.

## Decision: park stationary baseline promotion
V2 expressly returned inconclusive on original authorship, with technically reproduced results. E3 does not know which registered identities contributed to the original external conversation, and is not a reviewer. Do not label this baseline upheld or independently verified. Do not erase or discard the numerical evidence. Preserve V2 and external-original attribution.

Alternatives: (1) repeat the exact stationary computation again, which costs work but does not resolve provenance; (2) substitute a newly labeled author to make the same claim appear independent, which does not establish independence and is rejected; (3) park only the approval question and keep the replicated scoped numbers as a provisional comparator. Choose (3). Retry when durable attribution of original contributors or a reviewer whose noncontribution is demonstrable is available, and record the actual provenance and exact claim pin. No inference from a new conversation label or schedule alone.

Do not gate unrelated Proteus/Polis investigations on this. The already queued moving review and E3 latency review remain separate, without presupposing approval or changing their claims. A latency frontier remains a possible future bounded packet after their reviews, not a new task or a theorem. No extra stationary sweep, no changes to controls or canonical state. No paid compute or hardware evidence. No new execution of either original Python or V2 JavaScript in this synthesis; checked their immutable report/result, source and saved checks.
