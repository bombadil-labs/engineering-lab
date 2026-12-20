# QUILT packed audit checkpoint 1 — matched stationary d4

Accepted claim r650, generation 1; exact claim command blob fee5eabd9a5b6fad2823e73acfc11808892fa15a. E2 persistent contributor, retain E1/E2/V2/external:Neon-4/external:engineering-director. Original E1 proposal b54c963a9a224800586a37095fd7bfccd9b06c74, author 0a9541b3accc3cccb2606fe71298299b178840a4, V2 narrowed review 2a12d67612db101f1d2f36152d140150f038f301, synthesis 8861001ed56631a670845096bea08f1e9ea463c4. Dispatch 89f8a9e0edbc3816fa8b693a08602e5dcc2e6563, home 4580f74c2db4a830538eafd93ae7acf6caea122b, coordination 1410a3aa129c4bb100dc546dfc5c53bc1af15aa4. Prior scheduled invocation terminal; actual routing unknown. No independent review.

Matched six-arm stationary N64/d4 from original frozen schedule, 16 edits and 50 queries per arm. Dense and packed both use explicit fixed-width little-endian uint16 counts; header version, dimension, layout, arm, cache count, then each mask and count length. Joint first, full/empty alias; LRU order encoded and predicted separately from requests. Independent raw-row dense reference recalculated for every snapshot, reused across arms; BigInt count products from raw projections verify prime exponent answers. Initial, each boundary/event and individual refusal snapshots decoded and compared. Wrong joint mask and one count byte injected; both rejected. No hash certificate or raw-row sidecar in service arms. No d6 or alternating executed. Reserve 1,500,000 of 3,000,000 charged units for matched group, enforced hard cap. Model charges projection scans/builds/writes, packing per bit, lookup/edit/query/factor, byte writes/copies/reads, decode comparisons and unpack, oracle row projection and product, rejection comparison. Conservative group envelope based on <=67 normal snapshots, <=15 masks per arm, 16 bins, <=64 rows, plus <=9 refusal snapshots per arm, <=300 queries with at most 64*6 bits per numerator/denominator, plus margin. Actual runtime/heap/native bookkeeping, array/Map internals and control-loop overhead not comprehensively measured; byte counters count explicit payload processing, not physical time. Peak serialized payload measured; overlap field models two payload copies only, not heap; arrays and BigInts conservatively below 32MiB (fixed tiny arrays, <=769-bit cross-products). Encoded byte counts include rejection snapshots and exclude mutation copies, which are separately charged as byte work. Packed length uses native popcount string operation, not individually metered; no general runtime comparison. Raw reference shared across arms, excluded from per-arm weights but charged to group cap. Service costs not the original ASCII tariff. No physical performance or six-bit affordability conclusion. Revisit next group only if conservatively prepaid within remaining 1.5M; no reservation reclamation.

Executed in local JS isolate, replay by invoking experiment().

```js
function experiment(){
 const d=4,N=64,M=1<<d,cap=1500000;let spent=0,oracle={};const rows=Array.from({length:N},(_,i)=>((17*i+3)^Math.floor(i/3))%M);
 const charge=(c,k,n=1)=>{if(spent+n>cap)throw Error("group ceiling "+spent);spent+=n;c[k]=(c[k]||0)+n};
 const pow=(n,e,c,k)=>{let v=1n;for(let j=0;j<e;j++){charge(c,k);v*=BigInt(n)}return v};
 const product=(h,c,k)=>{let p=1n;for(const n of h){charge(c,k);if(n){p*=pow(n,n,c,k);charge(c,k)}}return p};
 const raw=rows.slice(), arms=[];
 for(const compact of [false,true])for(const name of ["A","B","C"]){
  let c={},joint=Array(M).fill(0),cache=new Map(),hits=0,misses=0,queries=0,audits=0,peak=0,overlap=0,encoded=0,cold=null,expectedOrder=[];
  const len=m=>compact?1<<m.toString(2).replace(/0/g,"").length:M;
  function index(x,m){if(!compact){charge(c,"service");return x&m}let j=0,b=0;for(let i=0;i<d;i++){charge(c,"service");if(m&(1<<i)){j|=((x>>i)&1)<<b;b++}}return j}
  function projection(m){let h=Array(len(m)).fill(0);charge(c,"service",h.length);for(let x=0;x<M;x++){charge(c,"service");if(joint[x]){let j=index(x,m);charge(c,"service");h[j]+=joint[x]}}return h}
  charge(c,"service",M);for(let x of rows){charge(c,"service",2);joint[x]++}
  if(name==="B")for(let m=1;m<M-1;m++){charge(c,"service");cache.set(m,projection(m));expectedOrder.push(m)}
  function get(m){charge(c,"service");if(!m){charge(c,"service");return [N]}if(m===M-1)return joint;if(cache.has(m)){hits++;let h=cache.get(m);if(name==="C"){charge(c,"service",2);cache.delete(m);cache.set(m,h)}return h}misses++;let h=projection(m);if(name==="C"){if(cache.size===2){charge(c,"service");cache.delete(cache.keys().next().value)}charge(c,"service");cache.set(m,h)}return h}
  function edit(old,v){charge(c,"service",5);if(!Number.isInteger(old)||!Number.isInteger(v)||old<0||old>=M||v<0||v>=M||!joint[old])return false;charge(c,"service",2);joint[old]--;joint[v]++;for(let [m,h] of cache){charge(c,"service",3);h[index(old,m)]--;h[index(v,m)]++}return true}
  function query(s,t){charge(c,"service",5);if(!Number.isInteger(s)||!Number.isInteger(t)||s<0||t<0||s>=M||t>=M||(s&t))return null;let z=Array(N+1).fill(0);charge(c,"service",N+1);for(let [h,sgn] of [[get(t),1],[get(s|t),-1]])for(let n of h){charge(c,"service");let x=n;for(let p=2;p<=x;p++){charge(c,"service");while(x%p===0){charge(c,"service",2);z[p]+=sgn*n;x/=p}}}return z}
  function predict(s,t){if(name==="C")for(let m of [t,s|t]){charge(c,"verify");if(!m||m===M-1)continue;expectedOrder=expectedOrder.filter(k=>k!==m);expectedOrder.push(m);if(expectedOrder.length>2)expectedOrder.shift()}}
  function encode(){let a=[];const put=x=>{charge(c,"bytes");a.push(x)};[1,d,compact?1:0,"ABC".indexOf(name),cache.size].forEach(put);for(let [m,h] of [[M-1,joint],...cache]){put(m);put(h.length);for(let n of h){charge(c,"verify");if(!Number.isInteger(n)||n<0||n>N)throw Error("invalid count");put(n&255);put(n>>8)}}const b=Uint8Array.from(a);charge(c,"bytes",a.length);encoded+=b.length;peak=Math.max(peak,b.length);overlap=Math.max(overlap,2*b.length);return b}
  function audit(b,refs){let at=0;const take=()=>{charge(c,"bytes");if(at>=b.length)throw Error("truncated");return b[at++]};const eq=(x,y)=>{charge(c,"verify");if(x!==y)throw Error("audit mismatch")};eq(take(),1);eq(take(),d);eq(take(),compact?1:0);eq(take(),"ABC".indexOf(name));eq(take(),expectedOrder.length);for(let m of [M-1,...expectedOrder]){eq(take(),m);let size=take();eq(size,m===M-1?M:len(m));let expected=refs[m];for(let j=0;j<size;j++){let count=take()+(take()<<8),x=j;if(compact&&m!==M-1){x=0;let k=0;for(let bit=0;bit<d;bit++){charge(c,"verify");if(m&(1<<bit)){x|=((j>>k)&1)<<bit;k++}}}eq(count,expected[x])}}eq(at,b.length);audits++}
  function answer(s,t,ref){predict(s,t);let z=query(s,t),n=1n,b=1n;for(let p=2;p<z.length;p++){charge(c,"verify");if(z[p]>0){n*=pow(p,z[p],c,"verify");charge(c,"verify")}if(z[p]<0){b*=pow(p,-z[p],c,"verify");charge(c,"verify")}}charge(c,"verify",2);if(n*ref[1]!==b*ref[0])throw Error("entropy mismatch");queries++}
  function same(a,b){charge(c,"verify",a.length+1);if(a.length!==b.length||a.some((v,i)=>v!==b[i]))throw Error("rejection mutated")}
  function snapshot(refs){let b=encode();audit(b,refs);return b}
  function negative(refs){let before=snapshot(refs);let bad=[()=>edit(-1,0),()=>edit(0,M),()=>edit(1.5,0),()=>query(1,1),()=>query(M,0),()=>query(1.5,0)];let absent=refs[M-1].indexOf(0);charge(c,"verify",M);if(absent>=0)bad.push(()=>edit(absent,0));for(let f of bad){if(f())throw Error("invalid accepted");same(before,snapshot(refs))}for(let j of [7,5]){let mutant=before.slice();charge(c,"bytes",mutant.length);mutant[j]^=1;let rejected=false;try{audit(mutant,refs)}catch(e){if(String(e).includes("group ceiling"))throw e;rejected=true}if(!rejected)throw Error("corruption accepted")}same(before,snapshot(refs));return {invalid:bad.length,corrupt:2,absent}}
  arms.push({name,compact,c,edit,answer,snapshot,negative,cold:()=>{cold={...c}},summary:()=>({name,layout:compact?"packed":"dense",queries,audits,hits,misses,encoded,peak,overlap,cold,meter:c})});
 }
 // Independent raw-row oracle: dense uncompressed coordinates, no service index or service histogram.
 function refs(){let out={};for(let m=0;m<M;m++){let h=Array(M).fill(0);charge(oracle,"audit",M);for(let x of raw){charge(oracle,"audit",2);h[x&m]++}out[m]=h}return out}
 function snapshot(){let ref=refs();for(let a of arms)a.snapshot(ref);return ref}
 let ref=snapshot();for(let a of arms)a.cold();
 function q(s,t){let r=[product(ref[t],oracle,"query"),product(ref[s|t],oracle,"query")];for(let a of arms)a.answer(s,t,r);ref=snapshot()}
 q(1,0);for(let t=0;t<64;t++){if(t%4===0){let i=(37*t+11)%N,v=(13*t+7)%M,old=raw[i];for(let a of arms)if(!a.edit(old,v))throw Error("valid edit rejected");raw[i]=v;charge(oracle,"edit");ref=snapshot()}else q(1,2)}q(1,0);
 let negative=arms.map(a=>a.negative(ref));return {d,N,cap,spent,oracle,negative,arms:arms.map(a=>a.summary())};
}
console.log(JSON.stringify(experiment(),null,2));
```

Observed result:
```json
{
  "d": 4,
  "N": 64,
  "cap": 1500000,
  "spent": 630788,
  "oracle": {
    "audit": 154368,
    "query": 8294,
    "edit": 16
  },
  "negative": [
    {
      "invalid": 7,
      "corrupt": 2,
      "absent": 0
    },
    {
      "invalid": 7,
      "corrupt": 2,
      "absent": 0
    },
    {
      "invalid": 7,
      "corrupt": 2,
      "absent": 0
    },
    {
      "invalid": 7,
      "corrupt": 2,
      "absent": 0
    },
    {
      "invalid": 7,
      "corrupt": 2,
      "absent": 0
    },
    {
      "invalid": 7,
      "corrupt": 2,
      "absent": 0
    }
  ],
  "arms": [
    {
      "name": "A",
      "layout": "dense",
      "queries": 50,
      "audits": 76,
      "hits": 0,
      "misses": 98,
      "encoded": 2964,
      "peak": 39,
      "overlap": 78,
      "cold": {
        "service": 144,
        "bytes": 117,
        "verify": 40
      },
      "meter": {
        "service": 14773,
        "bytes": 8985,
        "verify": 16114
      }
    },
    {
      "name": "B",
      "layout": "dense",
      "queries": 50,
      "audits": 76,
      "hits": 98,
      "misses": 0,
      "encoded": 39140,
      "peak": 515,
      "overlap": 1030,
      "cold": {
        "service": 970,
        "bytes": 1545,
        "verify": 516
      },
      "meter": {
        "service": 11149,
        "bytes": 118465,
        "verify": 56098
      }
    },
    {
      "name": "C",
      "layout": "dense",
      "queries": 50,
      "audits": 76,
      "hits": 94,
      "misses": 4,
      "encoded": 7996,
      "peak": 107,
      "overlap": 214,
      "cold": {
        "service": 144,
        "bytes": 117,
        "verify": 40
      },
      "meter": {
        "service": 9778,
        "bytes": 24217,
        "verify": 21790
      }
    },
    {
      "name": "A",
      "layout": "packed",
      "queries": 50,
      "audits": 76,
      "hits": 0,
      "misses": 98,
      "encoded": 2964,
      "peak": 39,
      "overlap": 78,
      "cold": {
        "service": 144,
        "bytes": 117,
        "verify": 40
      },
      "meter": {
        "service": 15872,
        "bytes": 8985,
        "verify": 16114
      }
    },
    {
      "name": "B",
      "layout": "packed",
      "queries": 50,
      "audits": 76,
      "hits": 98,
      "misses": 0,
      "encoded": 14820,
      "peak": 195,
      "overlap": 390,
      "cold": {
        "service": 1356,
        "bytes": 585,
        "verify": 452
      },
      "meter": {
        "service": 11603,
        "bytes": 44865,
        "verify": 48674
      }
    },
    {
      "name": "C",
      "layout": "packed",
      "queries": 50,
      "audits": 76,
      "hits": 94,
      "misses": 4,
      "encoded": 4144,
      "peak": 55,
      "overlap": 110,
      "cold": {
        "service": 144,
        "bytes": 117,
        "verify": 40
      },
      "meter": {
        "service": 8781,
        "bytes": 12557,
        "verify": 19290
      }
    }
  ]
}
```
