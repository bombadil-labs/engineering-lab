# Matched d4 consumer checkpoint

Precharge 598cd6e56235cbb66243682665abf97c562ebf39; cumulative 2,600,000 reserved, no reclamation. Local JS executed once. Source schedule and wire layout pinned in precharge. Independent frozen schedule checks are not authentication of external input. Reference cost shared; explicit tariff not equivalent to parent. No d6; no physical timing or independent review. Any blocked result is not a consumer ranking.

```json
{
  "out": {
    "snapshots": 67,
    "queries": 50,
    "builds": 17,
    "controls": {
      "A stale epoch": true,
      "A stale relabeled epoch": true,
      "C stale epoch": true,
      "C stale relabeled epoch": true,
      "A missing source": true,
      "A same epoch equal entropy permutation": true,
      "A invalid edit unchanged": true,
      "A corrupted input sequence": true,
      "C missing source": true,
      "C same epoch equal entropy permutation": true,
      "C invalid edit unchanged": true,
      "C corrupted input sequence": true,
      "C swapped cache order": true
    },
    "arms": {
      "A": {
        "hits": 0,
        "misses": 98
      },
      "C": {
        "hits": 94,
        "misses": 4
      }
    },
    "status": "ok"
  },
  "cursor": {
    "phase": "done",
    "t": 63
  },
  "spent": 198263,
  "counts": {
    "setup": 10000,
    "A.service": 21241,
    "C.service": 15249,
    "reference": 15895,
    "rawOracle": 66436,
    "A.bytes": 8267,
    "A.verify": 19775,
    "C.bytes": 11645,
    "C.verify": 22517,
    "order": 400,
    "queryOracle": 6694,
    "source": 144
  },
  "limit": 2000000
}
```

Replay:
```js
function experiment(){
 const N=64,M=16,limit=2000000,counts={},out={snapshots:0,queries:0,builds:0,controls:{},arms:{}},cursor={phase:"setup",t:-1};let spent=0;
 function tick(k,n=1){if(spent+n>limit)throw Error("budget");spent+=n;counts[k]=(counts[k]||0)+n}
 function eq(a,b,k){tick(k);if(a!==b)throw Error("mismatch "+k+" "+a+" "+b)}
 const rows=Array.from({length:N},(_,i)=>((17*i+3)^Math.floor(i/3))&15),labels=Array.from({length:M},(_,m)=>Array.from({length:M},(_,x)=>x).filter(x=>(x&m)===x));tick("setup",10000);
 let ref,epoch=0,expectedOrder=[];
 function index(x,m,k){tick(k,4);let y=0,j=0;for(let b=1;b<M;b<<=1)if(m&b){if(x&b)y|=1<<j;j++}return y}
 function rebuild(){const h=Array(M);h[15]=Array(M).fill(0);tick("reference",M);for(const x of rows){tick("reference",2);h[15][x]++}for(let m=14;m>=0;m--){let b=1;while(m&b){tick("reference");b<<=1}const p=m|b;h[m]=labels[m].map(x=>{tick("reference",4);return h[p][index(x,p,"reference")]+h[p][index(x|b,p,"reference")]})}for(let m=0;m<M;m++){const direct=Array(M).fill(0);tick("rawOracle",M);for(const x of rows){tick("rawOracle",3);direct[x&m]++}for(let x=0;x<M;x++)eq(direct[x],(x&m)===x?h[m][index(x,m,"rawOracle")]:0,"rawOracle")}out.builds++;return {epoch,h}}
 function prod(name,packed){const k=name+".",joint=Array(M).fill(0),cache=new Map();let hits=0,misses=0;tick(k+"service",M);for(let x of rows){tick(k+"service",2);joint[x]++}
 const idx=(x,m)=>packed?index(x,m,k+"service"):(tick(k+"service"),x&m);
 function get(m){tick(k+"service");if(!m)return [N];if(m===15)return joint;if(cache.has(m)){hits++;let h=cache.get(m);cache.delete(m);cache.set(m,h);tick(k+"service",2);return h}misses++;let h=Array(packed?labels[m].length:M).fill(0);tick(k+"service",h.length);for(let x=0;x<M;x++){tick(k+"service");if(joint[x]){h[idx(x,m)]+=joint[x];tick(k+"service")}}if(packed){if(cache.size===2){cache.delete(cache.keys().next().value);tick(k+"service")}cache.set(m,h);tick(k+"service")}return h}
 function edit(old,v){tick(k+"service",5);if(!Number.isInteger(old)||!Number.isInteger(v)||old<0||v<0||old>=M||v>=M||!joint[old])return false;joint[old]--;joint[v]++;tick(k+"service",2);for(let [m,h] of cache){h[idx(old,m)]--;h[idx(v,m)]++;tick(k+"service",3)}return true}
 function encode(){const a=[1,4,packed?1:0,packed?2:0,cache.size];tick(k+"bytes",5);for(let [m,h] of [[15,joint],...cache]){a.push(m,h.length);tick(k+"bytes",2);for(let n of h){if(!Number.isInteger(n)||n<0||n>N)throw Error("count");a.push(n&255,n>>8);tick(k+"bytes",2);tick(k+"verify")}}tick(k+"bytes",a.length);return Uint8Array.from(a)}
 function factors(h){const z=Array(N+1).fill(0);tick(k+"service",N+1);for(let n of h){tick(k+"service");let x=n;for(let p=2;p<=x;p++){tick(k+"service");while(x%p===0){z[p]+=n;x/=p;tick(k+"service",2)}}}return z}
 function query(s,t){tick(k+"service",5);if(!Number.isInteger(s)||!Number.isInteger(t)||s<0||t<0||s>=M||t>=M||(s&t))return null;const a=factors(get(t)),b=factors(get(s|t));return a.map((x,i)=>(tick(k+"service"),x-b[i]))}
 return {name,packed,edit,query,encode,stats:()=>({hits,misses})}}
 const A=prod("A",false),C=prod("C",true),arms=[A,C];
 function audit(a,b,source=ref,order=expectedOrder){const k=a.name+".",expected=a.packed?order:[];if(!source||source.epoch!==epoch)throw Error("source absent or stale");let at=0;const take=()=>{tick(k+"bytes");if(at>=b.length)throw Error("truncated");return b[at++]};const check=(x,y)=>eq(x,y,k+"verify");for(let v of [1,4,a.packed?1:0,a.packed?2:0,expected.length])check(take(),v);for(let m of [15,...expected]){check(take(),m);const n=take();check(n,a.packed?labels[m].length:M);for(let j=0;j<n;j++){let x=a.packed?labels[m][j]:j;const c=take()+(take()<<8);const expectedCount=(x&m)===x?source.h[m][index(x,m,k+"verify")]:0;check(c,expectedCount)}}check(at,b.length)}
 function snapshot(){for(let a of arms)audit(a,a.encode());out.snapshots++}
 function product(h){let p=1n;for(let n of h){tick("queryOracle");for(let i=0;i<n;i++){p*=BigInt(n);tick("queryOracle");if(p.toString(2).length>8192)throw Error("width")}}return p}
 function query(s,t){for(let m of [t,s|t]){tick("order",4);if(m&&m!==15){expectedOrder=expectedOrder.filter(x=>x!==m);expectedOrder.push(m);if(expectedOrder.length>2)expectedOrder.shift()}}const p=product(ref.h[t]),q=product(ref.h[s|t]);for(let a of arms){const z=a.query(s,t);let n=1n,d=1n;for(let i=2;i<z.length;i++){tick(a.name+".verify");for(let j=0;j<Math.abs(z[i]);j++){if(z[i]>0)n*=BigInt(i);else d*=BigInt(i);tick(a.name+".verify");if(n.toString(2).length>8192||d.toString(2).length>8192)throw Error("width")}}eq(n*q,d*p,a.name+".verify")}out.queries++;snapshot()}
 function reject(label,fn){let ok=false;try{fn()}catch(e){if(String(e).includes("budget")||String(e).includes("width"))throw e;ok=true}if(!ok)throw Error("control accepted "+label);out.controls[label]=true}
 function acceptEvent(t,i,v){tick("source",8);if(!Number.isInteger(i)||!Number.isInteger(v)||t%4!==0||i!==(37*t+11)%N||v!==((13*t+7)&15))throw Error("independent stream mismatch");return true}
 try{ref=rebuild();snapshot();query(1,0);for(let t=0;t<64;t++){cursor.t=t;cursor.phase=t%4===0?"edit":"query";if(t%4===0){const i=(37*t+11)%N,v=(13*t+7)&15;acceptEvent(t,i,v);const old=rows[i],stale=ref;for(let a of arms)eq(a.edit(old,v),true,a.name+".verify");rows[i]=v;epoch++;ref=rebuild();snapshot();if(t===0){for(let a of arms){reject(a.name+" stale epoch",()=>audit(a,a.encode(),stale));reject(a.name+" stale relabeled epoch",()=>audit(a,a.encode(),{epoch,h:stale.h}))}}}else query(1,2)}query(1,0);
 cursor.phase="controls";for(let a of arms){const before=a.encode();reject(a.name+" missing source",()=>audit(a,before,null));const perm=before.slice();tick(a.name+".bytes",perm.length);let x=-1,y=-1;for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){tick(a.name+".verify");if(x<0&&(perm[7+2*i]!==perm[7+2*j]||perm[8+2*i]!==perm[8+2*j])){x=i;y=j}}if(x<0)throw Error("no perm witness");for(let k=0;k<2;k++){const z=perm[7+2*x+k];perm[7+2*x+k]=perm[7+2*y+k];perm[7+2*y+k]=z;tick(a.name+".bytes",3)}reject(a.name+" same epoch equal entropy permutation",()=>audit(a,perm));eq(a.edit(-1,0),false,a.name+".verify");const after=a.encode();eq(before.length,after.length,a.name+".verify");for(let i=0;i<before.length;i++)eq(before[i],after[i],a.name+".verify");out.controls[a.name+" invalid edit unchanged"]=true;reject(a.name+" corrupted input sequence",()=>acceptEvent(0,11,6));if(a.packed){const bad=before.slice();tick(a.name+".bytes",bad.length);const first=39,second=first+2+2*bad[first+1];if(second>=bad.length)throw Error("missing two cache records");const swapped=Uint8Array.from([...bad.slice(0,first),...bad.slice(second),...bad.slice(first,second)]);tick(a.name+".bytes",swapped.length);reject("C swapped cache order",()=>audit(a,swapped))}audit(a,after);out.arms[a.name]=a.stats()}cursor.phase="done";out.status="ok"}catch(e){out.status="blocked";out.error=String(e)}
 return {out,cursor,spent,counts,limit};
}
console.log(experiment());
```
