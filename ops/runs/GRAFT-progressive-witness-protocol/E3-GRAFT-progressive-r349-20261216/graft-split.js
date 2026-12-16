"use strict";
function graftSplitCheckpoint(){
 const limit=10000000, costs={};let total=0;
 function tick(k,n=1){if(total+n>limit)throw Error("cap before "+k);total+=n;costs[k]=(costs[k]||0)+n}
 function eq(a,b,m){tick("audit_assert");if(a!==b)throw Error(m+": "+a+" != "+b)}
 function canon(vs,n,k){const b=Array(n).fill(0);tick(k,n);for(let v of vs){tick(k);for(let i=n-1;i>=0;i--){tick(k);if(!(v&(1<<i)))continue;if(b[i]){tick(k);v^=b[i]}else{b[i]=v;for(let j=i+1;j<n;j++){tick(k);if(b[j]&(1<<i)){tick(k);b[j]^=v}}break}}}const out=[];for(const v of b){tick(k);if(v)out.push(v)}for(let i=0;i<out.length;i++)for(let j=0;j<i;j++){tick(k);if(out[i]&(1<<(31-Math.clz32(out[j])))){tick(k);out[i]^=out[j]}}return out}
 function span(b,k){const s=[0];for(const v of b){const len=s.length;for(let i=0;i<len;i++){tick(k);s.push(s[i]^v)}}return s}
 function local(full,d,h){const pb=Array(d).fill(0),vertical=[];tick("local_compile",d);for(let v of full){for(let i=d-1;i>=0;i--){tick("local_compile");if(!(v&(1<<i)))continue;if(pb[i]){tick("local_compile");v^=pb[i]}else{pb[i]=v;v=0;break}}if(v)vertical.push(v>>d)}return {pb,vertical:canon(vertical,h,"local_compile")}}
 function lift(x,l,d){let y=0;for(let i=d-1;i>=0;i--){tick("local_lift");if(!(x&(1<<i)))continue;if(!l.pb[i])return null;tick("local_lift",2);x^=l.pb[i]&((1<<d)-1);y^=l.pb[i]>>d}return y}
 function pack(v,positions,k){let w=0;for(let j=0;j<positions.length;j++){tick(k);w|=((v>>positions[j])&1)<<j}return w}
 function unpack(v,positions,k){let w=0;for(let j=0;j<positions.length;j++){tick(k);w|=((v>>j)&1)<<positions[j]}return w}
 function frame(type,id,n,v){tick("serialize_header",5);if(!Number.isInteger(type)||type<1||type>255||!Number.isInteger(id)||id<0||id>65535||!Number.isInteger(n)||n<0||n>16||!Number.isInteger(v)||v<0||v>=2**n)throw Error("invalid serializer input");let a=[type,id>>8,id&255,n>>8,n&255];for(let i=0;i<Math.ceil(n/8);i++){tick("serialize_byte");a.push((v>>(8*i))&255)}return a}
 function parse(a,type,id,n){tick("parse_header",5);if(a.length<5||a[0]!==type||((a[1]<<8)|a[2])!==id||((a[3]<<8)|a[4])!==n||a.length!==5+Math.ceil(n/8))throw Error("bad header or length");let v=0;for(let i=5;i<a.length;i++){tick("parse_byte");if(!Number.isInteger(a[i])||a[i]<0||a[i]>255)throw Error("not byte");v|=a[i]<<(8*(i-5))}if(v>=2**n)throw Error("nonzero padding");return v}
 function reject(a,t,id,n){let rejected=false;try{parse(a,t,id,n)}catch(e){if(String(e).includes("cap before"))throw e;rejected=true}eq(rejected,true,"strict malformed rejection")}
 const fixtures=[["injective",4,0,[1,2,4],[2,4,8]],["zeroMap",0,4,[1,2,4],[2,4,8]],["nested",4,4,[17,34,64],[17]],["equalKernelDistinctGraph",4,4,[17,32],[1,32]],["fullK",4,4,[1,16,32,64,128],[1]],["zeroK",4,4,[17],[1]],["nonzeroCompatible",4,4,[17],[1,16]]];
 for(let seed=1;seed<=64;seed++){let rng=seed;function next(){tick("population_rng");rng=(rng^(rng<<13))>>>0;rng=(rng^(rng>>>17))>>>0;rng=(rng^(rng<<5))>>>0;return rng}let a=[],b=[];for(let i=0;i<1+(seed%8);i++)a.push(next()&255);for(let i=0;i<1+((seed+3)%8);i++)b.push(next()&255);fixtures.push(["seed"+seed,4,4,a,b])}
 const rows=[];let stats={fixtures:0,splitChecks:0,localLiftChecks:0,queryChecks:0,positive:0,seedPositive:0,seedProjectedBits:0,seedExtraPayloadBytesSaved:0,malformedRejected:0,validCorruptionsAccepted:0,codecRoundTrips:0,zeroQ:0,fullQ:0};
 for(const [name,d,h,a,b] of fixtures){
  const lb=canon(a,d+h,"input_compile"),mb=canon(b,d+h,"input_compile"),l=local(lb,d,h),m=local(mb,d,h),K=canon([...l.vertical,...m.vertical],h,"quotient_compile"),r=K.length,q=h-r;
  const p=K.map(v=>31-Math.clz32(v)),pSet=new Set(p),np=[];for(let i=0;i<h;i++){tick("quotient_compile");if(!pSet.has(i))np.push(i)}
  function split(y){let rem=y;for(let i=r-1;i>=0;i--){tick("split_reduce");if(rem&(1<<p[i])){tick("split_reduce");rem^=K[i]}}return [pack(rem,np,"split_pack"),pack(y,p,"split_pack")]}
  function join(s,c){let rem=unpack(s,np,"join_unpack"),v=rem;for(let j=0;j<r;j++){tick("join_reconstruct");if(c&(1<<j)){tick("join_reconstruct");v^=K[j]}}return v}
  const ls=new Set(span(a,"audit_oracle_expand")),ms=new Set(span(b,"audit_oracle_expand")),vl=[],vm=[];for(let y=0;y<2**h;y++){tick("audit_membership",2);if(ls.has(y<<d))vl.push(y);if(ms.has(y<<d))vm.push(y)}
  const oracleK=new Set();for(const u of vl)for(const v of vm){tick("audit_kernel_sum");oracleK.add(u^v)}
  const compiledK=span(K,"audit_kernel_span");eq(compiledK.length,oracleK.size,"kernel rank");for(const v of compiledK){tick("audit_membership");eq(oracleK.has(v),true,"kernel membership")}
  const seen=new Set();let controls=0;
  for(let y=0;y<2**h;y++){const [s,c]=split(y);eq(join(s,c),y,"split inverse");const key=s|(c<<q);tick("audit_injectivity");eq(seen.has(key),false,"split collision");seen.add(key);stats.splitChecks++;
   for(const [t,n,v] of [[2,q,s],[3,r,c],[4,h,y]]){const f=frame(t,y,n,v);eq(parse(f,t,y,n),v,"codec roundtrip");stats.codecRoundTrips++}
  }
  eq(seen.size,2**h,"complete split image");
  // Expected field type, query id and exact length are context; valid payload changes are not detectable.
  const f=frame(3,0,r,0);for(const g of [f.slice(0,-1),[...f,0],[4,...f.slice(1)],[3,0,1,...f.slice(3)],[3,0,0,0,r+1,...f.slice(5)]]){reject(g,3,0,r);controls++}
  if(r%8!==0){const g=f.slice();g[g.length-1]|=128;reject(g,3,0,r);controls++}
  if(r>0){const g=f.slice();g[5]^=1;eq(parse(g,3,0,r),1,"valid corruption remains valid");stats.validCorruptionsAccepted++}
  stats.malformedRejected+=controls;let positive=0,localPos=0;
  for(let x=0;x<2**d;x++){const u=lift(x,l,d),v=lift(x,m,d);let left=false,right=false,joint=false;for(let y=0;y<2**h;y++){const z=x|(y<<d);tick("audit_membership",2);const A=ls.has(z),B=ms.has(z);left||=A;right||=B;joint||=A&&B}
   eq(u!==null,left,"local existence left");eq(v!==null,right,"local existence right");stats.localLiftChecks+=2;
   if(u!==null){tick("audit_membership");eq(ls.has(x|(u<<d)),true,"left lift membership");localPos++}
   if(v!==null){tick("audit_membership");eq(ms.has(x|(v<<d)),true,"right lift membership");localPos++}
   const ok=u!==null&&v!==null&&split(u)[0]===split(v)[0];eq(ok,joint,"decision oracle");stats.queryChecks++;if(ok)positive++;
  }
  stats.fixtures++;stats.positive+=positive;if(q===0)stats.zeroQ++;if(q===h)stats.fullQ++;
  const ideal=2*q*positive,bytes=2*(Math.ceil(h/8)-Math.ceil(r/8))*positive;
  if(name.startsWith("seed")){stats.seedPositive+=positive;stats.seedProjectedBits+=ideal;stats.seedExtraPayloadBytesSaved+=bytes}
  rows.push({name,d,h,gL:a,gM:b,K,pivots:p,q,r,hiddenVectors:2**h,queries:2**d,localPos,positive,idealAllWitnessRetransmissionBitsSaved:ideal,framedRetransmissionPayloadBytesSaved:bytes,malformedRejected:controls});
 }
 eq(stats.seedProjectedBits,398,"reviewed projected saving");
 const sets=[[0,2],[0,1],[1,2]],pairs=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const z=[];for(const y of sets[i]){tick("audit_three_service",2);if(sets[j].includes(y))z.push(y)}pairs.push(z)}let triple=[];for(const y of sets[0]){tick("audit_three_service",4);if(sets[1].includes(y)&&sets[2].includes(y))triple.push(y)}eq(pairs.every(a=>a.length>0),true,"pairs feasible");eq(triple.length,0,"triple empty");
 return {stats,rows,threeService:{pairs,triple},costs,total,limit,limitations:["Checkpoint: split and frame primitives plus direct decision oracle, not isolated full C/D/D-prime protocol. No setup message exchange, witness decomposition, retained query state, request/delivery, cold/warm schedule or full-arm ledgers yet.","Named high-level logical visits; comparisons, allocation, JS overhead and bit arithmetic internals not uniformly decomposed. Frame codec restricts this primitive checkpoint to at most 16 payload bits; subsequent setup frame codec must handle longer bit vectors. No physical network or privacy claim.","Retransmission payload byte saving calculated from lengths, not full protocol byte accounting. All codec roundtrips executed; no frame elision. Header types illustrative, final protocol tags to be frozen in next checkpoint."]};
}
if(typeof module!=="undefined"&&require.main===module)console.log(JSON.stringify(graftSplitCheckpoint(),null,2));
