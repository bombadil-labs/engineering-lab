# QUILT independent review — narrowed finite result

Original V1 attempt V1-QUILT-packed-r655-62202cbc generation 1. Dispatch 89f8a9e0edbc3816fa8b693a08602e5dcc2e6563; Engineering 21630cca213fe4e39993b56b9cd5debff40082be r663, Research 061737dffdb62b0f559ca7fd84e4ed1819365d9e r2365. Exact claim r656 and checkpoint r658 accepted; lease through 20:48:23Z Dec 20. Enabled registered V1; previous invocation terminal; cooperative marker 6fad02d9-bbd3-46f1-a1d4-6be1d9aa762e, first clock 2026-12-20T20:08:09Z (delivery context). Physical invocation identity and actual routing/effort unknown, no fresh context. No competing V1 Research owner. No new admission.

Sealed target 60099de62b98d7287c09959901b32d77757e1816, author checkpoint 92bd38a2f9e0673461501a57fa2896deabd00d34. Prior reconstruction 2463309791fe7453e7375bb5ecf4604c77bab6b0 accepted before opening author code. E1/E2/V2/external:Neon-4/external:engineering-director retained; no V1 material contribution identified, V2 separately registered; generic historical D alias not identity proof. Prior headline exposure retained. No blindness claim.

## Findings

All 18 arm/meter fields matched in independent direct-row analytical re-accounting (not supplied code replay):

| Arm | Service | Byte work | Verify | Total | Peak payload |
|---|---:|---:|---:|---:|---:|
| Dense A |14773|8985|16114|39872|39|
| Dense B |11149|118465|56098|185712|515|
| Dense C |9778|24217|21790|55785|107|
| Packed A |15872|8985|16114|40971|39|
| Packed B |11603|44865|48674|105142|195|
| Packed C |8781|12557|19290|40628|55|

Hits/misses also match A 0/98 B 98/0 C 94/4. Arm sum 468110; shared audit 154368 (=67*16*(16+128)), reported query 8294 and edit 16 give total 630788. Shared oracle query charge not independently metered. Dense A cheapest equal weights; packed C costs 756 more, yet dominates dense C componentwise and beats packed A by 343. Packed C beats dense A iff 5992s>3572b+3176v, packed A iff 7091s>3572b+3176v; packed B beats dense B iff 454s<73600b+7424v. Named meter only, no physical time/heap equivalence.

Correction to own earlier reconstruction: 66 snapshots omitted the distinct snapshot immediately after initial boundary query; although counts unchanged, cache order can change. This wake's independent expected-wire model explicitly covered all 67 snapshots for six arms (402), 300 exact rational product comparisons, and 26 rejected synthetic corruptions (truncation, trailing byte, wrong joint mask, count byte on each arm and swapped cache records on C). It reconstructs histograms directly from raw rows and expected LRU order, not incremental author cache updates. Author source inspection confirms checks of version/dimension/layout/arm/order/length, labeled counts and exhaustion; invalid requests checked before mutation; final before/after payload comparison. Author corruption/refusal tests at final snapshot only. No independent replay of actual invalid-edit implementation. Identical entropy alone cannot validate labels ([3,1] vs [1,3]).

d6 direct reference lower bound 67*64*(64+512)=2469888 > remaining 1500000. Packed B 664 proper bins +64 joint, payload 1587, normal snapshot 3*1587+5572 units, 67 snapshots 692311. Reuse at 17 edit-or-initial builds would cost 626688, subtotal 1318999, not a safe complete precharge or execution. No d6/alternating result or impossibility proof. No general optimality. Changed belief: independent validation architecture is a more consequential bottleneck than packing alone. Director/synthesis may consider separately bounded exact reference reuse with stale-reference controls and matched precharge; no new task or admission.

## Executed local JS accounting replay
```js
const rows0=Array.from({length:64},(_,i)=>((17*i+3)^Math.floor(i/3))&15);
const results=[];
for(const compact of [false,true])for(const arm of ["A","B","C"]){
 const rows=rows0.slice(), M=16,N=64,d=4;
 const pc=m=>[0,1,2,3].filter(b=>m>>b&1).length;
 const size=m=>m===15?16:compact?2**pc(m):16;
 const histogram=m=>{let h=Array(size(m)).fill(0);for(let x of rows){let y=x&m;if(compact&&m!==15)y=[3,2,1,0].filter(b=>m>>b&1).reduce((v,b)=>2*v+(x>>b&1),0);h[y]++}return h};
 let order=arm==="B"?Array.from({length:14},(_,i)=>i+1):[],service=M+2*N,bytes=0,verify=0,peak=0,hits=0,misses=0,normal=0,queries=0;
 const proj=m=>size(m)+M+histogram(15).filter(Boolean).length*(compact?5:2);
 if(arm==="B")service+=order.reduce((s,m)=>s+1+proj(m),0);
 const snap=(isNormal=true)=>{let masks=[15,...order],L=5+2*masks.length+2*masks.reduce((s,m)=>s+size(m),0);bytes+=3*L;verify+=6+2*masks.length+masks.reduce((s,m)=>s+size(m)*(compact&&m!==15?6:2),0);peak=Math.max(peak,L);if(isNormal)normal++;return L};
 const access=m=>{service++;if(m===0){service++;return [N]}if(m===15)return histogram(m);let i=order.indexOf(m);if(i>=0){hits++;if(arm==="C"){service+=2;order.splice(i,1);order.push(m)}}else{misses++;service+=proj(m);if(arm==="C"){if(order.length===2){service++;order.shift()}service++;order.push(m)}}return histogram(m)};
 const factor=(n)=>{let q=n, fs=[],trials=0;for(let p=2;p<=q;p++){trials++;while(q%p===0){fs.push(p);q/=p}}return {fs,trials}};
 const q=(s,t)=>{service+=5+N+1;if(arm==="C")verify+=2;let z={};for(let [m,sign] of [[t,1],[s|t,-1]])for(let n of access(m)){let a=factor(n);service+=1+a.trials+2*a.fs.length;for(let p of a.fs)z[p]=(z[p]||0)+sign*n}verify+=N-1+2+Object.values(z).reduce((s,n)=>s+(n?Math.abs(n)+1:0),0);queries++;snap()};
 snap();q(1,0);for(let t=0;t<64;t++){if(t%4===0){service+=7+order.length*(3+2*(compact?4:1));rows[(37*t+11)%N]=(13*t+7)&15;snap()}else q(1,2)}q(1,0);
 let L=snap(false),invalid=6+(histogram(15).includes(0)?1:0);verify+=M;service+=5*invalid;for(let i=0;i<invalid;i++){snap(false);verify+=L+1}
 bytes+=2*L+9+6;verify+=8+6;snap(false);verify+=L+1;
 results.push({compact,arm,service,bytes,verify,total:service+bytes+verify,peak,hits,misses,normal,queries,L,invalid});
}
console.log(results);
```
## Executed independent expected-wire model
```js
const d=4,N=64,M=16,rows=Array.from({length:N},(_,i)=>((17*i+3)^Math.floor(i/3))&15);let arms=[];const positions=m=>[0,1,2,3].filter(b=>(m>>b)&1);const pack=(x,m)=>positions(m).reduce((z,b,i)=>z+((x>>b)&1)*2**i,0);const unpack=(j,m)=>positions(m).reduce((z,b,i)=>z+((j>>i)&1)*2**b,0);
function hist(m,packed){let h=Array(packed?2**positions(m).length:M).fill(0);for(const x of rows)h[packed?pack(x,m):x&m]++;return h}
const prod=h=>h.reduce((v,n)=>n?v*BigInt(n)**BigInt(n):v,1n);
for(let p of [false,true])for(let a=0;a<3;a++)arms.push({p,a,order:a===1?Array.from({length:14},(_,i)=>i+1):[],audits:0,queries:0,rejected:0});
function encode(a){let b=[1,d,+a.p,a.a,a.order.length];for(let m of [15,...a.order]){let h=hist(m,a.p);b.push(m,h.length);for(let n of h)b.push(n%256,n>>8)}return b}
function validate(a,b){let i=0;const take=()=>{if(i>=b.length)throw Error("short");return b[i++]};const eq=(x,y)=>{if(x!==y)throw Error("mismatch")};for(let x of [1,d,+a.p,a.a,a.order.length])eq(take(),x);for(let m of [15,...a.order]){eq(take(),m);let size=a.p?2**positions(m).length:M;eq(take(),size);let ref=hist(m,false);for(let j=0;j<size;j++)eq(take()+256*take(),ref[a.p?unpack(j,m):j])}eq(i,b.length);return true}
function snap(){for(let a of arms){validate(a,encode(a));a.audits++}}
function q(s,t){for(let a of arms){for(let m of [t,s|t])if(a.a===2&&m!==0&&m!==15){a.order=a.order.filter(x=>x!==m);a.order.push(m);if(a.order.length>2)a.order.shift()}let u=prod(hist(t,a.p)),v=prod(hist(s|t,a.p));if(u*prod(hist(s|t,false))!==v*prod(hist(t,false)))throw Error("q");a.queries++}snap()}
snap();q(1,0);for(let i=0;i<64;i++)if(i%4===0){rows[(37*i+11)%N]=(13*i+7)&15;snap()}else q(1,2);q(1,0);
for(let a of arms){let b=encode(a),mutants=[b.slice(0,-1),[...b,0]];for(let j of [5,7]){let x=b.slice();x[j]^=1;mutants.push(x)}if(a.order.length===2){let x=b.slice(),i=39,j=i+2+2*x[i+1];let chunks=[x.slice(i,j),x.slice(j)];mutants.push([...x.slice(0,i),...chunks[1],...chunks[0]])}for(let x of mutants){try{validate(a,x)}catch{a.rejected++;continue}throw Error("accepted corruption")}}
console.log(arms);
```
