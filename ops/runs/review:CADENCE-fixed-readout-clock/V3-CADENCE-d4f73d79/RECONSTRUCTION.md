# CADENCE independent reconstruction

V3, original attempt V3-CADENCE-d4f73d79, generation 1. Engineering review review:CADENCE-fixed-readout-clock, target f566d8eb4415aa4fdd3b50b01318b723fc81931f, admitted at revision 377. This is a staged checkpoint. The terminal implementation and cost audit remain open.

## Sources and scope

E2 froze the engineering design at 5e70f1d9cc30436695d679e9e05fc777a24f6846. W1's upstream linearization and controls at 7fc056f69568bff9a42f2cc824f6186c34a2d3d9 and the CLOCKLSTM visitor's correction at 27f557b42971f63ca35dc90ff5ad25b86c37ee19 disclose both the proposed algebra and expected two-step obstructions. The corrected method definition is pinned at b50ccff952b8e854c670a2a951e7d3225da4a151. I inspected the target attribution and source pins before this check. E3 implemented the prototype. The inherited W2, CURATOR and V1 credit is preserved. V3 and its historical VISITOR-pilot-01 identity contributed no adopted clock design, proof, fixtures or cost model. The admitted claim documents this check. The following calculation uses the original matrices and target interface. I have not used the submitted engineering compiler, report or cost ledger as an oracle.

## Consecutive observations

Let L select the observed h rows and N be a block of k native steps. Stack L above LN to form T. When T is invertible, the next observation in consecutive-observation coordinates is the row operator LN² T⁻¹. Partition it as [−E, A]. This gives the unique recurrence on all initial states. For invertible N the cell-first update forces the transformed cell to equal the output increment from its predecessor, scaled by D′⁻¹. Stack L above D′⁻¹(L−LN⁻¹) to get H. I conjugated N directly by H, then tested the resulting four blocks against the claimed form. If T is singular, some state direction is invisible to two observations. A same-size invertible cell-first realization with invertible output step and invertible retention has full consecutive-observation rank, ruling out that realization. Direct repeated updates still apply.

For the damped scalar control all five strides admit native retention. The alias scalar loses rank at all four even strides. For the original coupled two-cell control, stride 1 admits native diagonal retention; strides 2, 4, 8 and 16 require cross-cell retention in this interface. At stride 2 the off-diagonal coefficients under a uniform output step are −5/771 and 13/1542. For D′ = diag(1/2,1/3) they become −10/2313 and 13/1028. Reusing E unchanged would give the wrong lower block.

## A discriminating mixed-clock control

For the sequence [1,2,4,8,16], I propagated all four basis states as matrix columns under each of the two output-step choices. At each block the converted trajectory matched both observed h coordinates and the decoded full fine-step state exactly. Omitting the coordinate change H_next H_prev⁻¹ failed on transition 1→2: for the initial first cell basis vector, the first observed coordinate differed by −129/1028. This shows why a mixed-clock cost comparison must include either a coordinate change or equivalent decoding and re-encoding. It does not yet establish how much the prototype spends on it.

## Executed exact check

Python with SymPy exact rational matrices, local compute only.

```python
from sympy import Matrix, Rational as R, eye, zeros, diag

def compiler(M, k, D):
    n = D.rows
    L = eye(n).row_join(zeros(n))
    N = M**k
    T = L.col_join(L*N)
    if T.rank() < 2*n:
        return None
    # Independent identification from three consecutive observations.
    C = L*N*N*T.inv()
    E, A = -C[:, :n], C[:, n:]
    H = L.col_join(D.inv()*(L-L*N.inv()))
    J = H*N*H.inv()
    B, G = J[n:, :n], J[n:, n:]
    assert G == D.inv()*E*D
    assert B == D.inv()*(A-eye(n)-E)
    assert J == (eye(n)+D*B).row_join(D*G).col_join(B.row_join(G))
    assert L*H == L and H*N == J*H
    return H, J, E, G

def fine(B,F):
    n=F.rows
    D=eye(n)/2
    return (eye(n)+D*B).row_join(D*F).col_join(B.row_join(F))

def native(E):
    return E.is_diagonal() and all(0<e<1 for e in E.diagonal())

for name,b in [('damped',R(-1,2)),('alias',-3)]:
    M=fine(Matrix([[b]]),eye(1)/2)
    print(name,[('singular' if (v:=compiler(M,k,eye(1)/2)) is None else str(v[2][0])) for k in [1,2,4,8,16]])
F=diag(R(1,2),R(1,3))
B=Matrix([[R(-1,2),R(1,4)],[R(1,4),R(-1,2)]])
M=fine(B,F)
L=eye(2).row_join(zeros(2))
for D in [eye(2)/2,F]:
    v=[compiler(M,k,D) for k in [1,2,4,8,16]]
    print('native eligibility', [bool(native(z[2])) for z in v])
    H,J,E,G=v[1]
    print('G12,G21',G[0,1],G[1,0],'G=E',G==E)
    z=eye(4); good=v[0][0]; bad=good
    prev=v[0][0]; goodsteps=0; first=None
    for k,(H,J,E,G) in zip([1,2,4,8,16],v):
        z=M**k*z
        good=J*H*prev.inv()*good
        bad=J*bad
        assert L*good==L*z and H.inv()*good==z
        if first is None and L*(bad-z)!=zeros(2,4):
            diff=L*(bad-z)
            i,j=next((i,j) for i in range(diff.rows) for j in range(diff.cols) if diff[i,j]!=0)
            first=(k,i,j,str(diff[i,j]))
        prev=H;goodsteps+=1
    print('basis-wide schedule comparisons',goodsteps,'first unconverted readout error',first)
```

```text
damped ['1/2', '1/4', '1/16', '1/256', '1/65536']
alias ['1/2', 'singular', 'singular', 'singular', 'singular']
native eligibility [True, False, False, False, False]
G12,G21 -5/771 13/1542 G=E True
basis-wide schedule comparisons 5 first unconverted readout error (2, 0, 2, '-129/1028')
native eligibility [True, False, False, False, False]
G12,G21 -10/2313 13/1028 G=E False
basis-wide schedule comparisons 5 first unconverted readout error (2, 0, 2, '-129/1028')
```

Next check the submitted implementation and immutable ledger against these controls, verify reached constant and mixed schedules, and reconcile construction, transition, fallback and warm reuse costs with the charged stopping cursor. This checkpoint supplies no runtime ranking, nonlinear claim or terminal verdict.

Invocation d4f73d79-bc30-4a35-bf56-cf42f7fec00d. First clock 2026-12-16 21:43:54 UTC.
