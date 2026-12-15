// Node replay: node replay.js
function run(){
 const keys=["bitReads","bitWrites","wordReads","wordWrites","comparisons","labels","indexReads","indexWrites"], zero=()=>Object.fromEntries(keys.map(k=>[k,0])), sum=(...a)=>Object.fromEntries(keys.map(k=>[k,a.reduce((s,v)=>s+v[k],0)]));let actual=0,inc=0,checks=0,where={},rows=[],controls=[],failure=null;const coverage=[];let pending=null;
 function charge(c,k,v=1){if(actual+v>30000000)throw Error("candidate cap");actual+=v;c[k]+=v}
 function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}}
 function make(n,kind){
  const size=2*n+1,d=kind==="eager"?new Uint8Array(size):kind==="fenwick"?new Uint8Array(n+1):null, tree=kind==="fenwick"?new Uint8Array(n+2):null, ends=[];
  let peak=kind==="eager"?size:kind==="fenwick"?2*n+3:0,alloc=peak;
  function flip(a,i,c){charge(c,"bitReads");charge(c,"bitWrites");a[i]^=1}
  function lower(x,c,upper=false){let l=0,h=ends.length;while(l<h){let m=(l+h)>>1;charge(c,"wordReads");charge(c,"comparisons");if(ends[m]<x||(upper&&ends[m]===x))l=m+1;else h=m}return l}
  function end(x,c){let i=lower(x,c);let hit=false;if(i<ends.length){charge(c,"wordReads");charge(c,"comparisons");hit=ends[i]===x}if(hit){for(let j=i;j<ends.length-1;j++){charge(c,"wordReads");charge(c,"wordWrites");ends[j]=ends[j+1]}ends.pop()}else{ends.push(0);alloc++;for(let j=ends.length-1;j>i;j--){charge(c,"wordReads");charge(c,"wordWrites");ends[j]=ends[j-1]}charge(c,"wordWrites");ends[i]=x;peak=Math.max(peak,ends.length)}}
  function edit(l,r,c){if(kind==="eager"){for(let i=l;i<r;i++)flip(d,i,c);flip(d,n+l,c);flip(d,n+r,c)}else if(kind==="fenwick"){for(const x of [l,r]){flip(d,x,c);for(let j=x+1;j<tree.length;j+=j&-j)flip(tree,j,c)}}else{end(l,c);end(r,c)}}
  function point(i,c){if(kind==="eager"){charge(c,"bitReads");return d[i]}if(kind==="fenwick"){if(i>=n){charge(c,"bitReads");return d[i-n]}let v=0;for(let j=i+1;j>0;j-=j&-j){charge(c,"bitReads");v^=tree[j]}return v}if(i<n)return lower(i,c,true)&1;let x=i-n,j=lower(x,c);if(j===ends.length)return 0;charge(c,"wordReads");charge(c,"comparisons");return +(ends[j]===x)}
  function scan(c){let a=new Uint8Array(size);if(kind==="eager"){for(let i=0;i<size;i++){charge(c,"bitReads");charge(c,"bitWrites");a[i]=d[i]}}else if(kind==="fenwick"){let v=0;for(let i=0;i<=n;i++){charge(c,"bitReads");let b=d[i];v^=b;charge(c,"bitWrites");a[n+i]=b;if(i<n){charge(c,"bitWrites");a[i]=v}}}else{let j=0,v=0;for(let i=0;i<=n;i++){let b=0;if(j<ends.length){charge(c,"wordReads");charge(c,"comparisons");if(ends[j]===i){b=1;j++}}v^=b;charge(c,"bitWrites");a[n+i]=b;if(i<n){charge(c,"bitWrites");a[i]=v}}}return a}
  return {edit,point,scan,stats:()=>({peakStateEntries:peak,stateEntryInsertions:alloc,currentEntries:kind==='runs'?ends.length:peak})}
 }
 function refedit(ref,n,l,r){for(let i=l;i<r;i++){if(inc+checks+3>16688078)throw Error("reference cap");inc+=3;for(const j of [i,n+i,n+i+1])ref[j]^=1}}
 function eq(v,b){if(inc+checks+1>16688078)throw Error('combined reference cap');checks++;if(v!==b)throw Error("mismatch "+JSON.stringify({where,v,b}))}
 const kinds=["eager","fenwick","runs"];
 try{for(const n of [16,64,256]){
  const size=2*n+1,rand=rng((0x51EA2026^n)>>>0),perm=Array.from({length:size},(_,i)=>i),mapCost=zero();for(let i=size-1;i>0;i--){let j=rand()%(i+1);charge(mapCost,"indexReads",2);charge(mapCost,"indexWrites",2);[perm[i],perm[j]]=[perm[j],perm[i]]}const inv=new Int32Array(size);for(let i=0;i<size;i++){charge(mapCost,"indexReads");charge(mapCost,"indexWrites");inv[perm[i]]=i}
  // independent controls; explicitly decompose a noncontiguous mask by scanning each face.
  where={n,control:true};const cref=new Uint8Array(size),cm=kinds.map(k=>make(n,k)),cc=zero();const control=()=>{for(const m of cm){const a=m.scan(cc);for(let i=0;i<size;i++)eq(a[i],cref[i])}};
  control();for(const [l,r] of [[0,n],[0,n],[0,1],[n-1,n],[0,1],[n-1,n]]){refedit(cref,n,l,r);for(const m of cm)m.edit(l,r,cc);control()}let picked=0;for(let i=0;i<n;i++){charge(cc,"comparisons");if(rand()%3===0){picked++;refedit(cref,n,i,i+1);for(const m of cm)m.edit(i,i+1,cc)}}control();controls.push({n,picked,counts:cc});
  for(const workload of ["uniform","coverage","reordered"]){
   where={n,workload,epoch:0};const editR=rng((0x51EA2026^n^3)>>>0),queryR=rng((0x51EA2026^n^0xabcdef)>>>0),reference=new Uint8Array(size),models=kinds.map(k=>make(n,k)),records=[];
   for(const k of kinds)for(const order of ["canonical","permuted"])for(const points of [0,1,8])for(const scanEvery of [16,1])records.push({n,workload,kind:k,order,points,scanEvery,total:order==="permuted"?{...mapCost}:zero(),max:zero(),update:zero(),point:zero(),full:zero(),changedLabels:0,changedIndexReads:0,epochs:0});
   const schedule=[],pairSet=new Set(),intervalSet=new Set(),hist=Object.create(null);let rngCalls=0,mods=0,affine=0,minmax=0,indexArithmetic=0;
   for(let j=0;j<256;j++){let a,b,l,r;if(workload==="uniform"){a=editR()%n;b=editR()%n;rngCalls+=2;mods+=2;l=Math.min(a,b);r=Math.max(a,b)+1;minmax+=2}
   else if(n===16){const i=workload==="coverage"?j:(73*j+19)%256;if(workload==="reordered"){affine+=2;mods++}a=Math.floor(i/n);b=i%n;mods++;indexArithmetic++;l=Math.min(a,b);r=Math.max(a,b)+1;minmax+=2}
   else{const i=workload==="coverage"?j:255-j;if(workload==="reordered")indexArithmetic++;const len=1+i%n;l=(73*i+19)%(n-len+1);r=l+len;mods+=2;affine+=2;indexArithmetic+=4}
   schedule.push([l,r]);if(a!==undefined)pairSet.add(a+","+b);intervalSet.add(l+","+r);hist[r-l]=(hist[r-l]||0)+1}
   const cv={n,workload,orderedPairs:n===16||workload==="uniform"?pairSet.size:null,distinctIntervals:intervalSet.size,lengthHistogram:hist,scheduleCosts:{rngCalls,mods,affine,minmax,indexArithmetic,intervalEntries:512,diagnosticSetEntries:pairSet.size+intervalSet.size},completedEpochs:0,peakEndpoints:0,sumEndpoints:0};pending=cv;
   for(let e=0;e<256;e++){
    where.epoch=e;const [l,r]=schedule[e];
    const prior=reference.slice();refedit(reference,n,l,r);const changed=[];for(let i=0;i<size;i++)if(prior[i]!==reference[i])changed.push(i);const predicted=[...Array.from({length:r-l},(_,i)=>i+l),n+l,n+r];eq(changed.length,predicted.length);for(let i=0;i<changed.length;i++)eq(changed[i],predicted[i]);
    const query=Array.from({length:8},()=>queryR()%size);
    for(let mi=0;mi<models.length;mi++){
     const m=models[mi],kind=kinds[mi],u=zero(),sc=zero();where.kind=kind;m.edit(l,r,u);const a=m.scan(sc);
     // Full canonical and permuted labelled streams, same requested order (ascending external label).
     const emits={};for(const order of ["canonical","permuted"]){const f=zero();for(let label=0;label<size;label++){let i=label;if(order==="permuted"){charge(f,"indexReads");i=inv[label]}charge(f,"bitReads");charge(f,"labels");eq(a[i],reference[i])}emits[order]=f}
     for(const order of ["canonical","permuted"]){let q=zero(),one=zero();for(let j=0;j<8;j++){let i=query[j];if(order==="permuted"){charge(q,"indexReads",2);i=inv[perm[i]]}const v=m.point(i,q);charge(q,"labels");eq(v,reference[query[j]]);if(j===0)one={...q}}
      for(const row of records.filter(x=>x.kind===kind&&x.order===order)){const qp=row.points===0?zero():row.points===1?one:q,fp=(e+1)%row.scanEvery===0?sum(sc,emits[order]):zero(),v=sum(u,qp,fp);row.total=sum(row.total,v);row.update=sum(row.update,u);row.point=sum(row.point,qp);row.full=sum(row.full,fp);for(const key of keys)row.max[key]=Math.max(row.max[key],v[key]);row.changedLabels+=predicted.length;row.changedIndexReads+=order==="permuted"?predicted.length:0;row.epochs++}
     }
    }
    const current=models[2].stats().currentEntries;cv.completedEpochs++;cv.peakEndpoints=Math.max(cv.peakEndpoints,current);cv.sumEndpoints+=current;
   }
   cv.meanEndpoints=cv.sumEndpoints/cv.completedEpochs;coverage.push(cv);pending=null;
   for(const row of records){row.mean=Object.fromEntries(keys.map(k=>[k,(row.update[k]+row.point[k]+row.full[k])/row.epochs]));row.state=models[kinds.indexOf(row.kind)].stats();row.indexEntries=row.order==="permuted"?2*size:0}
   rows.push(...records);
  }
 }}catch(e){failure={message:String(e),where:{...where}}}
 return {coverage,pending,seed:"0x51EA2026",actualCandidateCount:actual,referenceIncidences:inc,checks,controls,rows,failure,notes:"Counts are logical data accesses, comparisons, and labels, not instructions or wall time. Shared scans/edits reused for all counterfactual consumer schedules; totals charge each schedule separately. Index construction counts swaps/inverse writes, not random arithmetic or array initialization; state insertions/peak entries separate. Candidate cap applies to executed counted events, not sum of counterfactual rows. Changed output cost counts exact labels and optional forward-map lookups, not sorting. Full scratch 2n+1 bits per materialization. Point permutation translation charges both directions to keep coordinate requests identical; consumer-native external-label-only input would use one lookup."}
}
console.log(JSON.stringify(run(),null,2));
