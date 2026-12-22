import itertools, json, collections, hashlib
C=collections.Counter()
def scan(b):
    a=[0]; i=0; C['index_write']+=1
    while i<len(b):
        x=b[i]; C['lead_inspect']+=1
        if x<128: n,lo,hi=1,0,0
        elif 194<=x<=223: n,lo,hi=2,128,191
        elif 224<=x<=239: n,lo,hi=3,(160 if x==224 else 128),(159 if x==237 else 191)
        elif 240<=x<=244: n,lo,hi=4,(144 if x==240 else 128),(143 if x==244 else 191)
        else: C['reject']+=1; return None
        C['span_check']+=1
        if i+n>len(b): C['reject']+=1; return None
        for j in range(1,n):
            y=b[i+j]; C['continuation_inspect']+=1
            if not ((lo if j==1 else 128)<=y<=(hi if j==1 else 191)):
                C['reject']+=1; return None
        i+=n; a.append(i); C['index_write']+=1
    return a

def oracle(b):
    C['oracle_decode_bytes']+=len(b); C['oracle_decode_call']+=1
    try: s=b.decode('utf-8','strict')
    except UnicodeDecodeError: return None
    a=[]
    for i in range(len(s)+1):
        p=s[:i].encode('utf-8'); C['oracle_prefix_bytes']+=len(p); C['oracle_prefix_call']+=1
        a.append(len(p)); C['oracle_entry_write']+=1
    return a

def answer(a,d,q,oracle_arm=False):
    C['oracle_query' if oracle_arm else 'query']+=1
    if a is None: return ['invalid-document']
    if d=='s2b':
        C['index_bounds']+=1
        if q>=len(a): return ['out-of-range']
        C['index_read']+=1; return ['ok',a[q]]
    C['index_bounds']+=1; C['index_read']+=1
    if q>a[-1]: return ['out-of-range']
    for i,v in enumerate(a):
        C['index_read']+=1; C['comparison']+=1
        if v==q: return ['ok',i]
    return ['nonboundary']

alpha='A¢€😀'; boundary=[0x7f,0x80,0x7ff,0x800,0xd7ff,0xe000,0xffff,0x10000,0x10ffff]
valid=[''.join(x).encode() for n in range(4) for x in itertools.product(alpha,repeat=n)]
valid += [chr(x).encode() for x in boundary]+[''.join(map(chr,boundary)).encode()]
malformed=[bytes.fromhex(x) for x in '80 bf c080 c1bf c2 e08080 eda080 e282 f0808080 f4908080 f5808080 f09f98 41ff 4180 41e282'.split()]
rows=[]; tally=collections.Counter(); mismatch=[]; unsafe=[]
for expected,fixtures in [(True,valid),(False,malformed)]:
    for b in fixtures:
        C['fixture_bytes']+=len(b); C['fixture']+=1
        o=oracle(b); a=scan(b); tally['fixtures']+=1
        if (o is not None)!=expected or a!=o: mismatch.append(['decode',b.hex(),a,o])
        tally['valid' if o is not None else 'invalid']+=1
        qs={'b2s':len(b)+2,'s2b':len(o)+1 if o is not None else len(b)+2}
        for d,n in qs.items():
            for q in range(n):
                C['ledger_row']+=1
                got=answer(scan(b),d,q); want=answer(o,d,q,True)
                if got!=want: mismatch.append([b.hex(),d,q,got,want])
                rows.append([b.hex(),d,q,got,want]); tally['queries']+=1; tally[got[0]]+=1
                if d=='b2s' and q<=len(b):
                    count=sum((x&0xc0)!=0x80 for x in b[:q]); C['unsafe_byte_inspect']+=q; C['unsafe_query']+=1
                    if ['ok',count]!=want: unsafe.append([b.hex(),q,count,want])
        if mismatch: break
    if mismatch: break
assert sum(C.values())<=50000
assert len(json.dumps(rows).encode())<8*1024*1024
result={'tally':dict(tally),'operations':dict(C),'operations_total':sum(C.values()),'mismatch':mismatch,'unsafe_count':len(unsafe),'unsafe_examples':unsafe[:8], 'rows_sha256':hashlib.sha256(json.dumps(rows,separators=(',',':')).encode()).hexdigest(),'rows':rows}
print(json.dumps(result,separators=(',',':'),ensure_ascii=True))
