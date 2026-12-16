"use strict";
function graftLarge(){
 let total=0,cost={},limit=3000000;
 function tick(k,n=1){if(total+n>limit)throw Error("cap before "+k);total+=n;cost[k]=(cost[k]||0)+n}
 function check(v,msg){tick("verification");if(!v)throw Error(msg)}
 function canon(vs,n,k){let b=Array(n).fill(0);for(let v of vs){tick(k);for(let i=n-1;i>=0;i--){tick(k);if(!(v&(1<<i)))continue;if(b[i])v^=b[i];else{b[i]=v;for(let j=i+1;j<n;j++){tick(k);if(b[j]&(1<<i))b[j]^=v}break}}}b=b.filter(Boolean);for(let i=0;i<b.length;i++)for(let j=0;j<i;j++){tick(k);if(b[i]&(1<<(31-Math.clz32(b[j]))))b[i]^=b[j]}return b}
 function span(b,k){let s=[0];for(let v of b){let n=s.length;for(let j=0;j<n;j++){tick(k);s.push(s[j]^v)}}return s}
 function pair(d,h,gL,gM,name){
  let n=d+h,mask=(1<<d)-1,hy=1<<h;
  function local(full,k){let pb=Array(d).fill(0),vertical=[];for(let v of full){for(let i=d-1;i>=0;i--){tick(k);if(!(v&(1<<i)))continue;if(pb[i])v^=pb[i];else{pb[i]=v;v=0;break}}if(v)vertical.push(v>>d)}return {pb,vertical:canon(vertical,h,k)}}
  function lift(x,L,k){let y=0;for(let i=d-1;i>=0;i--){tick(k);if(!(x&(1<<i)))continue;if(!L.pb[i])return null;x^=L.pb[i]&mask;y^=L.pb[i]>>d}return y}
  let lb=canon(gL,n,"local_input_compile"),mb=canon(gM,n,"local_input_compile"),l=local(lb,"local_compile"),m=local(mb,"local_compile"),K=canon([...l.vertical,...m.vertical],h,"quotient_compile"),q=h-K.length;
  const LS=new Set(span(lb,"oracle_input_expand")),MS=new Set(span(mb,"oracle_input_expand"));
  // Centralized arm reconstructs independently from the transmitted canonical bases.
  const EL=span(lb,"E_setup_reconstruction"),EM=new Set(span(mb,"E_setup_reconstruction"));let joint=[];for(let v of EL){tick("E_compile");if(EM.has(v))joint.push(v)}
  let E=local(canon(joint,n,"E_compile"),"E_compile"),piv=new Set(K.map(v=>31-Math.clz32(v)));
  function red(y,k){for(let i=K.length-1;i>=0;i--){tick(k);if(y&(1<<(31-Math.clz32(K[i]))))y^=K[i]}return y}
  function syn(y,k){let r=red(y,k),z=0,j=0;for(let i=0;i<h;i++){tick(k);if(!piv.has(i)){z|=((r>>i)&1)<<j;j++}}return z}
  let r={name,d,h,gL,gM,lb,mb,K,queries:0,naivePositive:0,actualPositive:0,falsePositive:0,nonzeroCompatibleDifference:0,choicePairs:0,discrepancyDim:0,syndromeDim:q,Csetup:h*(l.vertical.length+m.vertical.length),Dsetup:h*(l.vertical.length+m.vertical.length)+2*h*K.length,Esetup:n*(lb.length+mb.length),Bsetup:n*(lb.length+mb.length),Adecision:0,Bdecision:0,Cdecision:0,Ddecision:0,Edecision:0,Cwitness:0,Dwitness:0,Ewitness:0,Bwitness:0,certificateReplay:0,records:[]},syndromes=new Set();
  for(let x=0;x<=mask;x++){
   r.queries++;let a=lift(x,l,"local_query"),b=lift(x,m,"local_query"),okA=a!==null&&b!==null,ys=[],la=[],ma=[];
   for(let y=0;y<hy;y++){tick("B_oracle",2);let v=x|(y<<d),al=LS.has(v),am=MS.has(v);if(al)la.push(y);if(am)ma.push(y);if(al&&am)ys.push(y)}
   let okB=ys.length>0,okC=false,okD=false,ey=lift(x,E,"E_query"),okE=ey!==null,sa=null,sb=null,w=null;
   r.Adecision+=2*d+2;r.Bdecision+=d+1;r.Edecision+=d+1;
   let count=(a!==null?1:0)+(b!==null?1:0);r.Cdecision+=2*d+2+h*count;r.Ddecision+=2*d+2+q*count;
   check((a!==null)===(la.length>0)&&(b!==null)===(ma.length>0),"local existence "+name);
   if(okA){r.naivePositive++;let diff=a^b;okC=red(diff,"C_check")===0;sa=syn(a,"D_local");sb=syn(b,"D_local");tick("D_check");okD=sa===sb;syndromes.add(sa^sb);
    for(let u of la)for(let v of ma){tick("choice_scan");r.choicePairs++;check(syn(u^v,"choice_verify")===(sa^sb),"choice "+name)}
    if(okC){if(diff)r.nonzeroCompatibleDifference++;for(let u of span(l.vertical,"witness_compile"))for(let v of span(m.vertical,"witness_compile")){tick("witness_search");if((u^v)===diff&&w===null)w=a^u}
     check(w!==null&&LS.has(x|(w<<d))&&MS.has(x|(w<<d)),"witness "+name);r.certificateReplay+=2;r.Cwitness+=2*h;r.Dwitness+=4*h
    }else{check(sa!==sb,"reject "+name);r.falsePositive++}
   }else check(!okB,"local rejection "+name);
   check(okB===okC&&okB===okD&&okB===okE,"oracle discrepancy "+name);
   if(okB){r.actualPositive++;check(LS.has(x|(ey<<d))&&MS.has(x|(ey<<d)),"central witness "+name);r.certificateReplay++;r.Ewitness+=2*h;r.Bwitness+=2*h}
   r.records.push({x,a,b,sa,sb,oracle:ys,commonWitness:w,centralWitness:ey});
  }
  r.discrepancyDim=Math.log2(r.naivePositive)-Math.log2(r.actualPositive);check(syndromes.size===2**r.discrepancyDim&&r.discrepancyDim<=q,"rank "+name);return r
 }
 let rows=[],controls={},aggregate={},rng;
 const next=()=>{tick("population_rng");rng=(rng^(rng<<13))>>>0;rng=(rng^(rng>>>17))>>>0;rng=(rng^(rng<<5))>>>0;return rng};
 for(let seed=1;seed<=64;seed++){rng=seed;let a=[],b=[];for(let i=0;i<1+(seed%8);i++)a.push(next()&255);for(let i=0;i<1+((seed+3)%8);i++)b.push(next()&255);let r=pair(4,4,a,b,"seed"+seed);rows.push(r);for(let [k,v] of Object.entries(r))if(typeof v==="number"&&!["d","h"].includes(k))aggregate[k]=(aggregate[k]||0)+v}
 for(let [name,d,h,a,b] of [["injective",4,0,[1,2,4],[2,4,8]],["zeroMap",0,4,[1,2,4],[2,4,8]],["nested",4,4,[17,34,64],[17]],["equalKernelDistinctGraph",4,4,[17,32],[1,32]],["fullK",4,4,[1,16,32,64,128],[1]],["zeroK",4,4,[17],[1]],["nonzeroCompatible",4,4,[17],[1,16]]])controls[name]=pair(d,h,a,b,name);
 check(controls.injective.discrepancyDim===0&&controls.zeroMap.discrepancyDim===0&&controls.nested.discrepancyDim===0,"null controls");check(controls.equalKernelDistinctGraph.discrepancyDim===1&&controls.nonzeroCompatible.nonzeroCompatibleDifference>0,"positive controls");
 let sets=[[0,2],[0,1],[1,2]],pairwise=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){tick("controls",4);pairwise.push(sets[i].filter(y=>sets[j].includes(y)))}let triple=sets[0].filter(y=>sets[1].includes(y)&&sets[2].includes(y));tick("controls",4);check(pairwise.every(a=>a.length)&&!triple.length,"triple negative");
 return {rows,aggregate,controls,threeService:{pairwise,triple},total,cost,limit,priorCost:2159475,cumulative:2159475+total,limitations:["Named visits; sorting/allocation, loop mechanics, Set construction and transport framing not separately priced. Each span expansion is charged; E reconstruction explicitly separate. No privacy or physical performance claim.","Frozen larger generator, all seeds and x; decision payload conventions match small census; witness search unoptimized. Choice independence enumerated via oracle membership lists. No independent review."]};
}
if(typeof module!=="undefined"&&require.main===module)console.log(JSON.stringify(graftLarge(),null,2));
