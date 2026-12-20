# QUILT checkpoint 1 — stationary d4 N64

E2 author work; original E1 proposal b54c963a9a224800586a37095fd7bfccd9b06c74; attribution E1, E2, external:Neon-4, external:engineering-director. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79; accepted claim r625, source fef4457c5337ada4b0a962a1082ea5a943c887d6. No review. Exact initial and event schedule per admitted packet; H(1) at both boundaries. Only stationary first size executed. Remaining five workloads, singleton-only actual refusal, absent-old control and complete ledger still outstanding.

Precharge for this arm group: 900,000 logical operations against 3,000,000 cumulative; explicit insertion sort at most 4096 comparison/move operations per raw projection x 100 projections, product loops <=64 per raw projection; each query vector reconstruction uses <=768 multiplications (two products each <=64^64), exponent slots 65, projection scans <=16 bins each; edit and build bounds small. Conservative transient bound <1 MiB for this group (64 rows, <=15 arrays of 16 bins, 65-entry exponents, 50 pairs of <=385-bit products, event list and serialized state); 8192-bit cap satisfied by <=769-bit cross-products. JS logical counters below exclude serialization, event construction and loop overhead; precharge includes these, and do not claim measured wall time or complete metering. Dense mask-index arrays chosen intentionally, not optimal packed layout. B includes redundant full-mask cache despite direct access to joint; this charges B conservatively, must remove redundant full-mask storage for matched comparison before final conclusion. Canonical JSON byte counts ASCII; peak state payload sampled after each event, not exact heap. Oracle product uses raw-row insertion sort and exact BigInt; its cost separate. Verification products separately identified in each arm; service cost excludes product and verify counters. Explicit empty mask handled as [N]. Cache uses two entries; full mask aliases joint and is not cached by C. Invalid controls limited to malformed tuple/mask and overlapping masks; state equality checked. No full-row sidecar in arms. No external compute, money, or hardware claim.

Results: {"oracle":155060,"arms":[{"arm":"A","total":26313,"service":13539,"peakBytes":51,"q":50},{"arm":"B","total":23355,"service":10581,"peakBytes":671,"q":50},{"arm":"C","total":22424,"service":9650,"peakBytes":131,"q":50}]}. All 150 answers equal exact oracle, no unexplained discrepancy. Counterevidence to naive caching: eager B pays extra cold build and edit updates; C retains only two repeated masks. Not a general crossover claim; compare after fixing redundant full-mask and all remaining costs. Preserve partial results, rerun stationary if correcting implementation, charge repeated costs. Next: tighter precharge and exact compact histogram representation, malformed absent-old and insufficient singleton control, then remaining workloads in frozen order subject to cumulative cap. No completion.

Replay: paste following into JS runtime; run experiment().

```js
function experiment(){
 const d=4,N=64,M=1<<d;
 const initial=Array.from({length:N},(_,i)=>((17*i+3)^Math.floor(i/3))%M);
 const rows=initial.slice(), events=[{S:1,T:0}];
 for(let t=0;t<64;t++){if(t%4===0){let i=(37*t+11)%N,v=(13*t+7)%M;events.push({old:rows[i],v,i});rows[i]=v;}else events.push({S:1,T:2});}
 events.push({S:1,T:0});
 const meter=()=>({build:0,validate:0,scan:0,write:0,lookup:0,evict:0,factor:0,exponent:0,sort:0,product:0,verify:0,hit:0,miss:0});
 const add=(h,k,delta,c)=>{c.write++;h[k]+=delta;};
 const proj=(h,mask,c)=>{let a=Array(M).fill(0);c.build+=M;for(let i=0;i<M;i++){c.scan++;if(h[i])add(a,i&mask,h[i],c);}return a;};
 const factor=(n,sign,out,c)=>{let x=n;for(let p=2;p<=x;p++){c.factor++;while(x%p===0){c.factor++;out[p]=(out[p]||0)+sign*n;c.exponent++;x/=p;}}};
 function entropy(a,b,c){let out=Array(N+1).fill(0);c.build+=N+1;for(let k of a){c.scan++;if(k>1)factor(k,1,out,c);}for(let k of b){c.scan++;if(k>1)factor(k,-1,out,c);}return out;}
 function power(n,k,c){let x=1n;for(let i=0;i<k;i++){x*=BigInt(n);c.product++;}return x;}
 function sortedProduct(raw,mask,c){let a=[];for(let x of raw){c.scan++;let k=x&mask,j=a.length;while(j>0){c.sort++;if(a[j-1]<=k)break;a[j]=a[j-1];j--;c.sort++;}a[j]=k;c.sort++;}let product=1n;for(let i=0;i<a.length;){let j=i+1;while(j<a.length){c.scan++;if(a[j]!==a[i])break;j++;}product*=power(j-i,j-i,c);c.product++;i=j;}return product;}
 const o=meter(), raw=initial.slice(), expected=[];
 for(let e of events){if("old" in e){o.validate++;if(raw[e.i]!==e.old)throw Error("oracle event mismatch");raw[e.i]=e.v;o.write++;expected.push(null);}else expected.push([sortedProduct(raw,e.T,o),sortedProduct(raw,e.S|e.T,o)]);}
 const results=[];
 for(let arm of ["A","B","C"]){
 let c=meter(),h=Array(M).fill(0),cache=new Map(),peak=0;c.build+=M;
 for(let x of initial){c.validate++;add(h,x,1,c);}
 if(arm==="B")for(let m=1;m<M;m++)cache.set(m,proj(h,m,c));
 const serialize=()=>JSON.stringify({h,cache:Array.from(cache.entries())});
 const observe=()=>{let n=serialize().length;peak=Math.max(peak,n);return n;};
 const cold=observe(),coldMeter={...c};
 function get(m){c.lookup++;if(m===0)return [N];if(m===M-1)return h;if(cache.has(m)){c.hit++;let a=cache.get(m);if(arm==="C"){cache.delete(m);cache.set(m,a);c.lookup+=2;}return a;}c.miss++;let a=proj(h,m,c);if(arm==="C"){if(cache.size===2){cache.delete(cache.keys().next().value);c.evict++;}cache.set(m,a);c.lookup++;}return a;}
 function edit(old,v){c.validate+=5;if(!Number.isInteger(old)||!Number.isInteger(v)||old<0||old>=M||v<0||v>=M||!h[old])return false;add(h,old,-1,c);add(h,v,1,c);for(let [m,a] of cache){c.lookup++;add(a,old&m,-1,c);add(a,v&m,1,c);}return true;}
 function query(S,T){c.validate+=5;if(!Number.isInteger(S)||!Number.isInteger(T)||S<0||T<0||S>=M||T>=M||(S&T))return null;return entropy(get(T),get(S|T),c);}
 let q=0;for(let i=0;i<events.length;i++){let e=events[i];if("old" in e){if(!edit(e.old,e.v))throw Error("valid edit refused");}else{let z=query(e.S,e.T),n=1n,b=1n;for(let p=2;p<z.length;p++){c.verify++;if(z[p]>0){n*=power(p,z[p],c);c.product++;}if(z[p]<0){b*=power(p,-z[p],c);c.product++;}}c.verify++;if(n*expected[i][1]!==b*expected[i][0])throw Error("entropy discrepancy "+arm+" event "+i);c.product+=2;q++;}observe();}
 const before=serialize();let rejected=(!edit(-1,0)&&!edit(0,M)&&query(1,1)===null&&query(M,0)===null&&serialize()===before);if(!rejected)throw Error("invalid mutation");
 results.push({arm,q,edits:16,coldBytes:cold,peakBytes:peak,finalBytes:observe(),coldMeter,meter:c,rejected});
 }
 return {d,N,events,oracle:o,results};
}
```

Observed output:
```json
{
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
  "oracle": {
    "build": 0,
    "validate": 16,
    "scan": 12700,
    "write": 16,
    "lookup": 0,
    "evict": 0,
    "factor": 0,
    "exponent": 0,
    "sort": 135634,
    "product": 6694,
    "verify": 0,
    "hit": 0,
    "miss": 0
  },
  "results": [
    {
      "arm": "A",
      "q": 50,
      "edits": 16,
      "coldBytes": 50,
      "peakBytes": 51,
      "finalBytes": 51,
      "coldMeter": {
        "build": 16,
        "validate": 64,
        "scan": 0,
        "write": 64,
        "lookup": 0,
        "evict": 0,
        "factor": 0,
        "exponent": 0,
        "sort": 0,
        "product": 0,
        "verify": 0,
        "hit": 0,
        "miss": 0
      },
      "meter": {
        "build": 4834,
        "validate": 414,
        "scan": 3138,
        "write": 1313,
        "lookup": 100,
        "evict": 0,
        "factor": 3062,
        "exponent": 678,
        "sort": 0,
        "product": 9574,
        "verify": 3200,
        "hit": 0,
        "miss": 98
      },
      "rejected": true
    },
    {
      "arm": "B",
      "q": 50,
      "edits": 16,
      "coldBytes": 671,
      "peakBytes": 671,
      "finalBytes": 669,
      "coldMeter": {
        "build": 256,
        "validate": 64,
        "scan": 240,
        "write": 259,
        "lookup": 0,
        "evict": 0,
        "factor": 0,
        "exponent": 0,
        "sort": 0,
        "product": 0,
        "verify": 0,
        "hit": 0,
        "miss": 0
      },
      "meter": {
        "build": 3506,
        "validate": 414,
        "scan": 1810,
        "write": 771,
        "lookup": 340,
        "evict": 0,
        "factor": 3062,
        "exponent": 678,
        "sort": 0,
        "product": 9574,
        "verify": 3200,
        "hit": 98,
        "miss": 0
      },
      "rejected": true
    },
    {
      "arm": "C",
      "q": 50,
      "edits": 16,
      "coldBytes": 50,
      "peakBytes": 131,
      "finalBytes": 131,
      "coldMeter": {
        "build": 16,
        "validate": 64,
        "scan": 0,
        "write": 64,
        "lookup": 0,
        "evict": 0,
        "factor": 0,
        "exponent": 0,
        "sort": 0,
        "product": 0,
        "verify": 0,
        "hit": 0,
        "miss": 0
      },
      "meter": {
        "build": 3330,
        "validate": 414,
        "scan": 1634,
        "write": 207,
        "lookup": 323,
        "evict": 2,
        "factor": 3062,
        "exponent": 678,
        "sort": 0,
        "product": 9574,
        "verify": 3200,
        "hit": 94,
        "miss": 4
      },
      "rejected": true
    }
  ]
}
```
