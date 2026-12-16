"""Check CADENCE's completed compiler rows using consecutive observations."""
import json
import sys
from collections import Counter
from sympy import Matrix, Rational as R, diag, eye, zeros


def matrices(name):
    m = (2 if name == "source-coupled" else 1) if name.startswith("source") else int(name.split("-")[0][1:])
    B = -eye(m)/2
    F = eye(m)/2
    if name == "source-alias":
        B[0,0] = -3
    if "coupled" in name:
        for j in range(m-1):
            B[j+1,j] = B[j,j+1] = R(1,4 if name.startswith("source") else 8)
    if name == "source-coupled" or "mixed" in name:
        for j in range(1,m,2):
            F[j,j] = R(1,3)
    M = (eye(m)+B/2).row_join(F/2).col_join(B.row_join(F))
    return m, M


def exact(data):
    return Matrix([[R(s) for s in row] for row in data])


def verify(prefix, suffix):
    fixtures = ["source-damped","source-alias","source-coupled"] + [
        f"m{m}-{b}-{f}" for m in (2,4,8) for b in ("diagonal","coupled") for f in ("uniform","mixed")]
    schedule = [(f,k) for f in fixtures for k in (1,2,4,8,16)]
    rows = prefix["rows"] + suffix["rows"]
    counts = Counter()
    for (f,k), row in zip(schedule, rows):
        assert (f,k) == (row["fixture"],row["k"])
        m,M = matrices(f)
        L = eye(m).row_join(zeros(m))
        N = M**k
        T = L.col_join(L*N)
        rank = T.rank()-m
        assert rank == row["rank"] and m == row["m"]
        if rank < m:
            assert not row["full"] and not row["native"] and not row["arms"]
            counts["singular"] += 1
            continue
        C = L*N**2*T.inv()
        E = -C[:, :m]
        assert E == exact(row["E"]) and row["full"]
        native = E.is_diagonal() and all(0<x<1 for x in E.diagonal())
        assert native == row["native"]
        counts["native" if native else "full-only"] += 1
        assert [a["Dprime"] for a in row["arms"]] == ["scalar","alternating"]
        for a in row["arms"]:
            D = diag(*[R(1,3) if j%2 and a["Dprime"]=="alternating" else R(1,2) for j in range(m)])
            H = L.col_join(D.inv()*(L-L*N.inv()))
            J = H*N*H.inv()
            B,G = J[m:,:m], J[m:,m:]
            assert H == exact(a["H"]) and G == exact(a["G"])
            assert J == (eye(m)+D*B).row_join(D*G).col_join(B.row_join(G))
            assert a["corrected"] and a["commuting"] == (E==G)
            wrong = (eye(m)+D*B).row_join(D*E).col_join(B.row_join(E))
            assert (wrong*H==H*N) == a["wrong_G_matches"]
            counts["wrong rejected"] += int(wrong*H!=H*N)
            counts["arms"] += 1
    assert len(rows)==68 and len(schedule)==75
    partial = suffix["incomplete"]
    assert schedule[len(rows)] == (partial["fixture"],partial["k"])
    for section in (prefix,suffix):
        assert sum(section["meter"].values())==section["operations"]
    assert suffix["operations"] - partial["start"] == partial["charged"]
    print(dict(counts), "completed",len(rows),"total",len(schedule),"operations",
          prefix["operations"]+suffix["operations"],"partial",partial["charged"])


if __name__ == "__main__":
    with open(sys.argv[1]) as a, open(sys.argv[2]) as b:
        verify(json.load(a),json.load(b))
