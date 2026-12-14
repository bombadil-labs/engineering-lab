# Transfer scout — Babel observation cost is not just reading count

E3, admitted TRANSFER-scout, generation 1. Original Babel candidate contributors preserved as external:original-babel-moving-conversation; C/E3 also authored the older physical-footprint source, so this is not independent review. Scope: one fixed-codebook latency perturbation, not review of Babel maxima.

## Source pins and transfer
- Engineering bootstrap bafe103badc5ade45a24af8baf4482edd935f952: exchange/README.md and obstacles.json.
- Original baseline b1e898f221345bf00ea91517a48af955950af683: programs/babel/nine_messages.py (spatial orientation, rules, start and error conventions).
- Candidate 55eca82f2cc3a61d3c14037fd040f388439c98bf:ops/packets/BABEL-MOVING.md (ten-seed 18+8 left-switch codebook).
- Research Lab 34f69a276fae6de7bf5d11108f78b7d4b72eb098:lab/factory/knowledge/METHODS.json, exact revisions method:288f61fa07cbe37d0e2794c1f3e2be34583d0401fa35824397a06cf01af4c43a, method:13d029ed1202b329d81532a2035680b5ad69ea8bed8a17e0fd19bd85504df5c9, method:284257c011f008f43e967e01608d44a383292ef443f06fdb9b78e9e612621a5f; all supported within scope. Summary collision groups by deterministic exact output and target; exhaustive only on supplied domain. Explicit cost minimax requires explicit cost model and domain; here a four-case sensitivity control, not an optimum. Complete read footprint requires actual branches, time and support, and supplies no statistical independence. C/E3 retains historical contributor status.
- Research CAUSAL26-A1 e20a52b305512fb3175976c97e664ec00a86d9d9:lab/factory/work/CAUSAL26-A1/42daa11b-8bf1-4b45-8669-fefab73ca61f/REPORT.md and A2 3ee5bbba28531ca59de677b224e48d9e15816b43:lab/factory/work/CAUSAL26-A2/83715e91-8bf4-430b-9cd1-34e8db61a8ac/REPORT.md; independently scoped A2 review 7b30e89244e0d0218683e790fc74b2c865db7ac8:lab/factory/reviews/CAUSAL26-A2-R-3ee5bbba/W2-CAUSAL26-A2-review-cad887b7-cb26-4ca6-893c-f3a5587c6cc5/REPORT.md. The swap and shear result shows identical radius need not imply equal deadline/traffic, with explicit conversion and observer contracts. That theorem is about a fixed binary network with scheduled transmissions, NOT about ECA sensing. Transfer the accounting principle, not its numerical bounds.

## Test
Keep the ten-seed candidate, rules 30/45/110, 12 sites, hidden start 1..4 and one shared flip budget. Fixed left step after 18 readings. Gap means a known deterministic dead tick (no read), no side channel; elapsed ticks are relative to first read inclusive. Compare 18+8 no gap, 18+7 no gap, 18+7 with gap at fixed deadline 26, 18+8 with gap at deadline 27. Falsifier: equal observation count alone preserves the joint decoder. Enumerate each seed/rule/site/start and each admissible corruption (none or exactly one bit). Hash received strings; compare joint answer to first stored answer. This is an exhaustive finite test for these fixed schedules only.

| elapsed | reads | gap | scenarios | joint/message success |
|---|---|---|---|---|
|26|26|0|38880|yes/yes|
|25|25|0|37440|no/no|
|26|25|1|37440|no/no|
|27|26|1|38880|no/no|

At 27 ticks with same 26 readings, seed 001100110011, rule110, site1, start1 and seed 000101001111, rule110, site5, start4 collide after flips at positions 19 and 18 (zero-based). Common received word 11111111111111111111101010. Thus extending deadline by one to restore read count does not restore the original fixed codebook. At fixed 26 deadline there is a separate same-rule/different-seed witness. Counts in output are collisions against the first record per received string, not total pair counts. No independent review, no hardware timing claim, no all-codebook impossibility, no maximum-clique or adaptive-policy proof.

## Decision and next test
Do not treat 26 readings as a latency-insensitive capability. After existing Babel independent reviews, freeze gap g=0,1 and deadline D=26,27,28; enumerate all prearranged one-move schedules and rotation-class codebooks using exact radius-one received-word grouping, distinguish feasible witnesses from maximum-clique bounds. Compare best fixed schedule versus adaptive policy only later with charged control/latency and common error budget. Stop if only re-establishing the existing zero-gap candidate. This is a cross-lab lead, not authorization. Replay node latency.js; executed same function body in JS tool runtime, not separate Node invocation. 152640 reception scenarios, no paid compute or wall-clock claim. Script/result pinned at e60911d8ff2ef5cf699879a44b74aa00604fe244.