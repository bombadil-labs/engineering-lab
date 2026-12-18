# When can two partial observers certify a prediction?

**Director working note.** This is a finite combinatorial claim under an explicit bijection promise. No independent lab admission or novelty claim.

A model predicts a bijection from inputs to a known set of distinct pairs. Two observers can check predictions. One can verify only the first coordinate, the other only the second. Count one local equality check at one input as one probe. How many successful checks certify the **entire** proposed assignment against an arbitrary permutation?

Relabel inputs by their proposed pairs. The proposal is now the identity. A failed check refutes it. We study the all-pass path, which also covers adaptive verification of a fixed proposal. Finding the true assignment after a failure is a different problem.

## A four-cell warning

Suppose the proposed pairs are 00, 01, 10, 11. Ask the row observer about 00 and 11 and the column observer about 01 and 10. Each row and column has exactly one opportunity for movement. Yet the cycle 00 → 01 → 11 → 10 → 00 passes all four checks.

Instead, fully check 11. Check the row of 10 and the column of 01. Leave 00 unchecked. Now 11 is taken, so 10 and 01 each have only one destination. The last pair follows by exclusion. Same budget, opposite conclusion.

## Exact criterion

Draw a bipartite graph G with a vertex for each used row and each used column. The E edges are the allowed pairs, V counts incident vertices and c counts connected components. Assume E > 0. Each omitted column check at (r,s) draws an arrow from row r to column s. Each omitted row check draws the reverse arrow. Both arrows on an edge mean a completely unchecked input.

A plan certifies the proposal exactly when all three conditions hold.

1. Each vertex has at most one outgoing arrow. Two allow a swap within that vertex's row or column.
2. There is no directed cycle of length four or more. In such a cycle each input can take the preceding edge, which shares the checked coordinate.
3. There is at most one double arrow across the whole graph. Two unchecked inputs could swap even in different components.

For sufficiency, fully checked edges are fixed. Among the remaining arrows, a vertex with no incoming arrow and one outgoing arrow has only one still-available incident edge. Its partially checked input must stay on that edge. Remove it and repeat. When no such vertex remains, all residual nonisolated vertices have indegree and outdegree one, by summing degrees. Only a single double arrow can survive, and its input takes the final unused pair. This also gives a constructive verifier. [audit.py](audit.py) returns an explicit alternative whenever the conditions fail.

## Minimum and multiplicity

The minimum is **2E − V + c − 1** probes. Each component has at most as many omissions as vertices. Equality forces a directed cycle, so at most one component can attain equality. Every other component must lose at least one omission. For attainment, choose a spanning tree in every component. Orient each tree toward a root and make one root point back along a tree edge in exactly one component. Each resulting arrow omits one check. A single isolated edge needs zero checks when it is the whole support.

On a connected support, every optimal omission pattern is a spanning tree with one distinguished edge. All arrows point toward this doubled edge. Indeed, every vertex has one outgoing arrow and every path ends at the unique double arrow. The underlying selected edges are connected and number V−1. Conversely each such tree and choice of edge specifies exactly one optimal plan.

For a full m by m square this gives 2m(m−1) probes. There are m^(2m) ways to omit exactly one check per vertex. By the matrix-tree theorem, the complete bipartite graph has m^(2m−2) spanning trees (its Laplacian has nonzero eigenvalues 2m once and m with multiplicity 2m−2). Thus only (2m−1)/m² of these locally admissible plans certify the prediction. This fraction assumes uniform independent choices, not an empirical rate of observer error.

The direct permutation oracle in [audit.py](audit.py) gives 12 optimal plans on 2×2, 48 on 2×3 and 405 on 3×3. For 3×3 this checks all 9! permutations. Arrow enumeration gives 28,672 out of 65,536 local plans on 4×4.

## Boundaries

The pair labels must jointly identify the outputs. The support, proposed bijection and global one-to-one promise are trusted. With unrestricted many-to-one maps on a full square of side at least two, every omitted probe permits changing that one coordinate alone. Every check is then necessary. The argument concerns exact noiseless observations with no cost for routing, communication or obtaining the proposal.

## Verification record

A separate Neon 4 reviewer checked the proof and implementation at [10027e9](https://github.com/bombadil-labs/engineering-lab/commit/10027e938b692726aeb4cc4a2610b3c5a6bfbcff), including sparse disconnected supports. The reviewer found no mathematical counterexample and flagged duplicate inputs, container handling and incomplete CLI coverage. The director normalized inputs and added direct oracle runs. Replay with `python3 -m programs.oscillator.audit` at the repository root. This technical review predates the fixes and excludes the [additional sensors](SENSORS.md) and [eraser experiment](ERASERS.md).
