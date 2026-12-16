"use strict";
function graft(start=0,end=12){
 const d=2,h=2,mask=3,limit=3000000; let cost={},total=0;
 const tick=(k,n=1)=>{if(total+n>limit)throw Error("checkpoint cap");total+=n;cost[k]=(cost[k]||0)+n};
 const assert=(x,msg)=>{tick("verification");if(!x)throw Error(msg)};
 const basis=(vs,n,k)=>{let b=Array(n).fill(0);for(let v of vs){tick(k);for(let i=n-1;i>=0;i--){tick(k);if(!(v&(1<<i)))continue;if(b[i])v^=b[i];else{b[i]=v;for(let j=i+1;j<n;j++){tick(k);if(b[j]&(1<<i))b[j]^=v}break}}}return b.filter(Boolean)};
 // Canonical normal form uses a triangular basis in ascending pivot order, reduced from high to low.
 const red=(v,b,k)=>{for(let i=b.length-1;i>=0;i--){tick(k);let q=b[i],p=31-Math.clz32(q);if(v&(1<<p))v^=q}return v};
 const span=(b,k)=>{let s=[0];for(let v of b){let n=s.length;for(let j=0;j<n;j++){tick(k);s.push(s[j]^v)}}return s.sort((a,b)=>a-b)};
 const spaces=()=>{let all=[[0]],seen=new Set(["0"]);for(let j=0;j<all.length;j++){let s=all[j];for(let v=1;v<16;v++){tick("population");if(s.includes(v))continue;let a=s.concat(s.map(z=>{tick("population");return z^v})).sort((a,b)=>a-b),k=a.join(",");if(!seen.has(k)){seen.add(k);all.push(a)}}}return all.sort((a,b)=>a.length-b.length||a.findIndex((x,i)=>x!==b[i])<0?0:0)};
 // Explicit sort (length, then numeric lexicographic order); no reliance on discovery order.
 let ss=spaces();ss.sort((a,b)=>{if(a.length!==b.length)return a.length-b.length;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0});
 assert(ss.length===67,"population");let histogram=[0,0,0,0,0];for(let s of ss)histogram[Math.log2(s.length)]++;
 assert(histogram.join()==="1,15,35,15,1","dimensions");
 // Full canonical reduction: lower pivot bits removed too, so shared encoding is deterministic.
 function canon(vs,n,k){let b=basis(vs,n,k);for(let i=0;i<b.length;i++)for(let j=0;j<i;j++){tick(k);let p=31-Math.clz32(b[j]);if(b[i]&(1<<p))b[i]^=b[j]}return b}
 function local(s,k){let full=canon(s,4,k),pb=Array(d).fill(0),vertical=[];for(let v of full){for(let i=d-1;i>=0;i--){tick(k);if(!(v&(1<<i)))continue;if(pb[i])v^=pb[i];else{pb[i]=v;v=0;break}}if(v)vertical.push(v>>d)}return {full,pb,vertical:canon(vertical,h,k)}}
 function lift(x,L,k){let y=0;for(let i=d-1;i>=0;i--){tick(k);if(!(x&(1<<i)))continue;if(!L.pb[i])return null;x^=L.pb[i]&mask;y^=L.pb[i]>>d}return y}
 function syn(y,K,k){let r=red(y,K,k),piv=new Set(K.map(q=>31-Math.clz32(q))),z=0,j=0;for(let i=0;i<h;i++){tick(k);if(!piv.has(i)){z|=((r>>i)&1)<<j;j++}}return z}
 const sums=(a,b)=>{let z={};for(let k of Object.keys(b))z[k]=(a[k]||0)+b[k];return Object.assign(a,z)};
 let aggregate={},rows=[],controlExamples={};
 function pair(s,t){
  let l=local(s,"local_compile"),m=local(t,"local_compile"),K=canon([...l.vertical,...m.vertical],h,"quotient_compile"),q=h-K.length;
  // C/D shared checker is also the kernel compiler. E independently compiles actual joint span.
  let LS=new Set(s),MS=new Set(t),joint=[];for(let v of s){tick("E_compile");if(MS.has(v))joint.push(v)}
  let E=local(joint,"E_compile"),baseBits=h*(l.vertical.length+m.vertical.length),fullBits=(d+h)*(l.full.length+m.full.length);
  let r={pairs:1,queries:0,naivePositive:0,actualPositive:0,falsePositive:0,nonzeroCompatibleDifference:0,choicePairs:0,discrepancyDim:0,syndromeDim:q,Csetup:baseBits,Dsetup:baseBits+2*h*K.length,Esetup:fullBits,Bsetup:fullBits,Adecision:0,Bdecision:0,Cdecision:0,Ddecision:0,Edecision:0,Cwitness:0,Dwitness:0,Ewitness:0,Bwitness:0,certificateReplay:0};
  let syndromes=new Set(),common=0,actual=0;
  for(let x=0;x<4;x++){
   r.queries++;let a=lift(x,l,"local_query"),b=lift(x,m,"local_query"),okA=a!==null&&b!==null;
   let ys=[];for(let y=0;y<4;y++){tick("B_oracle",2);if(LS.has(x|(y<<d))&&MS.has(x|(y<<d)))ys.push(y)}
   let okB=ys.length>0,okC=false,okD=false,ey=lift(x,E,"E_query"),okE=ey!==null;
   r.Adecision+=2*d+2;r.Bdecision+=d+1;r.Edecision+=d+1;
   let count=(a!==null?1:0)+(b!==null?1:0);r.Cdecision+=2*d+2+h*count;r.Ddecision+=2*d+2+q*count;
   if(okA){common++;r.naivePositive++;let diff=a^b;okC=red(diff,K,"C_check")===0;let sa=syn(a,K,"D_local"),sb=syn(b,K,"D_local");tick("D_check");okD=sa===sb;syndromes.add(sa^sb);
    for(let u=0;u<4;u++)for(let v=0;v<4;v++){tick("choice_scan",2);if(LS.has(x|(u<<d))&&MS.has(x|(v<<d))){r.choicePairs++;assert(syn(u^v,K,"choice_verify")===(sa^sb),"choice independence")}}
    if(okC){if(diff)r.nonzeroCompatibleDifference++;let found=null;
      // Checker already received both local kernel bases. Bounded exact decomposition, not claimed optimal.
      for(let u of span(l.vertical,"witness_compile"))for(let v of span(m.vertical,"witness_compile")){tick("witness_search");if((u^v)===diff&&found===null)found=a^u}
      assert(found!==null&&LS.has(x|(found<<d))&&MS.has(x|(found<<d)),"common witness");r.certificateReplay+=2;
      r.Cwitness+=2*h;r.Dwitness+=4*h; // D requests two full lifts, then both deliver same y.
    }else{assert(sa!==sb,"nonzero syndrome rejection");r.falsePositive++}
   }else assert(!okB,"local rejection");
   assert(okB===okC&&okB===okD&&okB===okE,"oracle discrepancy");
   if(okB){actual++;r.actualPositive++;assert(LS.has(x|(ey<<d))&&MS.has(x|(ey<<d)),"E witness");r.certificateReplay++;r.Ewitness+=2*h;r.Bwitness+=2*h}
  }
  let dim=Math.log2(common)-Math.log2(actual);r.discrepancyDim=dim;assert(syndromes.size===2**dim,"obstruction rank");assert(dim<=q,"rank bound");
  return r;
 }
 for(let i=start;i<end;i++){let row={left:i,counts:{}};for(let j=0;j<ss.length;j++)sums(row.counts,pair(ss[i],ss[j]));rows.push(row);sums(aggregate,row.counts)}
 const S=(v)=>span(v,"controls");
 for(let [name,a,b] of [["nested",S([1,4]),S([1])],["zero",S([]),S([1,4])],["equalKernelDistinctGraph",S([5]),S([1])],["fullKernel",S([1,4,8]),S([1])],["zeroKernel",S([5]),S([1])],["nonzeroCompatible",S([5]),S([1,4])]])controlExamples[name]=pair(a,b);
 // fixed x=1, y0=0, y1=0, y0+y1=1.
 let sets=[[0,2],[0,1],[1,2]],pairwise=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){tick("controls",4);pairwise.push(sets[i].filter(y=>sets[j].includes(y)))}let triple=sets[0].filter(y=>sets[1].includes(y)&&sets[2].includes(y));tick("controls",4);assert(pairwise.every(a=>a.length)&&!triple.length,"triple negative");
 return {start,end,next:end,spaces:ss.length,histogram,aggregate,rows,controlExamples,threeService:{pairwise,triple},total,cost,limit,limitations:["Named visits only, not machine instructions. Set membership and small integer operations unit-priced; sorting and memory allocation unpriced.","Payload counts fixed public dimensions, no rank/length framing, no transport or request framing; witness delivery assumes two receivers. C/D checker is kernel compiler; D distributes basis to both services. A is unsound baseline.","E setup central intersection uses finite enumeration, not production Gaussian intersection; local input spans supplied by frozen enumerator. No privacy guarantee. No physical latency. Larger schedule not executed."]};
}
if(typeof module!=="undefined"&&require.main===module)console.log(JSON.stringify(graft(Number(process.argv[2]||0),Number(process.argv[3]||12)),null,2));
