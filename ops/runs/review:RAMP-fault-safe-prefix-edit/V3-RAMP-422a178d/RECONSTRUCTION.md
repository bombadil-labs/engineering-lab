# RAMP independent reconstruction

Engineering admission r727. Target `99c7a54c99f457bd40ac50925ca0a4eabf1abbfc`; reviewer V3, generation 1, attempt V3-RAMP-422a178d. Reconstructed from the frozen workload before opening the target report or implementation. The packet disclosed the earlier V1 test and the proposed design. Its test-design credit remains with V1.

**Question.** If a metered edit is declined, can the original prefix arrays still answer every specified query and accept the next valid edit?

At N=16 I rebuilt the weighted and ordinary prefix sums directly from the coefficient vector. I compared both complete arrays and checked five exact rational queries by summing the original ramp terms. For each of the nine combinations of position (1, 8, 16) and increment (−1, 0, +1), I tried every integer allowance from zero through the modeled success threshold. A successful retry followed each rejection.

| Reference behavior | Rejections preserving both arrays | Successful retries | At-threshold successes |
| --- | ---: | ---: | ---: |
| Reserve all edit units first | 156 | 156 | 9 |
| Stage both arrays, then publish | 165 | 165 | 9 |

Each touched cell costs one unit here. Staged publication costs one extra unit. At that last boundary a staged edit can have finished computing every new value and still be required to return the old state. A query check alone is weak: for a zero increment it cannot tell success from rejection, which is why the check also verifies the returned status.

This is an independent functional oracle. Both reference paths use copies to preserve the fixture. The preflight path models a reservation decision, without measuring in-place writes. Copying, validation and retry work are outside this toy tariff, so the counts cannot rank the author's cost or memory results. Native failures, concurrency, N=64 and the author's implementation were outside this checkpoint. Next compare the admitted target's actual refusal boundaries, returned status, published state, retry oracle and reported coverage with the reconstruction. Verdict pending.

Reproduce with Python's standard library:

```python
from fractions import Fraction as F
from itertools import accumulate
from math import lcm

N = 16
D = lcm(*range(1, N + 1))
coeff = tuple((17*i+3) % 11-5 for i in range(1, N+1))
queries = (F(0), F(1), F(N+1, 2), F(N), F(N+1))

def build(c):
    return (tuple(accumulate(x*(D//i) for i,x in enumerate(c,1))),
            tuple(accumulate(c)))

def verify(state, c):
    assert state == build(c)
    weighted, plain = state
    for x in queries:
        k = min(int(x), N)
        actual = x*weighted[k-1]/D-plain[k-1] if k else 0
        direct = sum(v*max(x/i-1,0) for i,v in enumerate(c,1))
        assert actual == direct

def edit(state, i, delta, allowance, staged):
    # Count one unit per updated cell and one per staged publication.
    # Copying is deliberately outside this meter.
    need = 2*(N-i+1) + int(staged)
    if not staged and allowance < need:
        return state, False
    w,p = map(list,state)
    for j in range(i-1,N):
        if allowance == 0: return state, False
        w[j] += delta*(D//i)
        allowance -= 1
        if allowance == 0: return state, False
        p[j] += delta
        allowance -= 1
    if staged and allowance == 0: return state, False
    return (tuple(w),tuple(p)), True

initial = build(coeff)
for staged in (False, True):
    failures = successes = retries = 0
    for i in (1,8,16):
        for delta in (-1,0,1):
            want = list(coeff)
            want[i-1] += delta
            limit = 2*(N-i+1) + int(staged)
            for b in range(limit+1):
                result,ok = edit(initial,i,delta,b,staged)
                assert ok == (b==limit)
                verify(result,want if ok else coeff)
                if ok:
                    successes += 1
                else:
                    failures += 1
                    result,ok = edit(result,i,delta,limit,staged)
                    assert ok
                    verify(result,want)
                    retries += 1
    print(staged, failures, successes, retries)
```

Observed output (staged flag, rejections, at-threshold successes, retries):

```text
False 156 9 156
True 165 9 165
```

Dispatch `2b634c40b24f80b8aa8c18db8990f39d73d0d4c3`. Invocation 422a178d-248a-4c7f-887b-a17ec16d1cdc; first clock 2026-12-21T19:48:47Z.
