"use strict";
function run(){
 const CAP=10000000,n=6,N=1<<n,all=N-1;
 let spent=1147616,cost={},fCost={},rows=0,next=null,first={},families=[],discrepancy=null;
 const charge=(phase,op,k=1)=>{if(spent+k>CAP)throw Error("hard cap before "+phase+"/"+op);spent+=k;const key=phase+"/"+op;cost[key]=(cost[key]||0)+k;fCost[key]=(fCost[key]||0)+k};
 const bit=i=>1<<(n-1-i);
 const pc=(z,p)=>{let s=0;for(let i=0;i<n;i++){charge(p,"bit_visit");if(z&bit(i))s++}return s};
 const and=(a,b,p)=>{charge(p,"and");return a&b};
 const xor=(a,b,p)=>{charge(p,"xor");return a^b};
 const or=(a,b,p)=>{charge(p,"or");return a|b};
 const edgesOf=kind=>{
  const path=Array.from({length:n-1},(_,i)=>[i,i+1]);
  const cyclic=k=>Array.from({length:n},(_,i)=>Array.from({length:k},(_,j)=>(i+j)%n).sort((a,b)=>a-b));
  let src=kind==="path"?path:kind==="cycle"?cyclic(2):kind==="single4"?[[0,1,2,3]]:kind==="triples"?cyclic(3):kind==="quadruples"?cyclic(4):[...path,...Array.from({length:n/2},(_,i)=>[2*i]),...cyclic(3),...cyclic(4)];
  let e=[...new Set(src.map(v=>v.join(",")))].sort().map(s=>s.split(",").map(Number));
  return e.map((v,i)=>({sites:v,mask:v.reduce((a,j)=>a|bit(j),0),w:i%2===0?1:-1}));
 };
 function pairTerms(x,y,E,p){return E.map(e=>{let a=1,b=1;for(const i of e.sites){charge(p,"edge_incidence",2);if(x&bit(i))a=-a;if(y&bit(i))b=-b;}charge(p,"term_arithmetic",2);return e.w*(a+b)})}
 function sum(a,p){let s=0;for(let v of a){charge(p,"sum");s+=v}return s}
 function exhaustive(x,y,D,E,base){
  let exact=[],total=[],eb=sum(base,"A");
  for(let m=0;m<N;m++){charge("A","candidate_visit");if(and(m,D,"A")!==m)continue;
   const nx=xor(x,m,"A"),ny=xor(y,m,"A");const t=pairTerms(nx,ny,E,"A");let ok=true;
   for(let i=0;i<E.length;i++){charge("A","term_compare");if(t[i]!==base[i])ok=false}
   if(ok)exact.push(m);let et=sum(t,"A");charge("A","energy_compare");if(et===eb)total.push(m);
  }return {exact,total};
 }
 function geom(D,E){
  let groups=[];for(let i=0;i<n;i++){charge("B_build","bit_visit");if(D&bit(i))groups.push(bit(i))}
  for(const e of E){let q=and(e.mask,D,"B_build");let newg=[],merged=0;
   for(const g of groups){charge("B_build","group_visit");if(and(g,q,"B_build"))merged=or(merged,g,"B_build");else newg.push(g)}
   if(merged)newg.push(merged);groups=newg;
  }return groups.sort((a,b)=>a-b);
 }
 function kernel(D,E){
  const p="C_build",mat=[],piv=[];
  for(const e of E){let q=and(e.mask,D,p);if(q&&pc(q,p)%2===0)mat.push(q)}
  let rank=0;
  for(let i=0;i<n;i++){charge(p,"bit_visit");if(!(D&bit(i)))continue;
   let j=rank;while(j<mat.length){charge(p,"row_visit");if(and(mat[j],bit(i),p))break;j++}
   if(j===mat.length)continue;[mat[j],mat[rank]]=[mat[rank],mat[j]];charge(p,"row_swap");
   for(let k=0;k<mat.length;k++){charge(p,"row_visit");if(k!==rank&&and(mat[k],bit(i),p))mat[k]=xor(mat[k],mat[rank],p)}
   piv.push(i);rank++;
  }
  let basis=[];for(let i=0;i<n;i++){charge(p,"bit_visit");if(!(D&bit(i)))continue;let isPivot=false;for(let j of piv){charge(p,"pivot_compare");if(i===j)isPivot=true}if(isPivot)continue;
   let v=bit(i);for(let k=0;k<rank;k++){charge(p,"row_visit");if(and(mat[k],bit(i),p))v=or(v,bit(piv[k]),p)}basis.push(v);
  }return {basis,rank,rows:mat.length};
 }
 function gen(basis,p){let a=[];for(let c=0;c<(1<<basis.length);c++){let m=0;charge(p,"coefficient_word");for(let j=0;j<basis.length;j++){charge(p,"coefficient_bit");if(c&(1<<j))m=xor(m,basis[j],p)}a.push(m)}return a.sort((a,b)=>a-b)}
 function same(a,b,p){charge(p,"length_compare");if(a.length!==b.length)return false;for(let i=0;i<a.length;i++){charge(p,"mask_compare");if(a[i]!==b[i])return false}return true}
 function support(b,p){let bits=0;for(let v of b)bits+=pc(v,p);const bytes=JSON.stringify(b).length;charge(p,"serialized_ascii_byte",bytes);return {bits,bytes}}
 function verify(a,x,y,D,E,base,p){const e0=sum(base,p),w0=1n<<BigInt(2*E.length-e0),den=BigInt(a.length);let checks=0;for(let m of a){let nx=xor(x,m,p),ny=xor(y,m,p);let d2=xor(nx,ny,p);let rx=xor(nx,m,p),ry=xor(ny,m,p);charge(p,"state_compare",3);if(d2!==D||rx!==x||ry!==y)throw Error("reverse");
  let en=sum(pairTerms(nx,ny,E,p),p);let wn=1n<<BigInt(2*E.length-en);charge(p,"weight_shift");charge(p,"balance_cross_product",2);charge(p,"weight_compare");if(w0*den!==wn*den)throw Error("balance");checks++;
 }return checks}
 function stats(a,D,p){let d=Array(n+1).fill(0),target=0,nontrivial=0;let sites=[];for(let i=0;i<n;i++){charge(p,"bit_visit");if(D&bit(i))sites.push(i)}for(let m of a){d[pc(m,p)]++;charge(p,"mask_compare",2);if(m!==0&&m!==D)nontrivial++;if(sites.length>=2){charge(p,"bit_visit",2);if((m&bit(sites[0]))&&!(m&bit(sites[1])))target++}}return {distance:d,target,nontrivial,unordered:D?a.length/2:1}}
 const plus=(a,b)=>{for(let i=0;i<a.length;i++)a[i]+=b[i]};
 outer:for(let kind of ["path","cycle","single4","triples","quadruples","mixed"]){
  const E=edgesOf(kind);fCost={};
  let agg={kind,edges:E,rows:0,termMasks:0,totalMasks:0,geomMasks:0,kernelMasks:0,extraTotalRows:0,extraKernelRows:0,geomStrictRows:0,targetBetterRows:0,rankHistogram:Array(n+1).fill(0),rowConstraintHistogram:{},distanceA:Array(n+1).fill(0),distanceB:Array(n+1).fill(0),distanceC:Array(n+1).fill(0),nontrivialA:0,nontrivialB:0,nontrivialC:0,unorderedA:0,unorderedB:0,unorderedC:0,targetA:0,targetB:0,targetC:0,B_supportBits:0,C_supportBits:0,B_serializedBasisBytes:0,C_serializedBasisBytes:0,B_drawMeanTwice:0,C_drawMeanTwice:0,balanceA:0,balanceB:0,balanceC:0,preflightMax:0,actualMax:0};
  families.push(agg);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++){
   const bound=10000+N*(500+80*E.length*n)+N*N; // n6 conservative row bound, explicitly includes quadratic support comparison
   if(spent+bound>CAP){next={kind,x,y,phase:"row preflight",bound,remaining:CAP-spent};agg.cost={...fCost};break outer}
   const before=spent;charge("common","row_preflight");const D=xor(x,y,"common"),base=pairTerms(x,y,E,"common");
   try{
    const A=exhaustive(x,y,D,E,base),B=geom(D,E),C=kernel(D,E);
    const b=gen(B,"B_enum"),c=gen(C.basis,"C_enum");
    if(!same(A.exact,c,"compare"))throw Error("term oracle/kernel mismatch");
    for(let m of b){let ok=false;for(let q of c){charge("compare","mask_compare");if(m===q)ok=true}if(!ok)throw Error("geometry mask not valid")}
    if((kind==="path"||kind==="cycle")&&!same(b,c,"compare"))throw Error("pairwise equivalence");
    const sa=stats(A.exact,D,"A_stats"),sb=stats(b,D,"B_stats"),sc=stats(c,D,"C_stats"),bs=support(B,"B_storage"),cs=support(C.basis,"C_storage");
    const va=verify(A.exact,x,y,D,E,base,"A_verify"),vb=verify(b,x,y,D,E,base,"B_verify"),vc=verify(c,x,y,D,E,base,"C_verify");
    let extra=A.total.length>A.exact.length,strict=b.length<c.length,better=sc.target>sb.target;
    const witness={kind,x,y,D,edges:E,term:A.exact,total:A.total,geometry:b,kernel:c,geometryBasis:B,kernelBasis:C.basis,targetB:sb.target,targetC:sc.target,base};
    if(extra&&!first.cancellation)first.cancellation=witness;
    if(strict&&!first.geometryStrict)first.geometryStrict=witness;
    if(better&&!first.targetBetter)first.targetBetter=witness;
    if(kind==="single4"&&x===0&&y===all)first.allD=witness;
    if(kind==="triples"&&x===0&&y===all)first.oddAllD=witness;
    const actual=spent-before;if(actual>bound)throw Error("preflight underestimate");
    agg.rows++;rows++;agg.termMasks+=A.exact.length;agg.totalMasks+=A.total.length;agg.geomMasks+=b.length;agg.kernelMasks+=c.length;
    agg.extraTotalRows+=+extra;agg.extraKernelRows+=+strict;agg.geomStrictRows+=+strict;agg.targetBetterRows+=+better;
    agg.rankHistogram[C.rank]++;agg.rowConstraintHistogram[C.rows]=(agg.rowConstraintHistogram[C.rows]||0)+1;
    plus(agg.distanceA,sa.distance);plus(agg.distanceB,sb.distance);plus(agg.distanceC,sc.distance);
    agg.nontrivialA+=sa.nontrivial;agg.nontrivialB+=sb.nontrivial;agg.nontrivialC+=sc.nontrivial;agg.unorderedA+=sa.unordered;agg.unorderedB+=sb.unordered;agg.unorderedC+=sc.unordered;
    agg.targetA+=sa.target;agg.targetB+=sb.target;agg.targetC+=sc.target;agg.B_supportBits+=bs.bits;agg.C_supportBits+=cs.bits;agg.B_serializedBasisBytes+=bs.bytes;agg.C_serializedBasisBytes+=cs.bytes;
    // Per uniform draw: one coefficient word, k coefficient bit reads, k/2 expected selected basis XORs, 2 application XORs. Twice expected cost.
    agg.B_drawMeanTwice+=6+3*B.length;agg.C_drawMeanTwice+=6+3*C.basis.length;
    agg.balanceA+=va;agg.balanceB+=vb;agg.balanceC+=vc;agg.preflightMax=Math.max(agg.preflightMax,bound);agg.actualMax=Math.max(agg.actualMax,actual);
   }catch(e){discrepancy={kind,x,y,message:String(e)};next={kind,x,y,phase:"failed row"};agg.cost={...fCost};break outer}
  }
  agg.cost={...fCost};
 }
 if(!next)next={n:8,kind:"path",x:0,y:0,phase:"unexecuted n8 suffix; intentional n6 checkpoint"};
 for(let a of families){const phaseSum=p=>Object.entries(a.cost).filter(([k])=>k.startsWith(p+"/")).reduce((s,[k,v])=>s+v,0);a.amortized=[1,8,64].map(draws=>({draws,B_total:phaseSum("B_build")+draws*a.B_drawMeanTwice/2,C_total:phaseSum("C_build")+draws*a.C_drawMeanTwice/2}));}
 return {schema:"WEAVE-n6-suffix-v1",n,rows,priorSpent:1147616,suffixSpent:spent-1147616,spent,cap:CAP,remaining:CAP-spent,next,discrepancy,cost,families,first,conventions:{bits:"site 0 most significant; ascending integer x,y gives lexicographic binary vectors",energy:"H=sum w times product of spins; integer weights alternate by sorted edge list",geometry:"union of all disagreement edge intersections",meter:"precharged named bit/row/candidate/group/pivot/term visits, bitwise ops, arithmetic/comparisons, coefficient words and bits, serialized ASCII bytes, balance products; excludes JS control, sorting, aggregation and fixture generation; not physical cost; row bound deliberately loose for n6, with N*N support-comparison allowance; suffix meter only, prior expenditure retained",draw:"analytical expectation under uniform independent bits; one word, k bit visits, k/2 XORs and two application XORs; no RNG or physical timing measured; storage/validation not included in amortized table",target:"first disagreement site swapped while second preserved; no eligible target if fewer than two",balance:"exact integer weights 2^(2m-Epair); common D yields same basis and denominator, verify every returned mask reverses and has equal cross-product",limitations:"n6 frozen prefix only; n8 unexecuted; no equilibrium mixing; exact exchange-only chain reducible because D invariant; no single-spin arm; no primitive validation by independent reviewer"}};
}


console.log(JSON.stringify(run(),null,2));
