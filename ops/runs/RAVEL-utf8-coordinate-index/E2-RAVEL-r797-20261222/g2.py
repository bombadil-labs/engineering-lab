import itertools, json, collections, hashlib
C=collections.Counter(); total=0; rows=[]; errors=[]; tally=collections.Counter()
class Limit(Exception): pass
def tick(k,n=1):
 global total
 if total+n>70000: raise Limit('operations')
 C[k]+=n; total+=n

def width(b,i):
 tick('lead'); x=b[i]
 if x<128: n,lo,hi=1,0,0
 elif 194<=x<=223: n,lo,hi=2,128,191
 elif 224<=x<=239: n,lo,hi=3,160 if x==224 else 128,159 if x==237 else 191
 elif 240<=x<=244: n,lo,hi=4,144 if x==240 else 128,143 if x==244 else 191
 else: return 0
 tick('span')
 if i+n>len(b): return 0
 for j in range(1,n):
  tick('continuation'); y=b[i+j]
  if not (lo if j==1 else 128)<=y<=(hi if j==1 else 191): return 0
 return n

def build(b,ident,k):
 i=s=0; a=[(0,0)]; tick('index_write')
 while i<len(b):
  n=width(b,i)
  if not n: tick('reject'); return (ident,len(b),None,None,k)
  i+=n; s+=1; tick('stride_test')
  if k==1 or s%k==0 or i==len(b): a.append((s,i));tick('index_write')
 dense=None
 if k==1:
  dense=[None]*(len(b)+1);tick('dense_init',len(dense))
  for si,bi in a: dense[bi]=si;tick('dense_write')
 return (ident,len(b),tuple(a),None if dense is None else tuple(dense),k)

def seal(index):
 tick('seal_scan',1+len(index[2] or ())+len(index[3] or ()))
 return hashlib.sha256(json.dumps(index,separators=(',',':')).encode()).hexdigest()

def answer(b,identity,index,d,q,expected,integrity=None):
 tick('query');tick('metadata',4)
 if b is None or identity!=expected or index[0]!=expected or len(b)!=index[1]: return ['unknown']
 a,dense,k=index[2:];tick('index_state')
 if integrity is not None and seal(index)!=integrity: return ['unknown']
 if a is None: return ['invalid-document']
 tick('terminal_read',2)
 if a[0]!=(0,0) or a[-1][1]!=len(b): return ['unknown']
 axis=0 if d=='s2b' else 1; tick('range_check')
 if q<0 or q>a[-1][axis]: return ['out-of-range']
 if k==1:
  tick('index_read')
  if axis==0: return ['ok',a[q][1]]
  v=dense[q];return ['nonboundary'] if v is None else ['ok',v]
 lo,hi=0,len(a)
 while lo<hi:
  m=(lo+hi)//2;tick('binary_compare')
  if a[m][axis]<=q: lo=m+1
  else: hi=m
 s,i=a[lo-1];tick('index_read')
 while (s,i)[axis]<q:
  n=width(b,i);tick('rescan_step')
  if not n: return ['unknown']
  i+=n;s+=1
 return ['ok',(s,i)[1-axis]] if (s,i)[axis]==q else ['nonboundary']

def oracle(b):
 tick('oracle_decode_bytes',len(b));tick('oracle_decode_call')
 try: t=b.decode('utf8','strict')
 except UnicodeDecodeError: return None
 si=[0]; bi={0:0};tick('oracle_write',2)
 for j,ch in enumerate(t,1):
  n=len(ch.encode('utf8'));tick('oracle_encode_bytes',n);si.append(si[-1]+n);bi[si[-1]]=j;tick('oracle_write',2)
 return si,bi

def want(o,b,d,q):
 tick('oracle_query')
 if o is None: return ['invalid-document']
 si,bi=o
 if d=='s2b': return ['ok',si[q]] if 0<=q<len(si) else ['out-of-range']
 if not 0<=q<=len(b): return ['out-of-range']
 return ['ok',bi[q]] if q in bi else ['nonboundary']

def record(label,d,q,arm,got,expected):
 tick('ledger_row');row=[label,d,q,arm,got,expected];rows.append(row);tally[arm]+=1;tally[got[0]]+=1
 if got!=expected: errors.append(row);raise Limit('discrepancy')

alpha='A¢€😀'; boundary=[0x7f,0x80,0x7ff,0x800,0xd7ff,0xe000,0xffff,0x10000,0x10ffff]
valid=[''.join(x).encode() for n in range(4) for x in itertools.product(alpha,repeat=n)]
valid += [chr(x).encode() for x in boundary]+[''.join(map(chr,boundary)).encode()]
malformed=[bytes.fromhex(x) for x in '80 bf c080 c1bf c2 e08080 eda080 e282 f0808080 f4908080 f5808080 f09f98 41ff 4180 41e282'.split()]
status='complete'
try:
 for j,b in enumerate(valid+malformed):
  tick('fixture');tick('fixture_bytes',len(b));o=oracle(b);idx=[build(b,j,k) for k in (1,4,16)]
  for d,n in [('b2s',len(b)+2),('s2b',len(o[0])+1 if o is not None else len(b)+2)]:
   for q in range(n):
    expected=want(o,b,d,q)
    for k,index in zip((1,4,16),idx): record(j,d,q,str(k),answer(b,j,index,d,q,j),expected)
  tally['fixtures']+=1
 # Long fixtures test real sparse predecessor/rescan, selected endpoints and interior probes.
 patterns=['A'*64,'A😀'*32,'A'*32+'😀'*32,'A¢€😀'*16]
 for j,t in enumerate(patterns,110):
  b=t.encode();tick('fixture');tick('fixture_bytes',len(b));o=oracle(b);idx=[build(b,j,k) for k in (1,4,16)]
  for d,qs in [('b2s',[-1,0,1,2,3,4,5,len(b)//2,len(b)-1,len(b),len(b)+1]),('s2b',[-1,0,1,3,4,5,15,16,17,31,32,63,64,65])]:
   for q in qs:
    expected=want(o,b,d,q)
    for k,index in zip((1,4,16),idx): record(j,d,q,str(k),answer(b,j,index,d,q,j),expected)
  tally['long_fixtures']+=1
 # Contract controls: stale identity, missing data, explicitly checked corrupt metadata.
 b='A😀'.encode(); changed='😀A'.encode();tick('fixture_bytes',len(b)+len(changed))
 for k in (1,4,16):
  idx=build(b,'v1',k); trusted=seal(idx); a=idx[2]
  corrupt=(idx[0],idx[1],a[:-1]+((a[-1][0]+1,a[-1][1]),),idx[3],k)
  badterminal=(idx[0],idx[1],a[:-1]+((a[-1][0],a[-1][1]-1),),idx[3],k)
  controls=[('stale',changed,'v2',idx,'v2',None,['unknown']),('unavailable',None,'v1',idx,'v1',None,['unknown']),('wrong-identity',b,'v2',idx,'v1',None,['unknown']),('seal-positive',b,'v1',idx,'v1',trusted,['ok',2]),('corrupt-scalar',b,'v1',corrupt,'v1',trusted,['unknown']),('corrupt-terminal',b,'v1',badterminal,'v1',None,['unknown'])]
  for label,data,identity,ii,e,s,expected in controls: record(label,'b2s',len(b),str(k),answer(data,identity,ii,'b2s',len(b),e,s),expected)
except Limit as e: status=str(e)
encoded=json.dumps(rows,separators=(',',':')).encode(); assert len(encoded)<8388608
out={'status':status,'tally':dict(tally),'counts':dict(C),'operations_total':total,'errors':errors,'rows_sha256':hashlib.sha256(encoded).hexdigest(),'rows':rows}
print(json.dumps(out,separators=(',',':')))
