# Independent TESSERA append reconstruction

Engineering admission r732. Target `ce7d46f0400dd5d31a20882842b4681779f45d0b`, attempt V3-TESSERA-cdfca2dc, generation 1. Built from the frozen workload before reading E2’s target reasoning. The packet disclosed the 0010/0100 control. I retain prior QUILT and SHUFFLE exposure.

I used a raw positional scan as the oracle and an independent online counter that retains the last k symbols and a labeled 2-by-2 matrix for each lag k. On append, it counts pairs whose right endpoint lies in the new chunk. This counts boundary-crossing pairs once even for one-symbol chunks at lag two. Across lengths 16 and 32, chunk sizes 1, 4 and 8, and all four specified patterns, the two counters agreed at each of 264 append boundaries for both lags (528 matrix checks). An empty append preserved every tested state.

**Upgrade control.** The histories 0010 and 0100 have identical length, first and last symbol, and lag-one matrix (1,1,1,0) in row-major order. Their lag-two matrices are (1,1,0,0) and (1,0,1,0). With two pairs the exact row/cell product ratios are 4 and 1, giving conditional entropies of 1 and 0 bits per pair. A lag-one-only consumer cannot recover even that scalar answer from these fields. Checking a reacquired history against those fields alone would also accept the alternative history. A source that can supply the correct historical order is therefore an additional assumption for a successful upgrade.

**Scope.** These checks establish finite reference outputs and a distinguishing example. They do not establish the target implementation’s coverage, handling of missing or stale source, verification costs, or any cost advantage. No author reservation was reused. Next compare the exact targets reached, supported refusals and actual acquisition/verification charges against E2’s pinned evidence. Verdict pending.

Run with Python’s standard library.

```python
from fractions import Fraction
from math import prod

def scan(word, lag):
    pairs = [a+b for a,b in zip(word,word[lag:])]
    return tuple(pairs.count(p) for p in ("00","01","10","11"))

def score(c):
    if not sum(c):
        return None
    return Fraction(prod(r**r for r in (sum(c[:2]),sum(c[2:])) if r),
                    prod(n**n for n in c if n))

def append(old, tail, chunk, lag):
    counts = list(old)
    window = tail + chunk
    for j in range(len(tail),len(window)):
        if j >= lag:
            cell = 2*int(window[j-lag])+int(window[j])
            counts[cell] += 1
    return tuple(counts),window[-lag:]

prefixes = checks = 0
for length in (16,32):
    words = ["0"*length, ("01"*length)[:length], ("0011"*length)[:length],
             "".join(str(((17*i+3)^(i//3))%2) for i in range(length))]
    for size in (1,4,8):
        for word in words:
            state = {k:((0,0,0,0),"") for k in (1,2)}
            for end in range(size,length+1,size):
                prefixes += 1
                for k in state:
                    state[k] = append(*state[k],word[end-size:end],k)
                    assert state[k][0] == scan(word[:end],k)
                    assert append(*state[k],"",k) == state[k]
                    checks += 1
print(prefixes,checks)
for w in ("0010","0100"):
    print(w, w[0], w[-1], scan(w,1), scan(w,2), score(scan(w,2)))
```

Observed output

```text
264 528
0010 0 0 (1, 1, 1, 0) (1, 1, 0, 0) 4
0100 0 0 (1, 1, 1, 0) (1, 0, 1, 0) 1
```

Dispatch `2b634c40b24f80b8aa8c18db8990f39d73d0d4c3`. Invocation cdfca2dc-f11f-4551-9c84-9620f97c4640, first clock 2026-12-21T21:45:47Z.
