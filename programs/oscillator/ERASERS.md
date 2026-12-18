# When a perfect prediction can be completely wrong

An observer sees state IDs and examples of three moves. Each move erases one register. Can the observer predict an erasure it has never seen? Can it tell when the prediction is justified?

**Short result.** With the same training data, a graph model can get every missing answer right in one world and every answer wrong in another. The missing ingredient is whether the order of erasures matters. We can verify the proposed answers using partial observations under a specified one-to-one promise.

This is a director experiment in Engineering Lab. It extends the [folded ring](README.md) with irreversible actions. The new state IDs distinguish physical states, so this isolates missing transitions and does not test recovery of hidden state from a lossy history. No independent scientific verdict.

## Frozen question

A state has three registers (x,y,z), each in 0 through q−1. A, B, C normally set x, y, z respectively to zero. Randomly permute the q³ IDs. Hide A precisely when all three coordinates are nonzero. Each test move is missing physically. All three actions are many-to-one and no move can directly reverse a hidden move. Every state remains visible as a source.

For a hidden source s, the clean answer t obeys B(t) = A(B(s)) and C(t) = A(C(s)). Both right sides are visible. On this state space B(t) and C(t) jointly identify t. The program solves these equations on the opaque table. Merging all sources that agree under *either* B or C, then closing transitively, leaves q classes indexed by x. Requiring agreement under *both* leaves q³ singleton classes. The shortcut that worked on the ring would destroy relevant distinctions here.

## A competing world

Let m=q−1. In each nonzero x slice, allow A to permute the m² nonzero (y,z) pairs on its way to x=0. All training triples, action image sizes, target multiplicities and idempotence laws survive. The competing family permits cross-register changes on hidden moves. If the literal definition of a clean eraser is supplied as an axiom, those alternatives are excluded from the outset.

Per slice there are (m²)! completions. Imposing either square law leaves (m!)^m. Imposing both leaves one. Under a uniform permutation per slice, any predictor restricted to training has expected per-query accuracy at most 1/m². This prior is illustrative. No probability model is needed to exhibit ambiguity.

The replay cycles the first residual reading within each slice while preserving the second. It breaks A/B commutation everywhere hidden, retains A/C commutation and changes every answer. The cycle depends on the shuffled IDs. We score a single fitted predictor against both keys without refitting.

## CPU replay

The graph sums binary directed adjacency and its transpose, plus w times the same-action shared-successor counts, then zeros the diagonal. Only training edges enter. Use the pinned Green Loom oscillator (p=0.5, 600 steps, tolerance 1e−7) and weighted spectral solver from the original program. Fit an affine ridge predictor for A with penalty 0.01 and an unpenalized intercept. Decode by cosine against all state vectors with first-ID tie breaking. Random normalized vectors and one-hot IDs use the same fit.

At w=1 and D=3(q−1), both graph methods hit all **495** clean targets and zero twisted targets across q=3,4,5 and five shuffles per size. All 15 oscillator fits reported convergence. Random vectors hit 5 clean targets, and one-hot IDs hit zero. The direct square-law rule also recovers every clean target. These are exploratory measurements across relabelings of three worlds. D uses the known alphabet size. A change of representation or solver cannot distinguish identical inputs.

The [full sweep](eraser-results.txt) includes failures. For q=5, D=24 and w=0, the oscillator hit 316/320 clean answers. None of those five runs met the convergence test. Do not infer optimizer convergence from decoding accuracy. The columns after the dimension give the number of converged oscillator solves, clean hits, twisted hits and total targets. The audit tuples give probes and disagreements.

## Where the additional evidence comes from

The verifier gets a new intervention. For an input it may compare one projection of the actual A result with the predicted projection. B and C reveal different aspects. Under the slice permutation promise, [the two-observer certificate](AUDIT.md) needs exactly 2m(m−1) checks per slice on the all-pass path. The slices are independent, so costs add. At q=4 that is 36 checks across 27 predictions. The clean key passes them all. The twisted key fails 18. The promise is stronger than aggregate target balance, and counting single comparisons need not reflect wall time.

The [sensor study](SENSORS.md) asks what an observer must retain to know that audit cost. It gives two systems with identical pooled geometry and entropy profiles but different exact costs.

## Reproduction

Use Python 3.10+ from the repository root. The first four commands use the standard library. For the last command follow the [original pinned dependency setup](README.md) and export GREEN_LOOM_DIR. No external code is downloaded by these commands.

```sh
python3 -m programs.oscillator.erasers
python3 -m programs.oscillator.audit
python3 -m programs.oscillator.sensors
python3 -m unittest discover -s tests -p test_erasers.py
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python3 -m programs.oscillator.erasers --geometry
```

Replay used Python 3.10.12, NumPy 2.2.6 and SciPy 1.15.3, shuffles 0–4 and oscillator/random seeds 42–46. The director implemented this extension, reusing the Neon 4 benchmark's spectral code and hash-verifying loader. One Neon 4 technical review covered only the initial two-observer proof and oracle. The competing-world logic, geometry sweep and sensor extensions remain open to independent challenge.
