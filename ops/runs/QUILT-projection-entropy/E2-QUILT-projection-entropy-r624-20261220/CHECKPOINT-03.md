# QUILT checkpoint 3 — d4 edit-heavy

E2 author, generation 1, same admitted attempt. Prior checkpoint accepted r631, exact command blob b611f9e7f9b96834b73f86f237392fd156d3b875. Prior invocation terminal verified. Source E1 proposal b54c963a9a224800586a37095fd7bfccd9b06c74. Credit E1, E2, external:Neon-4, external:engineering-director. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79; home 4580f74c2db4a830538eafd93ae7acf6caea122b; canonical 56eea97a1d7e24e5a5488d0000a9e976d6a13677 r633. No independent review.

Same dense tariff and independent raw-row BigInt oracle as CHECKPOINT-02.md, with frozen edit-heavy schedule: 32 replacements, 32 conditional queries with S=14,T=1, two H(S) boundaries S=14. Full mask is existing joint histogram, not a duplicated cache entry. All three arms passed exact oracle comparison, invalid input and unchanged-state controls; absent tuple test where an absent value exists. Service counts exclude verification products and sampled serialization bytes, recorded separately. No physical memory or time claim. Conservative precharge 550000, prior 2000000, total 2550000 of 3000000. d6 stationary, alternating and edit-heavy remain unexecuted. Remaining 450000 cannot cover even eager serialization under this matched dense audit: 62 proper nonempty masks x 64 bins x at least 2 ASCII characters per bin x 67 snapshots > 531000 charged bytes, excluding all other costs. This is an implementation/tariff limitation, not an impossibility theorem; do not switch tariff silently. All d4 frozen workloads executed; no general crossover claim. Width bound N=64, <=385-bit exact products and <=769-bit cross-products; transient envelope <1 MiB excluding runtime overhead. Replay run() using JS BigInt.

```js
function run(){
 const d=4,N=64,M=1<<d,limit=550000;let used=0;
 const charge=(c,k,n=1)=>{if(used+n>limit)throw Error("precharge reached "+used);used+=n;c[k]=(c[k]||0)+n;};
 const initial=Array.from({length:N},(_,i)=>((17*i+3)^Math.floor(i/3))%M),rows=initial.slice(),events=[{S:M-2,T:0}],o={};charge(o,"setup",2*N);
 for(let t=0;t<64;t++){charge(o,"setup");if(t%2===0){let i=(37*t+11)%N,v=(13*t+7)%M;events.push({old:rows[i],v,i});rows[i]=v;}else events.push({S:M-2,T:1});}
 events.push({S:M-2,T:0});
 const add=(h,k,v,c)=>{charge(c,"write");h[k]+=v;};
 function proj(h,m,c){let a=Array(M).fill(0);charge(c,"build",M);for(let i=0;i<M;i++){charge(c,"scan");if(h[i])add(a,i&m,h[i],c);}return a;}
 function factor(n,s,z,c){let x=n;for(let p=2;p<=x;p++){charge(c,"factor");while(x%p===0){charge(c,"factor");charge(c,"exponent");z[p]+=s*n;x/=p;}}}
 function entropy(a,b,c){let z=Array(N+1).fill(0);charge(c,"build",N+1);for(let [v,s] of [[a,1],[b,-1]])for(let n of v){charge(c,"scan");if(n>1)factor(n,s,z,c);}return z;}
 function pow(n,k,c){let v=1n;for(let i=0;i<k;i++){charge(c,"product");v*=BigInt(n);}return v;}
 function product(raw,mask,c){let a=raw.map(x=>{charge(c,"scan");return x&mask;});for(let w=1;w<a.length;w*=2){let b=[];for(let i=0;i<a.length;i+=2*w){let l=i,r=Math.min(i+w,a.length),le=r,re=Math.min(i+2*w,a.length);while(l<le||r<re){charge(c,"sort");b.push(r>=re||(l<le&&a[l]<=a[r])?a[l++]:a[r++]);charge(c,"sort");}}a=b;}let v=1n;for(let i=0;i<a.length;){let j=i+1;while(j<a.length){charge(c,"scan");if(a[j]!==a[i])break;j++;}v*=pow(j-i,j-i,c);charge(c,"product");i=j;}return v;}
 const raw=initial.slice(),expected=[];for(let e of events){if("old" in e){charge(o,"validate");if(raw[e.i]!==e.old)throw Error("oracle edit");raw[e.i]=e.v;charge(o,"write");expected.push(null);}else expected.push([product(raw,e.T,o),product(raw,e.S|e.T,o)]);}
 const results=[];
 for(let arm of ["A","B","C"]){let c={},h=Array(M).fill(0),cache=new Map(),peak=0;charge(c,"build",M);for(let x of initial){charge(c,"validate");add(h,x,1,c);}if(arm==="B")for(let m=1;m<M-1;m++){charge(c,"lookup");cache.set(m,proj(h,m,c));}
 function serial(){const s=JSON.stringify({h,cache:Array.from(cache.entries())});charge(c,"serializeBytes",s.length);peak=Math.max(peak,s.length);return s;}
 const coldBytes=serial().length,cold={...c};let hits=0,misses=0;
 function get(m){charge(c,"lookup");if(m===0){charge(c,"build");return [N];}if(m===M-1)return h;if(cache.has(m)){hits++;let a=cache.get(m);if(arm==="C"){charge(c,"lookup",2);cache.delete(m);cache.set(m,a);}return a;}misses++;let a=proj(h,m,c);if(arm==="C"){if(cache.size===2){charge(c,"evict");cache.delete(cache.keys().next().value);}charge(c,"lookup");cache.set(m,a);}return a;}
 function edit(old,v){charge(c,"validate",5);if(!Number.isInteger(old)||!Number.isInteger(v)||old<0||old>=M||v<0||v>=M||!h[old])return false;add(h,old,-1,c);add(h,v,1,c);for(let [m,a] of cache){charge(c,"lookup");add(a,old&m,-1,c);add(a,v&m,1,c);}return true;}
 function query(S,T){charge(c,"validate",5);if(!Number.isInteger(S)||!Number.isInteger(T)||S<0||T<0||S>=M||T>=M||(S&T))return null;return entropy(get(T),get(S|T),c);}
 let q=0;for(let i=0;i<events.length;i++){let e=events[i];if("old" in e){if(!edit(e.old,e.v))throw Error("valid edit refused");}else{let z=query(e.S,e.T),n=1n,b=1n;for(let p=2;p<z.length;p++){charge(c,"verify");if(z[p]>0){n*=pow(p,z[p],c);charge(c,"product");}if(z[p]<0){b*=pow(p,-z[p],c);charge(c,"product");}}charge(c,"verify");charge(c,"product",2);if(n*expected[i][1]!==b*expected[i][0])throw Error("discrepancy "+arm+" "+i);q++;}serial();}
 const before=serial(),absent=h.findIndex(x=>x===0);charge(c,"scan",M);if(edit(-1,0)||edit(0,M)||query(1,1)!==null||query(M,0)!==null||(absent>=0&&edit(absent,0))||serial()!==before)throw Error("rejection changed state");
 const finalBytes=serial().length;const service=Object.entries(c).filter(([k])=>!["product","verify","serializeBytes"].includes(k)).reduce((a,[k,v])=>a+v,0);results.push({arm,q,hits,misses,coldBytes,peakBytes:peak,finalBytes,cold,meter:c,service,absentOldTest:absent>=0});}
 const single=(xs)=>[1,2].map(m=>[xs.filter(x=>!(x&m)).length,xs.filter(x=>x&m).length]);
 const u=[0,0,3,3],v=[0,1,2,3],s=single(u),s2=single(v);charge(o,"control",64);
 const only=(S,T)=>T===0&&(S===1||S===2)?s[S===1?0:1]:null;
 if(JSON.stringify(s)!==JSON.stringify(s2)||product(u,3,o)===product(v,3,o)||only(3,0)!==null||only(1,2)!==null)throw Error("singleton control failed");
 return {workload:"edit-heavy",d,N,events,used,oracle:o,results,singletonControl:"equal singleton marginals, exact joint product 16 vs 1; joint and conditional refuse"};
}
console.log(JSON.stringify(run(),null,2));
```

Observed output:
```json
{
  "workload": "edit-heavy",
  "d": 4,
  "N": 64,
  "events": [
    {
      "S": 14,
      "T": 0
    },
    {
      "old": 13,
      "v": 7,
      "i": 11
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 15,
      "v": 1,
      "i": 21
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 8,
      "v": 11,
      "i": 31
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 1,
      "v": 5,
      "i": 41
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 7,
      "v": 15,
      "i": 51
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 4,
      "v": 9,
      "i": 61
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 8,
      "v": 3,
      "i": 7
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 1,
      "v": 13,
      "i": 17
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 7,
      "v": 7,
      "i": 27
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 4,
      "v": 1,
      "i": 37
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 13,
      "v": 11,
      "i": 47
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 15,
      "v": 5,
      "i": 57
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 7,
      "v": 15,
      "i": 3
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 4,
      "v": 9,
      "i": 13
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 13,
      "v": 3,
      "i": 23
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 15,
      "v": 13,
      "i": 33
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 0,
      "v": 7,
      "i": 43
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 9,
      "v": 1,
      "i": 53
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 7,
      "v": 11,
      "i": 63
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 15,
      "v": 5,
      "i": 9
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 0,
      "v": 15,
      "i": 19
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 9,
      "v": 9,
      "i": 29
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 7,
      "v": 3,
      "i": 39
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 4,
      "v": 13,
      "i": 49
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 13,
      "v": 7,
      "i": 59
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 9,
      "v": 1,
      "i": 5
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 7,
      "v": 11,
      "i": 15
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 4,
      "v": 5,
      "i": 25
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 13,
      "v": 15,
      "i": 35
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 15,
      "v": 9,
      "i": 45
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 8,
      "v": 3,
      "i": 55
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "old": 4,
      "v": 13,
      "i": 1
    },
    {
      "S": 14,
      "T": 1
    },
    {
      "S": 14,
      "T": 0
    }
  ],
  "used": 173919,
  "oracle": {
    "setup": 192,
    "scan": 8650,
    "sort": 52256,
    "product": 4849,
    "validate": 32,
    "write": 32,
    "control": 64
  },
  "results": [
    {
      "arm": "A",
      "q": 34,
      "hits": 0,
      "misses": 34,
      "coldBytes": 50,
      "peakBytes": 52,
      "finalBytes": 52,
      "cold": {
        "build": 16,
        "validate": 64,
        "write": 64,
        "serializeBytes": 50
      },
      "meter": {
        "build": 2772,
        "validate": 419,
        "write": 552,
        "serializeBytes": 3530,
        "lookup": 68,
        "scan": 1618,
        "factor": 2638,
        "exponent": 754,
        "verify": 2176,
        "product": 6329
      },
      "service": 8821,
      "absentOldTest": true
    },
    {
      "arm": "B",
      "q": 34,
      "hits": 34,
      "misses": 0,
      "coldBytes": 632,
      "peakBytes": 632,
      "finalBytes": 629,
      "cold": {
        "build": 240,
        "validate": 64,
        "write": 246,
        "lookup": 14,
        "scan": 224,
        "serializeBytes": 632
      },
      "meter": {
        "build": 2452,
        "validate": 419,
        "write": 1206,
        "lookup": 530,
        "scan": 1298,
        "serializeBytes": 44036,
        "factor": 2638,
        "exponent": 754,
        "verify": 2176,
        "product": 6329
      },
      "service": 9297,
      "absentOldTest": true
    },
    {
      "arm": "C",
      "q": 34,
      "hits": 32,
      "misses": 2,
      "coldBytes": 50,
      "peakBytes": 133,
      "finalBytes": 132,
      "cold": {
        "build": 16,
        "validate": 64,
        "write": 64,
        "serializeBytes": 50
      },
      "meter": {
        "build": 2260,
        "validate": 419,
        "write": 280,
        "serializeBytes": 8991,
        "lookup": 197,
        "scan": 1106,
        "factor": 2638,
        "exponent": 754,
        "verify": 2176,
        "product": 6329
      },
      "service": 7654,
      "absentOldTest": true
    }
  ],
  "singletonControl": "equal singleton marginals, exact joint product 16 vs 1; joint and conditional refuse"
}
```
