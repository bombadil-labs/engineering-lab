function independentGraft(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const span=(generators)=>{let S=[0];for(const g of generators){if(!S.includes(g))S=S.concat(S.map(v=>v^g));}return S.sort((a,b)=>a-b)};
 const spaces=(n)=>{let all=[[0]],seen=new Set(["0"]);for(let i=0;i<all.length;i++){let S=all[i];for(let g=1;g<(1<<n);g++)if(!S.includes(g)){let T=span([...S,g]),key=T.join(",");if(!seen.has(key)){seen.add(key);all.push(T)}}}return all};
 const dim=(S)=>{let k=Math.log2(S.length);assert(Number.isInteger(k),"dimension");return k};
 const stats=()=>({pairs:0,queries:0,naiveAccept:0,oracleAccept:0,falsePositive:0,localReject:0,quotientReject:0,choiceChecks:0,witnessChecks:0,defectHistogram:{},quotientHistogram:{},usedDiscrepancyHistogram:{},decisionPayloadBits:{full:0,quotient:0},commonQueryPayloadBits:{full:0,quotient:0},equalKernelFalsePositivePairs:0,positiveNonzeroDifference:0,fullKPairs:0,zeroKPairs:0});
 function check(L,M,d,h,s,allChoices){
  const nx=1<<d,ny=1<<h,mask=nx-1,FL=Array.from({length:nx},()=>[]),FM=Array.from({length:nx},()=>[]);
  for(let v of L)FL[v&mask].push(v>>d);for(let v of M)FM[v&mask].push(v>>d);
  const KL=FL[0],KM=FM[0],K=span([...KL,...KM]),rep=y=>Math.min(...K.map(k=>k^y));
  const diffSet=[], common=[], joint=[];let fp=0;
  s.pairs++;const q=h-dim(K);s.quotientHistogram[q]=(s.quotientHistogram[q]||0)+1;if(q===0)s.fullKPairs++;if(q===h)s.zeroKPairs++;
  // E: independently compiled by intersecting complete native vector sets
  const E=new Set(L.filter(v=>M.includes(v)).map(v=>v&mask));
  for(let x=0;x<nx;x++){
   s.queries++;
   const A=FL[x],B=FM[x],naive=A.length>0&&B.length>0;
   const ys=[];for(let y=0;y<ny;y++)if(L.includes(x|(y<<d))&&M.includes(x|(y<<d)))ys.push(y);
   const oracle=ys.length>0;assert(E.has(x)===oracle,"central image mismatch");
   if(oracle){s.oracleAccept++;joint.push(x)}if(!naive){s.localReject++;assert(!oracle,"local rejection");continue}
   s.naiveAccept++;common.push(x);
   const a=A[0],b=B[0],delta=a^b;
   const c=K.includes(delta),r=rep(a)^rep(b),D=rep(a)===rep(b);
   assert(c===oracle&&D===oracle,"quotient mismatch");
   // canonical min representative is used solely for coset equality, not assumed linear.
   diffSet.push(rep(delta));
   s.commonQueryPayloadBits.full+=2*h;s.commonQueryPayloadBits.quotient+=2*q;
   if(allChoices)for(const u of A)for(const v of B){assert(K.includes(u^v)===oracle&&rep(u)===rep(a)&&rep(v)===rep(b),"choice dependence");s.choiceChecks++}
   else for(const u of A){assert(rep(u)===rep(a),"L choice");s.choiceChecks++}
   if(!allChoices)for(const v of B){assert(rep(v)===rep(b),"M choice");s.choiceChecks++}
   if(oracle){let w=null;for(const k of KL){const m=delta^k;if(KM.includes(m)){w=a^k;assert(w===(b^m),"decomposition");break}}
    assert(w!==null&&ys.includes(w)&&L.includes(x|(w<<d))&&M.includes(x|(w<<d)),"witness");s.witnessChecks++;if(delta)s.positiveNonzeroDifference++;
   }else{s.falsePositive++;s.quotientReject++;fp++;assert(rep(delta)!==0,"bad rejection")}
  }
  // linear image quotient rank via coset count; min reps need not be treated as linear coordinates.
  const defect=dim(common)-dim(joint),used=dim([...new Set(diffSet)]);
  assert(defect===used&&defect<=q,"defect identity");s.defectHistogram[defect]=(s.defectHistogram[defect]||0)+1;s.usedDiscrepancyHistogram[used]=(s.usedDiscrepancyHistogram[used]||0)+1;
  if(fp&&KL.join(",")===KM.join(","))s.equalKernelFalsePositivePairs++;
 }
 const S=spaces(4),dimensions={};for(const L of S){let d=dim(L);dimensions[d]=(dimensions[d]||0)+1}assert(S.length===67&&JSON.stringify(dimensions)===JSON.stringify({0:1,1:15,2:35,3:15,4:1}),"population");
 const small=stats();for(const L of S)for(const M of S)check(L,M,2,2,small,true);
 const large=stats();for(let seed=1;seed<=64;seed++){let state=seed>>>0;function next(){state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0}const L=span(Array.from({length:1+(seed%8)},()=>next()&255)),M=span(Array.from({length:1+((seed+3)%8)},()=>next()&255));check(L,M,4,4,large,false)}
 const fibers=[[0,2],[0,1],[1,2]];const pairwise=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)pairwise.push(fibers[i].filter(y=>fibers[j].includes(y)));const triple=fibers[0].filter(y=>fibers[1].includes(y)&&fibers[2].includes(y));assert(pairwise.every(p=>p.length)&&triple.length===0,"3-party control");
 // Count conditional two-status-bit protocol separately, no setup or witness claim.
 for(const s of [small,large]){s.decisionPayloadBits.full=s.commonQueryPayloadBits.full+2*s.queries;s.decisionPayloadBits.quotient=s.commonQueryPayloadBits.quotient+2*s.queries}
 return {dimensions,small,large,threeService:{pairwise,triple},scope:"Independent set enumeration and coset membership, low bits visible; all small fiber choices, large individual fiber choice invariance; two-status-bit conditional payload illustration excludes setup and witness recovery."};
}
console.log(JSON.stringify(independentGraft(),null,2));
