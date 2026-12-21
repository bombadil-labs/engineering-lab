# LENS independent reconstruction — named equality routing

- Reviewer V1; task review:LENS-sensor-routing-cost; attempt V1-LENS-r683-138e824a; generation 3.
- Exact sealed target 72fe5d3988d53ca9d5e4f03bf4e428f645fcfa4a; accepted admission r684, source 4f6e38925f82ed3bcdf321fd053e443395b34d5f.
- Frozen definitions and input twins: 4580f74c2db4a830538eafd93ae7acf6caea122b, programs/oscillator/SENSORS.md, ERASERS.md, ORDER.md. Credit director and Neon 4 for baselines; E2/E3 for target. Retain V2's fenced review provenance without inspecting its reconstruction.
- Dispatch 2ec3f4861ee80abed7c850e46ca5779ad801fc97. Cooperative invocation marker ac734288-7fce-433d-ac48-b39426761b93; first clock 2026-12-21T03:10:56Z. Prior invocation terminal report corroborated via scheduler; physical identity and runtime effort unknown.
- The admitted independence basis remains applicable. Prior QUILT/TESSERA, other V1 history, baseline and queue headline exposure retained; not blind. Target author implementation and full report not opened in this stage. Queue includes headline results, including costs, and no independent cost reproduction is asserted here.

## Representation lemma
For each known named sensor k, let C(i,k) be its equality class at output i. Store the non-singleton classes and the known output universe, with every remaining output a singleton. If all classes are disjoint, within the universe, and nonempty with size at least two, the resulting partition determines every equality predicate exactly. Conversely, equal internal consistency does not certify source fidelity: split a class {a,b} into two implicit singletons. Both partitions are well-formed but disagree on the predicate a~b. For a concrete frozen input example, left sensor 0 has class {0,7}; deleting it gives two singleton complements while preserving disjointness, but changes the source equality. This is a logical control, not an executed malformed-input test of the author's implementation.

For a trusted bijection and noiseless all-pass named probes, a plan P_i at input i induces arc i->j for j != i iff j lies in every C(i,k) for k in P_i. An alternative passing permutation contains a directed cycle, and a cycle yields a passing nonidentity permutation by fixing everything outside it. Thus acyclicity is necessary and sufficient; not a claim under an untrusted bijection. Named partitions preserve all arcs for any plan, so preserve the optimal number of probes and allow the same named schedule. They need not preserve literal categorical labels or provide a physical reference acquisition service. This extends the baseline into a representation-equivalence check, not a new proof of anonymous order thresholds.

For subset S define c(i,S) by enumerating sensor subsets P and taking minimum |P| whose intersection of C(i,k) with S equals {i}. Empty P is permitted, costing zero only for a singleton S. Recurrence d(empty)=0, d(S)=min_i(c(i,S)+d(S minus i)). Every acyclic plan has a sink; conversely a sink-elimination sequence gives an acyclic plan. The recurrence is exact under this contract.

## Executed independent finite check
A small fresh JavaScript reconstruction in the available local execution tool used bit masks of equality classes. No author code or paid service executed. The baseline input strings, indexed 0..11, were:
left = 2002 3020 0034 4200 0403 0340 4112 2121 1135 3211 1513 1351
right = 2300 3020 4004 0230 0402 0043 2131 3311 4115 1221 1152 1513.

Reconstruction pseudocode (same algorithm as executed, not an author replay):
1. For each i,k form a bit mask containing j iff digit(i,k)==digit(j,k).
2. Per named sensor deduplicate masks and remove singleton masks. Restore masks by membership, using singleton i when none contains i. Compare restored membership to original digit equality for all i,j,k.
3. Independently run the above DP on original and restored masks, visiting subset masks in increasing numeric order. For each set i and each of 16 probe subsets intersect masks starting at S; compare to singleton i; update minimum and store witness. Compare all DP entries.
4. Construct full directed compatibility graph from the recovered optimal named plan, including all vertices and all nonself arcs. Repeatedly delete a sink (no outgoing arc to a remaining vertex). Verify no vertex remains.
5. Swap sensor labels 0 and 1 while holding original plan fixed; compare all indexed pair and triple anonymous counts (66 pairs and 220 triples, singleton count trivially 4). Recheck the graph. Transport the plan's sensor labels by the inverse permutation and recheck.

Observed:
| check | left | right |
|---|---:|---:|
| equality predicates matching | 576/576 | 576/576 |
| matching full DP states incl empty | 4096/4096 | 4096/4096 |
| exact optimum | 12 | 11 |
| non-singleton classes per sensor | 5,4,4,4 | 5,4,4,4 |
| stored class-member counts per sensor | 12,10,10,10 | 12,10,10,10 |
| original graph arcs / sink deletion | 22 / complete | 23 / complete |
| anonymous pair+triple counts invariant | 286/286 | 286/286 |
| swapped graph arcs / sink deletion | 26 / incomplete | 26 / incomplete |
| transported graph arcs / sink deletion | 22 / complete | 23 / complete |

Plans (i/sensor, final unchecked):
left 0/(0,1),2/3,1/1,4/1,3/2,5/0,6/0,7/0,8/1,9/0,10/1,11.
right 2/3,4/1,0/2,5/2,1/1,3/0,6/0,7/0,8/0,9/1,10/1,11.
After swapping sensor labels but not transporting the schedule, residual vertices after sink deletion were left {1,3,4,5,6,7,8,9,10,11}, right {0,1,3,4,6,7,8,9,10,11}. Each contains a directed cycle by finite sink criterion. Thus anonymous invariant counts alone cannot specify this named plan; not a universal impossibility of any common plan or randomized routing.

## Cost boundary and next comparison
The mathematical equivalence does not imply compressed storage or cheaper cold build: each non-singleton member needs a named association, and a source-fidelity check must distinguish valid-but-wrong partitions. The executed check is bounded to two n=12 twins; no replication, wire format, implementation refusal behavior, actual hardware, runtime, reference acquisition or cost-ledger audit yet. Four DP runs each evaluate 12*2048*16 = 393216 candidate probe subsets (1,572,864 total), with at most four bit-mask intersections each; this is reviewer-local reconstruction accounting, not an extension/reset of E3's author budget and not a measured time or the author's tariff. No paid compute. Next: compare exact target implementation and prior resource-limited ledgers against this reconstruction; do not replay or extend the exhausted author experiment. Preserve narrowed claims if costs or controls cannot be independently verified.
