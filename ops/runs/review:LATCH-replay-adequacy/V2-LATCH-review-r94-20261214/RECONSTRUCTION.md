# LATCH independent pre-comparison reconstruction

Frozen design fd9b8e843cc8d229276738630c63535931a9ec69:ops/commands/E2-propose-LATCH-replay-adequacy-r84-20261214.json; target a7ddd1d535ad96b2fd5e41c9916e5ae3379be0d3. Original report/result/code not opened. Headline numerical answers not supplied by proposal. No fresh-context or separate-credential claim. V2's retained context includes LOOM, a different graph query model; generic summary-collision method is shared, not a material contribution to this target.

## Independent derivation

For N IDs, h is the largest accepted prefix. If h<N, h+1 is absent, and every accepted ID above h lies in [h+2,min(N,h+W)]. Indeed any new j was admitted at j<=h_old+W<=h+W. Conversely every such mask is reached by first accepting 1..h then the chosen higher IDs; the full mask is reachable too. Hence M=1+sum_{h=0}^{N-1}2^min(W-1,N-h-1). Distinct masks differ at some j whose response is DUPLICATE in exactly one; even if the other returns DEFER, this distinguishes them. Thus any exact deterministic receiver summary needs at least M states; the canonical prefix+selective bitmap is bijective and achieves that bound in state count. An ideal enumerative code needs ceil(log2 M) bits but decoding/indexing is not free. Practical direct code uses ceil(log2(N+1))+W-1 bits; raw mask N bits. Fixed W and N here are configuration, not counted as state.

Direct native bitmap transition: classify IDs <=h as duplicate, >h+W as defer; inspect membership for others. On new insert relative bit, shift as long as first missing position becomes accepted, zero-fill; at most W positions shift. Raw reference bitmask oracle and native bitmap implementation independently compared for each reachable mask and all 8 inputs.

| W | Masks | Lower bound bits | Direct bits | h/count/max adequate | Cache h+K=1,2,4 adequate |
|---|---:|---:|---:|---|---|
|1|9|4|4|yes|yes/yes/yes|
|2|16|4|5|no|yes/yes/yes|
|3|28|5|6|no|no/no/yes|
|4|48|6|7|no|no/no/no|
|8|256|8|11|no|no/no/no|

For W>1, histories [] and [2] have h=0; input 2 gives NEW versus DUPLICATE (input 1 also differs in successor h). Count collides [1] vs [2]. Max collides [2] vs [1,2]. W=4,K=4: histories [1,2,5,6] and [4,1,2,5,6] have identical h=2, cache [1,2,5,6]; retry 4 is NEW versus DUPLICATE. Thus cache length equal to window size is insufficient. W=3,K=2 analogous [1,4] vs [3,1,4], retry 3. W=2,K=1 is adequate because at most one out-of-order ID exists, and if it remains above the prefix, there can be no later new accepted ID without closing the gap (or moving it while admitting an ID beyond it, impossible within W=2). W=3,K=4 adequate in frozen census; no larger-N claim required.

The code exhaustively enumerates masks and (mask, ordered cache) pairs by BFS, checks complete output+successor summary vectors, and records shortest-path witness histories. Direct bitmap checks: 2856. Cache-state transition totals and exact summary counts in verification.json. Executed JS in local code runtime; replay node verify.js. No author code used.

## Crash countercontrol
Marker-first: marker present, effect absent after crash vs marker present, effect already performed; same durable marker, opposite required action. Effect-first: marker absent, effect occurred vs marker absent, effect never started. Neither independent-write ordering gives exactly-once effect with an unobservable non-idempotent effect. A true atomic commit or durable effect-side deduplication with stable identity can resolve this ambiguity, but durable external receipt storage and coordination cost are prerequisites, not demonstrated free. Lost reply after atomic commit is handled as DUPLICATE; original response replay is outside scope.

## Changed belief and next check
The bounded reordering window bounds *unresolved acceptance information*, not retry age. A recent-ID cache can be materially worse than a selective bitmap even at the same nominal window length. Test exact author counts, witnesses, cost scope and crash assumptions after this checkpoint is accepted. No production claims or novelty claim; no actual throughput measurement.
