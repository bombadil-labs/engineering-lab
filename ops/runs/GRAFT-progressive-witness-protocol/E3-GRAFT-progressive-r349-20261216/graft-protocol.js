"use strict";
function runGraftProtocol(){
 const prior=151900,limit=10000000;let total=prior, meter={},cursor=null,rows=[],stop=null;
 const tick=(m,k,n=1)=>{if(total+n>limit)throw Error("CAP");total+=n;m[k]=(m[k]||0)+n};
 const t=(m,k,n=1)=>tick(m,k,n);
 const assert=(ok,msg)=>{t(meter,"audit_assert");if(!ok)throw Error(msg)};
 const pivot=v=>31-Math.clz32(v);
 function canon(vs,n,m){let b=Array(n).fill(0);t(m,"alloc_coeff",n);for(let v of vs){t(m,"read_coeff");for(let i=n-1;i>=0;i--){t(m,"bit_visit");if(!(v&(1<<i)))continue;if(b[i]){t(m,"xor");v^=b[i]}else{b[i]=v;for(let j=i+1;j<n;j++){t(m,"bit_visit");if(b[j]&(1<<i)){t(m,"xor");b[j]^=v}}break}}}let out=[];for(const v of b){t(m,"read_coeff");if(v)out.push(v)}for(let i=0;i<out.length;i++)for(let j=0;j<i;j++){t(m,"bit_visit");if(out[i]&(1<<pivot(out[j]))){t(m,"xor");out[i]^=out[j]}}return out}
 function span(b,m){let s=[0];for(const v of b){let n=s.length;for(let i=0;i<n;i++){t(m,"xor");s.push(s[i]^v)}}return s}
 function local(gs,d,h,m){let pb=Array(d).fill(0),vert=[];t(m,"alloc_coeff",d);for(let v of canon(gs,d+h,m)){for(let i=d-1;i>=0;i--){t(m,"bit_visit");if(!(v&(1<<i)))continue;if(pb[i]){t(m,"xor");v^=pb[i]}else{pb[i]=v;v=0;break}}if(v)vert.push(v>>d)}return {pb,vert:canon(vert,h,m),K:null,cache:null}}
 function lift(x,L,d,m){let y=0;for(let i=d-1;i>=0;i--){t(m,"bit_visit");if(!(x&(1<<i)))continue;t(m,"compare");if(!L.pb[i])return null;t(m,"xor",2);x^=L.pb[i]&((1<<d)-1);y^=L.pb[i]>>d}return y}
 function reduce(y,K,m){for(let j=K.length-1;j>=0;j--){t(m,"bit_visit");if(y&(1<<pivot(K[j]))){t(m,"xor");y^=K[j]}}return y}
 function layout(K,h,m){let p=K.map(pivot),np=[];for(let i=0;i<h;i++){t(m,"compare",p.length+1);if(!p.includes(i))np.push(i)}return {p,np}}
 function pack(v,p,m){let z=0;for(let i=0;i<p.length;i++){t(m,"bit_visit");z|=((v>>p[i])&1)<<i}return z}
 function join(s,c,K,h,m){let {np}=layout(K,h,m),y=0;for(let i=0;i<np.length;i++){t(m,"bit_visit");y|=((s>>i)&1)<<np[i]}for(let i=0;i<K.length;i++){t(m,"bit_visit");if(c&(1<<i)){t(m,"xor");y^=K[i]}}return y}
 function bits(v,n,m){let b=[];for(let i=0;i<n;i++){t(m,"bit_visit");b.push((v>>i)&1)}return b}
 function num(b,m){let v=0;for(let i=0;i<b.length;i++){t(m,"bit_visit");v|=b[i]<<i}return v}
 function message(type,id,payload,n,ledger,m,kind,legacy){
   if(payload.length!==n||n>65535)throw Error("bad sender length");
   t(m,"serialize_header",5);let a=[type,id>>8,id&255,n>>8,n&255];
   for(let i=0;i<n;i+=8){let v=0;for(let j=0;j<8&&i+j<n;j++){t(m,"serialize_bit");v|=payload[i+j]<<j}a.push(v)}
   t(m,"directed_byte",a.length);let z=ledger[kind]||(ledger[kind]={frames:0,payloadBits:0,bytes:0,legacyBits:0});z.frames++;z.payloadBits+=n;z.bytes+=a.length;z.legacyBits+=legacy;
   t(m,"parse_header",5);if(a[0]!==type||((a[1]<<8)|a[2])!==id||((a[3]<<8)|a[4])!==n||a.length!==5+Math.ceil(n/8))throw Error("bad frame");
   let b=[];for(let i=5;i<a.length;i++){t(m,"parse_byte");if(a[i]<0||a[i]>255||!Number.isInteger(a[i]))throw Error("bad byte");for(let j=0;j<8;j++){t(m,"parse_bit");let bit=(a[i]>>j)&1;if(b.length<n)b.push(bit);else if(bit)throw Error("padding")}}
   return b
 }
 function setup(B,d,h,ledger,m,kind){let payload=[...bits(d,8,m),...bits(h,8,m),...bits(B.length,8,m)];for(const v of B)payload.push(...bits(v,h,m));let b=message(1,65535,payload,payload.length,ledger,m,kind,h*B.length);
   if(num(b.slice(0,8),m)!==d||num(b.slice(8,16),m)!==h||num(b.slice(16,24),m)!==B.length||b.length!==24+h*B.length)throw Error("basis format");let out=[];for(let i=0;i<B.length;i++)out.push(num(b.slice(24+i*h,24+(i+1)*h),m));return out}
 function arm(name,d,h,g1,g2,mode,reps,oracle){
   let m={},ledger={},records=[],peakCache=0,cacheWrites=0,cacheReads=0,witnesses=0,positive=0;let begin=total;let L=[local(g1,d,h,m),local(g2,d,h,m)];
   const VB=L.map(l=>setup(l.vert,d,h,ledger,m,"setupLocal"));
   const K=canon(VB.flat(),h,m),q=h-K.length;
   // Checker-only deterministic decomposition table: first pair in the original span order.
   const S=VB.map(v=>span(v,m)),decomp=new Map();
   for(const a of S[0])for(const b of S[1]){t(m,"xor");let diff=a^b;t(m,"compare");if(!decomp.has(diff)){t(m,"write_coeff",3);decomp.set(diff,[a,b])}}
   if(name!=="C")for(const l of L)l.K=setup(K,d,h,ledger,m,"setupCommon");
   const storedCoefficients=L.reduce((s,l)=>s+l.pb.length+l.vert.length+(l.K?.length||0),0)+VB[0].length+VB[1].length+K.length+3*decomp.size;
   const storedBits=L.reduce((s,l)=>s+l.pb.length*(d+h)+(l.vert.length+(l.K?.length||0))*h,0)+(VB[0].length+VB[1].length+K.length+3*decomp.size)*h;
   let qid=0;
   for(let rep=0;rep<reps;rep++)for(let x=0;x<2**d;x++,qid++){
     cursor={fixture:cursor.fixture,mode,reps,arm:name,rep,x};let ck=[null,null],active=0;
     for(let i=0;i<2;i++){
       let l=L[i];let query=num(message(2,qid,bits(x,d,m),d,ledger,m,"query",d),m);
       let y=lift(query,l,d,m);let p=[y===null?0:1];let n=y===null?0:name==="C"?h:q;
       if(y!==null){let v=name==="C"?y:pack(reduce(y,l.K,m),layout(l.K,h,m).np,m);p.push(...bits(v,n,m));if(name!=="C"){l.cache={id:qid,y};t(m,"cache_write",h+16);cacheWrites+=h+16;active+=h+16}}
       let b=message(3,qid,p,1+n,ledger,m,"reply",1+n);t(m,"compare");if(b[0]){ck[i]={id:qid,v:num(b.slice(1),m)};t(m,"cache_write",n+16);cacheWrites+=n+16;active+=n+16}
     }
     peakCache=Math.max(peakCache,active);
     let ok=ck[0]!==null&&ck[1]!==null;
     if(ok){t(m,"cache_read",2*(16+(name==="C"?h:q)));cacheReads+=2*(16+(name==="C"?h:q));t(m,"compare");if(name==="C"){t(m,"xor");ok=reduce(ck[0].v^ck[1].v,K,m)===0}else ok=ck[0].v===ck[1].v}
     let delivered=num(message(4,qid,[ok?1:0],1,ledger,m,"decision",0),m);assert(Boolean(delivered)===oracle[x].length>0,"decision oracle "+JSON.stringify(cursor));
     let demanded=ok&&(mode==="all"||(mode==="fourth"&&positive%4===0));if(ok)positive++;
     let w=null;
     if(demanded){witnesses++;let yy=[];
       for(let i=0;i<2;i++){let l=L[i];if(name==="C"){t(m,"cache_read",h+16);cacheReads+=h+16;yy.push(ck[i].v);continue}
         message(5,qid,[],0,ledger,m,"request",0);t(m,"cache_read",h+16);cacheReads+=h+16;if(l.cache?.id!==qid)throw Error("local cache miss");
         let n=name==="D"?h:K.length,v=name==="D"?l.cache.y:pack(l.cache.y,layout(l.K,h,m).p,m);
         let b=num(message(6,qid,bits(v,n,m),n,ledger,m,"retransmit",n),m);
         if(name==="Dprime"){t(m,"cache_read",q+16);cacheReads+=q+16;yy.push(join(ck[i].v,b,K,h,m))}else yy.push(b);
       }
       t(m,"xor");let diff=yy[0]^yy[1];t(m,"compare");let pair=decomp.get(diff);if(!pair)throw Error("decomposition absent");t(m,"xor");w=yy[0]^pair[0];
       for(let i=0;i<2;i++){let delivered=num(message(7,qid,bits(w,h,m),h,ledger,m,"witness",h),m);assert(oracle[x].includes(delivered),"witness oracle");assert(delivered===w,"witness codec")}
     }
     records.push([ok,w]);for(let l of L){if(l.cache){t(m,"cache_clear");l.cache=null}}t(m,"cache_clear",ck.filter(Boolean).length)
   }
   return {name,q,positive,witnesses,ledger,cost:m,total:total-begin,storedCoefficients,storedBits,peakCache,cacheWrites,cacheReads,records}
 }
 const fixtures=[["injective",4,0,[1,2,4],[2,4,8]],["zeroMap",0,4,[1,2,4],[2,4,8]],["nested",4,4,[17,34,64],[17]],["equalKernelDistinctGraph",4,4,[17,32],[1,32]],["fullK",4,4,[1,16,32,64,128],[1]],["zeroK",4,4,[17],[1]],["nonzeroCompatible",4,4,[17],[1,16]]];
 for(let seed=1;seed<=64;seed++){let rng=seed;function next(){t(meter,"population_rng");rng=(rng^(rng<<13))>>>0;rng=(rng^(rng>>>17))>>>0;rng=(rng^(rng<<5))>>>0;return rng}let a=[],b=[];for(let i=0;i<1+(seed%8);i++)a.push(next()&255);for(let i=0;i<1+((seed+3)%8);i++)b.push(next()&255);fixtures.push(["seed"+seed,4,4,a,b])}
 let partial=null;
 try{for(const [fixture,d,h,g1,g2] of fixtures){cursor={fixture};let A=new Set(span(g1,meter)),B=new Set(span(g2,meter)),oracle=[];for(let x=0;x<2**d;x++){let ys=[];for(let y=0;y<2**h;y++){t(meter,"audit_membership",2);let z=x|(y<<d);if(A.has(z)&&B.has(z))ys.push(y)}oracle.push(ys)}
  for(const mode of ["none","fourth","all"])for(const reps of [1,4]){cursor={fixture,mode,reps};const arms=[];partial={fixture,mode,reps,arms};for(const name of ["C","D","Dprime"])arms.push(arm(name,d,h,g1,g2,mode,reps,oracle));for(let i=0;i<arms[0].records.length;i++){for(let j=1;j<3;j++)assert(JSON.stringify(arms[0].records[i])===JSON.stringify(arms[j].records[i]),"arm discrepancy")}
    rows.push({fixture,d,h,mode,reps,arms});partial=null
  }
 }}catch(e){stop={message:String(e),cursor};if(String(e)!=="Error: CAP")stop.unexplained=true}
 const sums={};for(const r of rows){let key=r.mode+"/"+r.reps;let s=sums[key]||(sums[key]={groups:0,arms:{},seedRetransmitSavingBits:0,seedRetransmitSavingBytes:0});s.groups++;for(const a of r.arms){let z=s.arms[a.name]||(s.arms[a.name]={frames:0,bytes:0,payloadBits:0,legacyBits:0,total:0,positive:0,witnesses:0,cacheWrites:0,cacheReads:0,maxCache:0,maxStoredBits:0});for(const l of Object.values(a.ledger))for(const k of ["frames","bytes","payloadBits","legacyBits"])z[k]+=l[k];for(const k of ["total","positive","witnesses","cacheWrites","cacheReads"])z[k]+=a[k];z.maxCache=Math.max(z.maxCache,a.peakCache);z.maxStoredBits=Math.max(z.maxStoredBits,a.storedBits)}
 if(r.fixture.startsWith("seed")){let a=r.arms[1].ledger.retransmit||{payloadBits:0,bytes:0},b=r.arms[2].ledger.retransmit||{payloadBits:0,bytes:0};s.seedRetransmitSavingBits+=a.payloadBits-b.payloadBits;s.seedRetransmitSavingBytes+=a.bytes-b.bytes}}
 return {prior,total,limit,rows,sums,meter,stop,partial,limitations:["Logical word XOR/bit visit and named frame/cache visits; not bit-complexity or physical resource measurements. Stored bits are coefficient payload and peak active query cache (including 16-bit IDs), not allocator memory; dimensions, flags, ephemeral layout/codec/decomposition construction and JS object overhead excluded from stored-bit estimate. Setup rank fields are explicit 8-bit d,h,rank; actual direction and types counted, no physical network. Checker precomputes decomposition for all arms, including D/Dprime. Audit assertions inside arm timing are counted separately in meter; arm total includes interleaved audit asserts. Every four positives counted across warm repetitions. Output row comparison checks same deterministic witness across arms. Source replay node CLI not separately invoked."]}
}
if(typeof module!=="undefined"&&require.main===module)console.log(JSON.stringify(runGraftProtocol(),null,2));
