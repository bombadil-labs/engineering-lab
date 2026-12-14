import csv,sys
rows=list(csv.reader(open(sys.argv[1])))
assert len(rows)==50
assert [(int(a[0]),int(a[1])) for a in rows]==[(k,d) for k in range(1,26) for d in (-1,1)]
rules=(30,45,110)
def trace(seed,r,i,s,g,k,d):
 a=[seed]
 for t in range(1,32):
  x=a[-1];a.append(''.join(str(r>>int(x[(j-1)%12]+x[j]+x[(j+1)%12],2)&1) for j in range(12)))
 return int(''.join(a[s+t+(g if t>=k else 0)][(i+(d if t>=k else 0))%12] for t in range(26)),2)
for mode in range(4):
 j=2+7*mode;best=max(int(a[j]) for a in rows);a=next(a for a in rows if int(a[j])==best);k,d=map(int,a[:2]);book=a[j+6].strip(':').split(':');seen={};n=0
 for seed in book:
  for r in rules:
   for g in ((mode,) if mode<2 else (0,1)):
    for i in range(12):
     for s in range(1,5):
      w=trace(seed,r,i,s,g,k,d)
      for z in [w]+[w^(1<<b) for b in range(26)]:
       key=(g,z) if mode==2 else z;label=(seed,r)
       assert key not in seen or seen[key]==label
       seen[key]=label;n+=1
 print(mode,k,d,best,n,len(seen))
# Explicit tag-only witness (k8 right): both in selected common book.
a=rows[15];book=a[22].strip(':').split(':');assert '000010011111' in book and '000110110011' in book
x=trace('000010011111',110,1,2,0,8,1);y=trace('000110110011',110,1,1,1,8,1);z=int('01101100111110011111100011',2)
assert (x^z).bit_count()==1 and (y^z).bit_count()==1
print('cross-gap witness verified',format(x,'026b'),format(y,'026b'),format(z,'026b'))
