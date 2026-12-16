# MIRROR review checkpoint: reciprocal two-track block

Target b524abe8e76067e144114248315393963e2e196d. Engineering proposal 0f4f5e0bda8e2a4eea84dc46a380e8c863eb04f1, source REVLIN26-A2 proof f5bf21b30d04717cde0591b75da0859f139b6e0e and checks e09c798204febb847a700181a71d6cf1d23820de. E2 designed the transfer and E3 implemented it. W1 designed the upstream packet, W2 executed and W3 reviewed. V3's prior alias and review history supplied no reversal witness, cost model, fixture or test design here. The packet and upstream controls disclose the weak-only example, its first witness and expected counts. The calculation below is an independent block-specific test before inspecting the engineering implementation or cost results.

## Native existence test

Work over F5[z,z^-1]. For the triangular pair with diagonal (z,z^-1), upper-right g, and a third fixed track, use primitive columns (1,0), (−zg,z²−1) and the third coordinate vector. The distinct rational eigenvalues force a reverser to swap the first two primitive lines and act by a unit on the third. Write the two swap scalars as Laurent monomial units a,b. Multiplying the three matrices for this basis change gives the block entries, in row order,

    −zgb, (a−z²g²b)/(z²−1)
    (z²−1)b, zgb.

The determinant is −ab, a unit. The only possible nonnative entry is the quotient. Its denominator has two distinct nonzero roots in F5, so the two endpoint equations a(s)=g(s)²b(s) for s=±1 are necessary and sufficient. This shortcut applies to the two block fixtures. The coupled fixture can have an extra derivative constraint.

For g=4+2z the squared endpoint values are 1 and 4. A self-inverse reverser requires b=a^-1. Since a=c z^k has equal squares at ±1, it cannot meet those two requirements. Acting on the fixed third line cannot help. But a=1,b=z meets both weak endpoint conditions. Its native block squares to z times the identity, so its inverse is the same block shifted by z^-1, fixing the third track. This gives a concrete inverse pair and a direct witness of why the actuator distinction matters.

The endpoint program below enumerates all 40 actual unit residues (four coefficients, ten exponents). With third scalar normalized to one it counts 200 weak actions in each block; allowing third scalar ±1 gives 40 strong actions for g=1 and zero for g=4+2z. These count residues, not all Laurent lifts. For the weak-only case it expands both actuator stencils and compares the sandwich with the explicit inverse on a one-hot in each track at lengths 16,64,256 and times 1,4,16. All 27 cases pass, including forward round-trip. By translation invariance and linearity the impulse comparisons imply equality on every input for those finite rings and times. Native existence and strong impossibility follow from the preceding Laurent calculation, independently of finite-ring aliasing.

## Executed control

```python
from itertools import product

# Each stencil term is (output track, input track, cyclic shift, coefficient).
F = [(0,0,1,1),(0,1,0,4),(0,1,1,2),(1,1,-1,1),(2,2,0,1)]
G = [(0,0,-1,1),(0,1,0,-4),(0,1,1,-2),(1,1,1,1),(2,2,0,1)]
H = [(0,0,3,-2),(0,0,2,1),(0,1,3,1),(0,1,2,-1),(0,1,0,-1),
     (1,0,3,1),(1,0,1,-1),(1,1,3,2),(1,1,2,-1),(2,2,0,1)]
K = [(i,j,k-(i<2),c) for i,j,k,c in H]

def apply(terms, x):
    n = len(x[0])
    y = [[0]*n for _ in x]
    for i,j,k,c in terms:
        for v,t in enumerate(x[j]):
            y[i][(v+k)%n] += c*t
    return [[v%5 for v in track] for track in y]

def iterate(op,x,t):
    for _ in range(t):
        x = apply(op,x)
    return x

units = [(c,k) for c in range(1,5) for k in range(10)]
def ok(a,b,g):
    return all((a[0]*s**a[1]-g(s)**2*b[0]*s**b[1])%5==0 for s in (1,-1))
for g in (lambda s:1,lambda s:4+2*s):
    weak = sum(ok(a,b,g) for a,b in product(units,repeat=2))
    strong = 2*sum(ok(a,(pow(a[0],-1,5),(-a[1])%10),g) for a in units)
    print("residue actions",weak,strong)
for n in (16,64,256):
    for j,t in product(range(3),(1,4,16)):
        x = [[int(i==j and k==0) for k in range(n)] for i in range(3)]
        direct = iterate(G,x,t)
        assert apply(H,iterate(F,apply(K,x),t)) == direct
        assert iterate(F,direct,t) == x
        assert apply(K,apply(H,x)) == x
    print("one-hot track/time checks",n,9)
```

```text
residue actions 200 40
residue actions 200 0
one-hot track/time checks 16 9
one-hot track/time checks 64 9
one-hot track/time checks 256 9
```

## Next check

Compare the implementation and actual reported coverage with the frozen eight fixtures. Audit the coupled double root, conjugates, bounded lift search and the setup-versus-replay accounting before a terminal verdict. This checkpoint supports the two baseline block counts and the actuator separation. It establishes no stencil optimality or measured speedup.

Review invocation bbef17bf-e5bc-4315-a460-0bc542827218 at 2026-12-16 16:51:58 UTC.
