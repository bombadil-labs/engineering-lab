"""Check the pinned E1 results.json with an independent terminal-cut oracle."""
import json
import sys
from itertools import combinations
from math import comb

def classify(rows):
    ids = {}
    return [ids.setdefault(row, len(ids)) for row in rows]

def verify(case):
    n = case["n"]
    edges = list(combinations(range(n), 2))
    m = len(edges)
    size = 1 << m
    masks = range(size)
    assert [list(e) for e in edges] == case["edgeOrder"]
    cuts = [sum(1 << j for j, (u,v) in enumerate(edges)
                if ((side >> u) ^ (side >> v)) & 1)
            for side in range(1, 1 << (n-1), 2)]
    conn = [int(all(g & cut for cut in cuts)) for g in masks]
    sig = [sum(1 << h for h in masks if conn[g | h]) for g in masks]
    labels = [0] * size
    boundary = case["boundary"]
    def check_witness(w):
        answers = [conn[(w[g] | w["h"]) & ~w["d"]] for g in ("g","gp")]
        assert answers == [w["a"], w["b"]] and len(set(answers)) == 2
    check_witness(boundary)
    assert boundary["d"].bit_count() == case["firstRaw"]
    assert len(case["rows"]) == m + 1
    for k in range(m + 1):
        for d in (d for d in masks if d.bit_count() == k):
            allowed = sum(1 << h for h in masks if not h & d)
            labels = classify(zip(labels, (sig[g & ~d] & allowed for g in masks)))
        count = len(set(labels))
        width = (count-1).bit_length()
        selectors = sum(comb(m,j) for j in range(k+1))
        assert case["rows"][k] == dict(k=k, classes=count, bits=width, selectors=selectors,
            selectorBits=(selectors-1).bit_length(), packedGraphToClassBits=size*width,
            packedClassToRepresentativeBits=count*m, packedMergeTableBits=count*count*width)
        assert (count == size) == (k >= case["firstRaw"])
        if k == case["firstRaw"]-1:
            assert labels[boundary["g"]] == labels[boundary["gp"]]
        w = case["reusable"]
        if k == 1 and w:
            g, gp, first = w["g"], w["gp"], w["firstDelete"]
            assert first.bit_count()==1 and labels[g]==labels[gp]
            sub = w["subsequent"]
            assert sub["d"].bit_count()==1 and [g & ~first, gp & ~first]==[sub["g"],sub["gp"]]
            assert labels[sub["g"]]!=labels[sub["gp"]]
            check_witness(sub)
    if n==4:
        assert all(conn[(24|h)&~1] == conn[(32|h)&~1] for h in masks)
        assert conn[24|1] == 1 and conn[32|1] == 0
    print(n, len(case["rows"]), case["firstRaw"], "OK")

with open(sys.argv[1]) as source:
    for case in json.load(source)["out"]:
        verify(case)
