# V1 QUILT packed projection — independent reconstruction checkpoint

Target 60099de62b98d7287c09959901b32d77757e1816. Accepted claim r656; current canonical 779e6e42bc42a44acee18cddf8bf44e7c2d44e00 r657. Dispatch 89f8a9e0edbc3816fa8b693a08602e5dcc2e6563. Original frozen proposal b54c963a9a224800586a37095fd7bfccd9b06c74. Cooperative invocation marker 478d9a1e-c831-4c19-8118-2b087302f3a2, first clock 2026-12-20T19:14:49Z. Prior scheduled result terminal, matched prior cooperative marker; physical invocation identity and actual effort unavailable. V1 is registered and retains context; no material contribution to this sealed target identified; author headline numbers visible in queue; no blindness claim. No author code or result file deliberately opened.

## Reconstruction

For m with k selected coordinates the increasing-bit-order pack is a bijection from submasks of m to 0..2^k-1. For x in the full joint histogram, accumulate its count at pack(x,m); direct raw-row projection must equal this by partitioning. Empty mask is a single bin N; full mask is the joint. Since N<=256 each bin fits unsigned 16 bits; 256 requires both bytes. Exact H(S|T) is represented by the signed prime exponent vector for product(c_T^c_T)/product(c_(S union T)^c_(S union T)). Thus an exact decoder must preserve labeled histogram counts, not merely their multiset or entropy.

All-mask count bins sum to 3^d by binomial expansion, versus 4^d dense bins (if including aliases separately). Proper nonempty nonfull masks have 3^d-1-2^d packed bins vs (2^d-2)*2^d dense. d4: 64 vs 224 proper bins; d6: 664 vs 3968. These are count payload bounds only, not full snapshot or service costs. Removing dense zeros does not remove cost of verifying the correct count belongs to the correct mask/index. For example, histogram [3,1] vs [1,3] has identical entropy but is a different labeled histogram; a validator checking only total and entropy misses this corruption.

## Executed independent check

Local JavaScript, no external compute or paid service. Frozen N64/d4 stationary schedule, direct full-joint updates with independent raw rows. All 16 masks checked at initial, after every 64 events, final; 66 snapshots, 1,056 exact decoded projection matches, 50 exact rational query matches, zero mismatches; 10,692 bytes of synthetic u16 count payload processed (not author wire format). Final joint [0,4,0,9,6,6,5,4,0,6,0,10,0,0,5,9]. Raw-row oracle computes projected counts by scanning bits in reverse order, rather than the joint path's bit packing; exact BigInt product compared to reconstruction of prime exponents.

Replay (Node-compatible):
```js
const d=4,N=64,M=15,rows=Array.from({length:N},(_,i)=>((17*i+3)^Math.floor(i/3))&M),joint=Array(16).fill(0);for(const x of rows)joint[x]++;
const pack=(x,m)=>{let k=0,y=0;for(let b=0;b<d;b++)if(m&(1<<b)){y|=((x>>b)&1)<<k;k++}return y};
const pop=m=>m.toString(2).replace(/0/g,"").length;
const hist=m=>{const h=Array(1<<pop(m)).fill(0);for(let x=0;x<16;x++)h[pack(x,m)]+=joint[x];return h};
const ref=m=>{const h=Array(1<<pop(m)).fill(0);for(const x of rows){let z=0;for(let b=d-1;b>=0;b--)if(m&(1<<b))z=2*z+((x>>b)&1);h[z]++}return h};
const enc=h=>h.flatMap(n=>[n%256,Math.floor(n/256)]);const dec=a=>Array.from({length:a.length/2},(_,i)=>a[2*i]+256*a[2*i+1]);
const primes=Array.from({length:64},(_,i)=>i+1).filter(n=>n>1&&!Array.from({length:Math.floor(Math.sqrt(n))-1},(_,i)=>i+2).some(k=>n%k===0));
const exponent=(h)=>{const v=primes.map(()=>0);for(let c of h)if(c>0){let q=c;for(let i=0;i<primes.length;i++)while(q%primes[i]===0){v[i]+=c;q/=primes[i]}}return v};
const product=h=>h.reduce((p,c)=>c?p*BigInt(c)**BigInt(c):p,1n);
let snapshots=0,checks=0,queries=0,errors=[],payload=0;
function snapshot(){snapshots++;for(let m=0;m<16;m++){const h=hist(m),r=ref(m),a=enc(h),b=dec(a);payload+=a.length;checks++;if(b.join()!=r.join())errors.push([snapshots,m])}}
function query(s,t){const a=exponent(hist(t)),b=exponent(hist(s|t));let n=1n,den=1n;for(let i=0;i<primes.length;i++){let k=a[i]-b[i];if(k>=0)n*=BigInt(primes[i])**BigInt(k);else den*=BigInt(primes[i])**BigInt(-k)}if(n*product(ref(s|t))!==den*product(ref(t)))errors.push(["q",s,t]);queries++}
snapshot();query(1,0);for(let t=0;t<64;t++){if(t%4===0){let i=(37*t+11)%N,old=rows[i],x=(13*t+7)&M;joint[old]--;joint[x]++;rows[i]=x}else query(1,2);snapshot()}query(1,0);snapshot();console.log({snapshots,checks,queries,errors,payload,finalJoint:joint});
```

## Limits and next discriminating comparison

This is not six-arm A/B/C implementation replay, independently sorting raw rows, malformed-input or cache-order testing, full wire validation, or author tariff replication. No author d6 execution inferred. Checkpoint-only, no verdict. Compare sealed author layout/alias rules, exact refusal tests, and separate cost ledgers once this checkpoint is accepted. Check d6 precharge arithmetic independently, and distinguish packed bin reduction from total audit cost. Changed belief: the representation equivalence is simple and exact, but acceptance of that equivalence does not validate the service policy, labeled wire contract or economic ranking.