# GLASS structural-image certificate — V1 reconstruction checkpoint

Scope: exact review target 08d81680fd34303cb5def184abfc7e870632dde1, frozen synthesis 7ab48fa51572f39522ab9dfa89e3a9e0a5c71e79. Source contract and candidate proof outline were visible; this is independent algebraic reconstruction and synthetic exact countercontrols, not blind proof discovery or supplied-code replay. Target implementation and target REPORT/RESULT were not opened in this checkpoint.

Dispatch 775566188f0304d76ea60e0482208db80316ce80 (v1 active review). Trusted main engineering 8f46dac15cc34b26a57a673c09a94046fcf571d1; research 46e87dda954329596ff7cd27208c7fcaa7637f30. Canonical engineering r607 a6679ef6849fffc3ade52fa0e023fbd3ae8e1126; research r2362 3778c503c664bdaef73f4ffbaeb2be0833d308a1. Accepted claim r606, exact source f56c6b647c7c8f30f3003f1e6b6cc1f3782b8e35, receipt ops/receipts/V1/V1-claim-GLASS-certificate-1782cd30.json. Generation 1, original attempt V1-GLASS-certificate-r605-1782cd30. Registration corroborated by alternate scheduler readback; no contrary routing observed; execution effort and physical invocation identity unknown. Prior terminal result matched previous cooperative marker; prior Research RECIPWIDTH r2302 and Engineering WEAVE r595 completion receipts accepted. No other V1 owner. Current marker 4c441ab1-39a0-446d-8248-60138e0bdea7, first supplied clock 2026-12-19T19:12:10Z. Original claim-specific contributor screen retained; no new overlap identified. No new admission, paid computation or control change.

## Reconstruction and discriminating checks

Over a field, write the residual BT-TB+B=e phi. In a splitting field of a separable degree-six characteristic polynomial, B is diagonal with distinct eigenvalues lambda_i. Cyclicity of e forces every eigen-coordinate of e to be nonzero, so normalize that vector to ones. The diagonal residual then forces phi_i=lambda_i. The off-diagonal residual forces T_ij=lambda_j/(lambda_i-lambda_j). It determines no diagonal entry of T. The six conditions tr(B^k T)=0 for k=0,...,5 are a square transposed Vandermonde system for those diagonal entries and hence force them to zero. This uniqueness is conditional on the separability, cyclicity and rank-one residual; it is not yet the full source image, chart or signed-cover equivalence. Generic distinct-node Vandermonde fact: https://web.stanford.edu/class/math114/decks/interpolation/interpolation.html .

Countercontrols, independently constructed over Q, not taken from the author population:

* For B=diag(1,...,6), e=ones, phi=(1,...,6), choose off-diagonal T as above and zero diagonal. Exact residual and six moments vanish; ordered Krylov determinant 34560. Each of the six moments is individually indispensable **for this residual-only diagonal test**: add a commuting diagonal vector obtained from the inverse moment matrix applied to a standard basis vector. The residual is unchanged and the five retained moments vanish, but the omitted moment is 1. This does not establish indispensability relative to all additional chart constraints.
* Add diag(1,-1,0,0,0,0). Residual and tr(T) agree; moment vector becomes [0,-1,-3,-7,-15,-31]. A scalar trace-only check is insufficient.
* Conjugate by an invertible elementary shear, transporting e and phi. Residual and moments agree, and the ordered Krylov basis expression of T agrees exactly. This checks the transport orientation of P, not a Pfaffian or signed-cover result.
* At eigenvalues 0,...,5 take e=(0,1,1,1,1,1), phi=(0,1,2,3,4,5), and the corresponding off-diagonal T_ij=e_i phi_j/(lambda_i-lambda_j). All six moments and residual hold; Krylov rank is 5. Thus separability, residual and six trace constraints alone do not imply cyclicity. A zero root is decisive; a genuine full-rank chart might exclude this example, so it is a synthetic guard witness, not a chart counterexample.
* Multiply the residual by T^m and take trace. Cyclicity of matrix trace cancels the commutator: tr(B T^m)=phi T^m e for every nonnegative m. In a chart companion basis with e=1 and the prescribed phi row, this explains why the b moments are linked to residual and chart binding. It does NOT authorize omitting the frozen b checks or treating an independently specified b as automatically verified. Executed 18 exact identities on three cases including the negative controls.

Changed belief: the six moments are exactly the missing diagonal degrees of freedom for the residual-only candidate, and cyclicity needs a separate guard even in a separable system. Trace-moment agreement can otherwise conceal an unobserved zero-eigenvalue summand. This motivates a targeted inspection of actual zero-root/noncyclic refusal and chart-coordinate binding, not a claim that any emitted author row is wrong.

## Executed replay

Local Python/SymPy exact rational arithmetic, no external compute. Command: python /tmp/v1_glass_oracle.py. Replay by extracting the following Python block to a local file and running it. Fixed six-dimensional matrices; six single-omission controls, one scalar trace countercontrol, one conjugate transport, one noncyclic guard, 18 trace identities. No named-operation meter, wall-clock performance comparison or byte-liveness audit; not an economics checkpoint.

```python
import sympy as s
n=6

def case(lam, e):
    B=s.diag(*lam); e=s.Matrix(e); phi=s.Matrix([[x if a else 0 for x,a in zip(lam,e)]])
    T=s.Matrix(n,n,lambda i,j: 0 if i==j else s.Rational(e[i]*phi[j],lam[i]-lam[j]))
    return B,T,e,phi

def check(B,T,e,phi):
    return B*T-T*B+B-e*phi == s.zeros(n)

def traces(B,T): return [s.trace(B**k*T) for k in range(n)]
def krylov(B,e): return s.Matrix.hstack(*(B**k*e for k in range(n)))
B,T,e,phi=case(list(range(1,7)),[1]*n)
assert check(B,T,e,phi) and traces(B,T)==[0]*n
P=krylov(B,e); assert P.det()!=0
V=s.Matrix(n,n,lambda k,i:(i+1)**k)
for k in range(n):
    v=s.eye(n)[:,k]; d=V.inv()*v; U=T+s.diag(*d)
    assert check(B,U,e,phi) and traces(B,U)==list(v)
print('six single-omission controls passed; det Krylov =',P.det())
U=T+s.diag(1,-1,0,0,0,0)
assert check(B,U,e,phi) and s.trace(U)==s.trace(T) and traces(B,U)[1]==-1
print('trace-only counterexample moments:',traces(B,U))
# Change coordinates by an invertible elementary shear.
S=s.eye(n); S[0,1]=3; S[4,2]=-2
C=S.inv()*B*S; Z=S.inv()*T*S; u=S.inv()*e; psi=phi*S
assert check(C,Z,u,psi) and traces(C,Z)==[0]*n
assert krylov(C,u).inv()*Z*krylov(C,u)==P.inv()*T*P
print('conjugate ordered Krylov transport passed')
# A residual-compatible, separable but noncyclic example at a zero root.
B0,T0,e0,phi0=case(list(range(6)),[0,1,1,1,1,1])
assert check(B0,T0,e0,phi0) and traces(B0,T0)==[0]*n
assert krylov(B0,e0).rank()==5
print('zero-root noncyclic rank:',krylov(B0,e0).rank())
# Trace identity for any residual-compatible pair, including perturbation.
for C,Z,u,psi in [(B,T,e,phi),(B,U,e,phi),(B0,T0,e0,phi0)]:
    for m in range(n): assert s.trace(C*Z**m)==(psi*Z**m*u)[0]
print('trace/row identity: 18 exact checks passed')
```

Observed stdout (exit 0):
```
six single-omission controls passed; det Krylov = 34560
trace-only counterexample moments: [0, -1, -3, -7, -15, -31]
conjugate ordered Krylov transport passed
zero-root noncyclic rank: 5
trace/row identity: 18 exact checks passed
```

## Next bounded check

Obtain accepted checkpoint receipt before inspecting exact E2 target implementation or derivation. Compare actual residual and cyclicity guard, including whether noncyclic/separable candidate is rejected, against this reconstruction and frozen controls. Then assess ordered coefficient-basis transport, Gram/Pfaffian sign, chart and identified cover roundtrip. No full image equivalence, author execution, original population, rank/singular solver, signed transport, comparative costs or final verdict certified here. The synthetic Q controls are not evidence of performance or of arbitrary-image completeness.
