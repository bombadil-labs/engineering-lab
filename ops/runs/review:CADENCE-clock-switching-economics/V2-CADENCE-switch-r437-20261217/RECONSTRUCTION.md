# V2 staged reconstruction — CADENCE clock-switching economics

Exact review target: `937fc49d4a6df1deb8a101a01fe954599bc74af5`.
Task: `review:CADENCE-clock-switching-economics`; attempt `V2-CADENCE-switch-r437-20261217`; generation 1. Accepted claim receipt `V2-claim-CADENCE-switch-r437-20261217`, engineering r438, canonical commit `d3b84134c22ff9b0e068d7628af86bbe107bbad4`. Trusted main engineering `f31a654414f57c1e18659fa218fbfc64c67af429`, research `45e1960f2f89bdd48ad5c1b8ac7c2547f067f6f0`; Research r2318 `f131fa56fa96099fd21c025bf884d42620a627fe`. Invocation correlation `f92eb640-d4e2-4102-8d41-1ad12809edbb`, first recorded clock 2026-12-17T16:31:40Z, not a physical scheduler ID.

## Scope, provenance, and exposure

Source definitions: original E2 proposal `5e70f1d9cc30436695d679e9e05fc777a24f6846` at ops/commands/E2-propose-CADENCE-fixed-readout-clock-r337-20261216.json; exact continuation frozen by E1 synthesis `5fef04250855cab6b432f75e75b086746038e208` (canonical scope). Earlier E3 result `f566d8eb4415aa4fdd3b50b01318b723fc81931f`, V3 review `f2b76fbfd187c08a160f9ef5042bac0c9095f036`, Research W1 proof `7fc056f69568bff9a42f2cc824f6186c34a2d3d9`, CURATOR method definition `b50ccff952b8e854c670a2a951e7d3225da4a151`, separately granted CLOCKLSTM visitor correction `27f557b42971f63ca35dc90ff5ad25b86c37ee19`. Exact result/synthesis lineage metadata agrees: CURATOR,E1,E2,E3,V1,V3,VISITOR-clocklstm26-20261213-81b463,W1,W2. Neither V2 nor its legacy D aliases nor known material contributions in retained context appear. No fresh-context claim. Before reconstruction I read scope, original proposal, selected result provenance fields including resource cost and director routing, NOT the target report, implementation, ledger, author derivation or review derivation. Scope exposes the intended G correction and scalar threshold headlines; this is independent algebra/implementation, not blinded rediscovery.

## Reconstruction

Use state x=(h,c), D invertible diagonal, fine step M=[[I+DB,DF],[B,F]]. For stride k put N=M^k=[[P,Q],[R,S]]. In this checkpoint assume N invertible and prospective output step J=Dprime invertible. Let L0=[I,0]. A fixed-h transformation H into coordinates (h,z) must make z at the next step equal J^-1(h_next-h). Since N invertible, its lower rows are forced:
H=[L0; J^-1 L0(I-N^-1)].

When Q invertible eliminate c from h_next=P h+Q c. The two-step recurrence is h_nextnext=T h_next-E h with T=P+Q S Q^-1 and E=Q S Q^-1 P-Q R. N invertible implies E invertible: rearrange block columns of N and eliminate Q; the other pivot is R-S Q^-1 P=-Q^-1 E. Hence
H=[I,0; J^-1(I-E^-1(T-P)), J^-1 E^-1 Q].
Its lower-right block is invertible. The new first-order map is K=[[I+JA,JG],[A,G]] with A=J^-1(T-E-I), G=J^-1 E J. In fact h_next=T h-E(h-Jz), hence z_next=Ah+Gz. So HN=KH exactly. Conversely if N invertible and such an invertible h-preserving H exists, K invertible forces G invertible (det K=det G), and comparing upper-right blocks in HN=KH gives Q=JG H_lower_right, hence Q invertible. This proves the rank obstruction only under the stated invertible assumptions; singular N requires separate analysis. Diagonal J preserves whether E is diagonal. Thus native diagonal retention iff E diagonal in this regime; enlarged full-linear retention otherwise. In a mixed schedule the unique change from coordinates H_old to H_new is H_new H_old^-1. For fallback decode first to original coordinates and apply fine steps; reconstruct after final block before claiming full-state equality. Do not count a cached state or cached output as cached coefficients.

## Exact independent local control

I chose one of the frozen generated m=2, coupled B/mixed F fixtures, not a statistically representative cohort. D=I/2, B=[[-1/2,1/8],[1/8,-1/2]], F=diag(1/2,1/3). For J=I/2 and diag(1/2,1/3), all six (J,k) for k=1,2,4 invertible Q, H and N, verified HN=KH, H^-1H=I, fixed h rows, equality of independent recurrence and inverse formulas. For four schedules [1,2], [2,4], [4,1,2,4], [2]*7, crossed with three J-index schedules (all zero, all one, alternating 0/1; retain duplicates), six initial states (zero, four basis, all ones), tested 270 exact block comparisons of h and reconstructed original state and direct triangular conversion vs decode/encode. No mismatch. This includes supplemental switch patterns, not a replay of the full frozen author cohort.

Contrary control G=E: valid for uniform J and for k=1 with nonuniform J (diagonal E); fails exact conjugacy at k=2,4 with nonuniform J. For k=2, nonuniform J, independently obtained G=[[519/2074,-20/9333],[13/2074,2071/18666]]. Native-only G diagonal is thus ineligible for the two larger strides in this fixture. A Q=0 invertible identity step cannot satisfy the rank condition (analytical control, not an executed separate fixture). First local test invocation stopped on my own incorrectly parenthesized recurrence-form expression (accidentally multiplied the right block by J^-1 twice); corrected parenthesization and reran, no unexplained discrepancy. No change to target.

For the coefficient-agnostic scalar model, a dense powered 2x2 application costs 4 mul+2 add=6, native cell-first costs 3 mul+2 add=5, generic nonidentity h-preserving scalar conversion costs 2 mul+1 add=3. Even a one-operation saving per compiled block can lose to switching and setup; a warm cache of matrices removes construction, not state conversions. These are model counts only and not a claim about actual target ledger or threshold. No physical timing, heap, bit-complexity, global optimality or nonlinear extension. Target resource metadata states exhausted 10M named-operation budget; do not infer completion of full frozen population.

Replay: local Python/SymPy exact rationals; command `python /tmp/v2_cadence.py` was executed twice (first assertion failure as disclosed, second success). Corrected source below; this checkpoint embeds the replay, not a claim that the temporary filesystem survives. 276 combined conjugacy-fixture and trajectory block comparisons; actual primitive-op meter not instrumented; bounded local execution only, no paid compute.

```python
import sympy as s
R=s.Rational
I=s.eye(2); Z=s.zeros(2)
D=I/2; B=s.Matrix([[-R(1,2),R(1,8)],[R(1,8),-R(1,2)]])
F=s.diag(R(1,2),R(1,3)); M=(I+D*B).row_join(D*F).col_join(B.row_join(F))
Ds=[D,s.diag(R(1,2),R(1,3))]
Cs={}; checks=0; negatives=[]
for di,J in enumerate(Ds):
 for k in (1,2,4):
  N=M**k; P,Q=N[:2,:2],N[:2,2:]; V,S=N[2:,:2],N[2:,2:]
  assert Q.det()!=0 and N.det()!=0
  T=P+Q*S*Q.inv(); E=Q*S*Q.inv()*P-Q*V
  A=J.inv()*(T-E-I); G=J.inv()*E*J
  H=I.row_join(Z).col_join(J.inv()*((I.row_join(Z))-(N.inv())[:2,:]))
  L=(I+J*A).row_join(J*G).col_join(A.row_join(G))
  assert H.det()!=0 and H*N==L*H and H[:2,:]==I.row_join(Z)
  assert H.inv()*H==s.eye(4)
  assert H[2:,:]==J.inv()*(I-E.inv()*(T-P)).row_join(E.inv()*Q)
  bad=(I+J*A).row_join(J*E).col_join(A.row_join(E))
  negatives.append((di,k,E.is_diagonal(),bad*H==H*N))
  Cs[di,k]=(H,L);checks+=1
for sched in [[1,2],[2,4],[4,1,2,4],[2]*7]:
 for pattern in [[0]*len(sched),[1]*len(sched),[i%2 for i in range(len(sched))]]:
  for x in [s.zeros(4,1),*list(s.eye(4).columnspace()),s.ones(4,1)]:
   y=x; orig=x; prev=s.eye(4)
   for di,k in zip(pattern,sched):
    H,L=Cs[di,k]; conv=H*prev.inv(); assert conv*y==H*(prev.inv()*y)
    y=L*conv*y;orig=M**k*orig
    assert y[:2,:]==orig[:2,:] and H.inv()*y==orig
    prev=H;checks+=1
print(checks,negatives)
```

## Changed belief and next test

The key invariant is forced by the backward step on invertible N; changing the fixed readout gauge changes G by similarity, not by copying E. Exact transport succeeds even with changing gauges in this small control, but the conversion term defeats any blanket inference from algebraic feasibility to cheap exercise. Next wake under same admitted attempt: read the immutable target report and ledger, independently derive the scalar k=2 and mixed [1,2] amortization thresholds with full preparation/transition conventions, inspect singular/rank controls and author guard/partial cursor, compare representative ledger rows and explicitly preserve incomplete cohort. No final verdict yet. This checkpoint is intentionally pre-target-derivation; no review completion requested.
