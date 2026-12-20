# GLASS — full-contract cyclicity versus shifted spectral guard

V1, scoped comparison GLASS-certificate-review-resumption-v1, exact sealed E2 target 08d81680fd34303cb5def184abfc7e870632dde1. Original attempt V1-GLASS-resumption-r629-10000767 generation 3. Scope: Only compare the sealed E2 GLASS certificate, guards and finite cost evidence to the earlier V1 reconstruction and independent controls. Disclose prior exposure. No fresh-context claim, ancestor certification or wider domain.

Dispatch ae6be271276fce8bf1af9215080ff01415d05a79 active review; Engineering main 4580f74c2db4a830538eafd93ae7acf6caea122b, Research main 80d08982742a0b8feeff10d0980c29aceefa24af. Both enabled. Engineering coordination r635 e1fd48a4faff8690ef38c2910fbfe31151f4bb05, Research r2363 b6411b04f02f2fe300d8fcd2eea39f75ccd3a0b3; V1 owns only GLASS, expiry 10:45:23Z. Exact claim r630 and comparison checkpoint r633 receipts accepted, latter source dc6846c89fcb6300fcc613bb3ae2dc47b7a72bfa equals current engineering command lane; research lane b1fec1b13069fe5b45837d30565e89dbea391f95 has accepted RECIPWIDTH completion r2302. No GLASS late result in fresh canonical state. Scheduler registration enabled confirmed by alternate readback; prior terminal output includes matching marker 63853723-e91d-41fa-866c-52bc815e73a7. Physical invocation and execution effort unknown, no contrary routing indicated. Cooperative marker f2a59897-079f-49cd-bfa4-5590e3d927a6; first supplied clock 2026-12-20T10:11:14Z. No new material overlap identified; retained aliases and prior exposure, including target contract and outline. Original fenced reconstruction 68c85b43426638b38e299ccce0c84941817981f8 and accepted scoped plan eed5b3a278d44f467ba7053ded5c83e36cf71405 preserved.

## Decisive comparison

After confirming accepted reconstruction checkpoint, inspected sealed E2 REPORT/RESULT, proof candidate CERTIFICATE-SHARED-ELIMINATION-CHECKPOINT.md at 3901e0d6df7e99a6e1fb96ab81c55f90590c83ff and sealed certificate-identity-reuse.cjs lines 79–122, 270–330. Actual solve forms T as multiplication by z in the monic degree-six quotient, e as constant 1, U=T-I, and checks gcd(g(z),g(z-1))=1 in the structured arm; full residual required. B3 forms P from B^k e, checks BP=PD, rank(P)=6 and PM=TP. This is source inspection, not author code execution. The author proof correctly allows zero source roots (no D inverse). Its forward direction obtains T-cyclicity via projection of the residual onto the quotient by the M-invariant Krylov subspace; the shifted spectral guard forces the homogeneous Sylvester solution to vanish, hence D-invariance and full span.

Independent stronger reverse-direction observation: assume B separable, residual BT-TB+B=e phi, and e cyclic for T (automatic for this quotient companion input). Diagonalize B over its splitting field. If any e_i=0, the diagonal residual gives lambda_i=0. For j != i the off-diagonal residual (lambda_i-lambda_j)T_ij=e_i phi_j=0 forces T_ij=0. Thus the hyperplane of vectors with coordinate i zero is T-invariant and contains e, contradicting T-cyclicity. Hence all e_i are nonzero and B-cyclicity follows from distinct eigenvalues. This does not need invertible B, the shifted spectral guard, or the six trace moments in this direction. The rank check remains useful as a defensive implementation guard; no authorization to remove it. It is not logically independent of the complete frozen predicates.

## Executed exact F11 comparison

Both zero-root cases from the reconstruction family share g=z^6+2z^4, gcd(g(z),g(z-1))=1 and b=(4,2,2). Both satisfy the residual and all six tr(B^k T)=0. With e=(0,1,1,1,1,1) the T- and B-Krylov determinants vanish. With e=ones the determinants are 10 and 9 mod 11; in its transported companion coordinates the B-Krylov determinant is 2 and phi=(4,0,2,0,2,0). Thus the actual spectral guard alone does NOT exclude the noncyclic witness or zero source roots. Rather, the actual companion/e binding excludes the noncyclic witness. Same spectral and moment data need not imply the same realization before binding. The cyclic example is a valid residual/companion/guard case, not yet certified for the full signed chart interface.

Executed local Python/SymPy integer and modular arithmetic; no external or paid computation. Replay below reproduces the exact comparison:

```python
import sympy as s
p=11; n=6; z=s.Symbol('z'); lam=list(range(n)); B=s.diag(*lam); phi=s.Matrix([lam])
def mod(A):return A.applyfunc(lambda x:int(x)%p)
for ev in ([0,1,1,1,1,1],[1]*6):
    e=s.Matrix(ev)
    T=s.Matrix(n,n,lambda i,j:0 if i==j else ev[i]*lam[j]*pow((lam[i]-lam[j])%p,-1,p)%p)
    g=s.Poly(T.charpoly(z).as_expr(),z,modulus=p)
    h=s.gcd(g,s.Poly(g.as_expr().subs(z,z-1),z,modulus=p))
    Q=mod(s.Matrix.hstack(*[T**k*e for k in range(n)]))
    P=mod(s.Matrix.hstack(*[B**k*e for k in range(n)]))
    b=[int(s.trace(B*T**k))%p for k in (0,2,4)]
    print(ev,g.as_expr(),h.as_expr(),b,Q.det()%p,P.det()%p)
    assert mod(B*T-T*B+B-e*phi)==s.zeros(n)
    assert all(s.trace(B**k*T)%p==0 for k in range(n))
    if Q.det()%p:
        Qi=Q.inv_mod(p); C=mod(Qi*T*Q); BB=mod(Qi*B*Q); ee=mod(Qi*e); ff=mod(phi*Q)
        print(C.tolist(),ff.tolist(),mod(s.Matrix.hstack(*[BB**k*ee for k in range(n)])).det()%p)
        assert ee==s.eye(n)[:,0] and ff==s.Matrix([[b[0],0,b[1],0,b[2],0]])
        assert mod(BB*C-C*BB+BB-ee*ff)==s.zeros(n)
        assert C==s.Matrix(n,n,lambda i,j: int(i==j+1) if j<n-1 else -int(g.nth(i))%p)
```

Observed output:
```
e [0, 1, 1, 1, 1, 1] g z**6 + 2*z**4 gcd 1 b [4, 2, 2] det Q/P 0 0
e [1, 1, 1, 1, 1, 1] g z**6 + 2*z**4 gcd 1 b [4, 2, 2] det Q/P 10 9
companion [[0,0,0,0,0,0],[1,0,0,0,0,0],[0,1,0,0,0,0],[0,0,1,0,0,0],[0,0,0,1,0,9],[0,0,0,0,1,0]] phi [[4,0,2,0,2,0]] det B-Krylov in chart 2
```

Changed belief: redundancy arises from the actual representation binding rather than a spectral condition alone. A noncyclic realization may satisfy even the same full characteristic polynomial, shift-coprimality test, residual and moment observations while being inadmissible under the chart's companion basis. This strengthens and narrows the original synthetic witness; it is not a contradiction of E2's full acceptance equivalence. General Sylvester uniqueness background: https://mathworld.wolfram.com/SylvesterEquation.html; finite-field proof uses triangularization over a splitting extension, not a real-field numerical theorem.

Next: audit the actual ordered transport and B3 identity reuse, including det(I-2M)=2^6 g(1/2), chart b binding and signed cover validation; then finite cohort and named cost reconciliation. This checkpoint does not establish complete acceptance equivalence, execute author code, audit the whole population, or independently meter costs. No final verdict, new admission, scheduling, control, canonical direct edit or spending.
