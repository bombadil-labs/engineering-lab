# QUILT checkpoint 2 — matched dense d4 correction and alternating workload

E2 author work, same admitted attempt generation 1. E1 proposal b54c963a9a224800586a37095fd7bfccd9b06c74; credit E1, E2, external:Neon-4, external:engineering-director. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79; home 4580f74c2db4a830538eafd93ae7acf6caea122b; observed canonical c53acdca4dce440359a4ae9ceee60424691f382e r630; accepted claim r625 and checkpoint 1 r628. No independent review.

Changes from checkpoint 1: remove B's duplicate full-mask histogram, retaining the joint itself as the full-mask representation; count serialized bytes as a separate audit cost dimension, not CPU/physical memory; replace insertion-sort oracle by explicit bottom-up merge sort of projected raw rows; same exact rational cross-multiplication and dense mask arrays. Stationary rerun and alternating d4 only; alternating H(S) at first and last boundaries uses the mask at t=0 and t=63. B still eagerly maintains every proper nonempty mask, C retains two. All omitted workloads remain unexecuted. No hidden row sidecar in service representations. Empty-mask representation explicitly charged. Service counters exclude validation oracle products, vector verification and sampled serialization bytes (separate columns); operation counts are named logical units, not wall time. Cold meters included. Invalid tuple/mask/overlap and absent-old if an absent tuple exists; singleton-only query refusal tested separately, not a full singleton update service. No inference from entropy to geometry.

Resource accounting: reserve 550,000 named units per attempted workload, charged cumulatively including rerun: checkpoint 1 reserve 900,000 + 1100000 = 2000000 of 3,000,000. Hard per-group counter checks before charged increments; sampled serialization counted by ASCII length. No hardware claims; fixed arrays <=64 rows, <=15 x 16 bins, <=65 exponent slots, <=100 exact products of <=385 bits, cross-products <=769 bits; conservative transient envelope under 1 MiB excluding JS runtime overhead, 8192-bit bound. Native overhead, loop control, result JSON, and actual allocator memory not directly metered; reserves account for modelled overhead, not a physical bound. No paid compute. Stop on first discrepancy or counter cap. All executed queries exactly matched the raw-row oracle.

Replay via JS: call run("stationary") and run("alternating").

```js
function run(workload){
 const d=4,N=64,M=1<<d,limit=550000; let used=0;
 const charge=(c,k,n=1)=>{if(used+n>limit)throw Error("precharge reached "+used);used+=n;c[k]=(c[k]||0)+n;};
 const initial=Array.from({length:N},(_,i)=>((17*i+3)^Math.floor(i/3))%M),rows=initial.slice(),events=[{S:1,T:0}];
 const o={};charge(o,"setup",N*2);
 for(let t=0;t<64;t++){charge(o,"setup",1);if(t%4===0){let i=(37*t+11)%N,v=(13*t+7)%M;events.push({old:rows[i],v,i});rows[i]=v;}else events.push(workload==="stationary"?{S:1,T:2}:{S:1<<(t%d),T:1<<((t+1)%d)});}
 events.push({S:workload==="stationary"?1:1<<3,T:0});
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
 const before=serial();const absent=h.findIndex(x=>x===0);charge(c,"scan",M);if(edit(-1,0)||edit(0,M)||query(1,1)!==null||query(M,0)!==null||(absent>=0&&edit(absent,0))||serial()!==before)throw Error("rejection changed state");
 const finalBytes=serial().length;const service=Object.entries(c).filter(([k])=>!["product","verify","serializeBytes"].includes(k)).reduce((a,[k,v])=>a+v,0);results.push({arm,q,hits,misses,coldBytes,peakBytes:peak,finalBytes,cold,meter:c,service,absentOldTest:absent>=0});
 }
 // singleton-only stores exactly two marginals, not the joint; unsupported query rejects.
 const single=(xs)=>[1,2].map(m=>[xs.filter(x=>!(x&m)).length,xs.filter(x=>x&m).length]);
 const u=[0,0,3,3],v=[0,1,2,3],s=single(u),s2=single(v);charge(o,"control",64);
 const only=(S,T)=>T===0&&(S===1||S===2)?s[S===1?0:1]:null;
 if(JSON.stringify(s)!==JSON.stringify(s2)||product(u,3,o)===product(v,3,o)||only(3,0)!==null||only(1,2)!==null)throw Error("singleton control failed");
 return {workload,d,N,events,used,oracle:o,results,singletonControl:"equal singleton marginals, exact joint product 16 vs 1; joint and conditional refuse"};
}
```

Observed output:
```json
{
  "results": [
    {
      "workload": "stationary",
      "d": 4,
      "N": 64,
      "events": [
        {
          "S": 1,
          "T": 0
        },
        {
          "old": 13,
          "v": 7,
          "i": 11
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 8,
          "v": 11,
          "i": 31
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 7,
          "v": 15,
          "i": 51
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 8,
          "v": 3,
          "i": 7
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 7,
          "v": 7,
          "i": 27
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 13,
          "v": 11,
          "i": 47
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 7,
          "v": 15,
          "i": 3
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 13,
          "v": 3,
          "i": 23
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 0,
          "v": 7,
          "i": 43
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 7,
          "v": 11,
          "i": 63
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 0,
          "v": 15,
          "i": 19
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 7,
          "v": 3,
          "i": 39
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 13,
          "v": 7,
          "i": 59
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 7,
          "v": 11,
          "i": 15
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 13,
          "v": 15,
          "i": 35
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "old": 8,
          "v": 3,
          "i": 55
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 2
        },
        {
          "S": 1,
          "T": 0
        }
      ],
      "used": 225177,
      "oracle": {
        "setup": 192,
        "scan": 12714,
        "sort": 76832,
        "product": 6708,
        "validate": 16,
        "write": 16,
        "control": 64
      },
      "results": [
        {
          "arm": "A",
          "q": 50,
          "hits": 0,
          "misses": 98,
          "coldBytes": 50,
          "peakBytes": 51,
          "finalBytes": 51,
          "cold": {
            "build": 16,
            "validate": 64,
            "write": 64,
            "serializeBytes": 50
          },
          "meter": {
            "build": 4836,
            "validate": 419,
            "write": 1313,
            "serializeBytes": 3516,
            "lookup": 100,
            "scan": 3154,
            "factor": 3062,
            "exponent": 678,
            "verify": 3200,
            "product": 9574
          },
          "service": 13562,
          "absentOldTest": true
        },
        {
          "arm": "B",
          "q": 50,
          "hits": 98,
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
            "build": 3492,
            "validate": 419,
            "write": 726,
            "lookup": 338,
            "scan": 1810,
            "serializeBytes": 44072,
            "factor": 3062,
            "exponent": 678,
            "verify": 3200,
            "product": 9574
          },
          "service": 10525,
          "absentOldTest": true
        },
        {
          "arm": "C",
          "q": 50,
          "hits": 94,
          "misses": 4,
          "coldBytes": 50,
          "peakBytes": 131,
          "finalBytes": 131,
          "cold": {
            "build": 16,
            "validate": 64,
            "write": 64,
            "serializeBytes": 50
          },
          "meter": {
            "build": 3332,
            "validate": 419,
            "write": 207,
            "serializeBytes": 8965,
            "lookup": 323,
            "scan": 1650,
            "factor": 3062,
            "exponent": 678,
            "verify": 3200,
            "product": 9574,
            "evict": 2
          },
          "service": 9673,
          "absentOldTest": true
        }
      ],
      "singletonControl": "equal singleton marginals, exact joint product 16 vs 1; joint and conditional refuse"
    },
    {
      "workload": "alternating",
      "d": 4,
      "N": 64,
      "events": [
        {
          "S": 1,
          "T": 0
        },
        {
          "old": 13,
          "v": 7,
          "i": 11
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 8,
          "v": 11,
          "i": 31
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 7,
          "v": 15,
          "i": 51
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 8,
          "v": 3,
          "i": 7
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 7,
          "v": 7,
          "i": 27
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 13,
          "v": 11,
          "i": 47
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 7,
          "v": 15,
          "i": 3
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 13,
          "v": 3,
          "i": 23
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 0,
          "v": 7,
          "i": 43
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 7,
          "v": 11,
          "i": 63
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 0,
          "v": 15,
          "i": 19
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 7,
          "v": 3,
          "i": 39
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 13,
          "v": 7,
          "i": 59
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 7,
          "v": 11,
          "i": 15
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 13,
          "v": 15,
          "i": 35
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "old": 8,
          "v": 3,
          "i": 55
        },
        {
          "S": 2,
          "T": 4
        },
        {
          "S": 4,
          "T": 8
        },
        {
          "S": 8,
          "T": 1
        },
        {
          "S": 8,
          "T": 0
        }
      ],
      "used": 232138,
      "oracle": {
        "setup": 192,
        "scan": 12714,
        "sort": 76832,
        "product": 6708,
        "validate": 16,
        "write": 16,
        "control": 64
      },
      "results": [
        {
          "arm": "A",
          "q": 50,
          "hits": 0,
          "misses": 98,
          "coldBytes": 50,
          "peakBytes": 51,
          "finalBytes": 51,
          "cold": {
            "build": 16,
            "validate": 64,
            "write": 64,
            "serializeBytes": 50
          },
          "meter": {
            "build": 4836,
            "validate": 419,
            "write": 1313,
            "serializeBytes": 3516,
            "lookup": 100,
            "scan": 3154,
            "factor": 3678,
            "exponent": 592,
            "verify": 3200,
            "product": 9960
          },
          "service": 14092,
          "absentOldTest": true
        },
        {
          "arm": "B",
          "q": 50,
          "hits": 98,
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
            "build": 3492,
            "validate": 419,
            "write": 726,
            "lookup": 338,
            "scan": 1810,
            "serializeBytes": 44072,
            "factor": 3678,
            "exponent": 592,
            "verify": 3200,
            "product": 9960
          },
          "service": 11055,
          "absentOldTest": true
        },
        {
          "arm": "C",
          "q": 50,
          "hits": 0,
          "misses": 98,
          "coldBytes": 50,
          "peakBytes": 133,
          "finalBytes": 131,
          "cold": {
            "build": 16,
            "validate": 64,
            "write": 64,
            "serializeBytes": 50
          },
          "meter": {
            "build": 4836,
            "validate": 419,
            "write": 1375,
            "serializeBytes": 9002,
            "lookup": 229,
            "scan": 3154,
            "factor": 3678,
            "exponent": 592,
            "verify": 3200,
            "product": 9960,
            "evict": 96
          },
          "service": 14379,
          "absentOldTest": true
        }
      ],
      "singletonControl": "equal singleton marginals, exact joint product 16 vs 1; joint and conditional refuse"
    }
  ],
  "failure": null
}
```

Next: d4 edit-heavy then d6 only where remaining precharge can cover the group; efficient exact oracle and cheaper verification may be needed. Do not infer a general crossover or claim completion. Preserve both versions and negative cases.