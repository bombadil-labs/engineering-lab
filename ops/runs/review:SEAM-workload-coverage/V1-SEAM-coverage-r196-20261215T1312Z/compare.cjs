'use strict';
function audit(stored){
 const keys=["bitReads","bitWrites","wordReads","wordWrites","comparisons","labels","indexReads","indexWrites"], vec=(...v)=>keys.map((_,i)=>v[i]||0), add=(a,b)=>a.map((x,i)=>x+b[i]), obj=a=>Object.fromEntries(keys.map((k,i)=>[k,a[i]])), eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const rng=s=>()=>s=(Math.imul(s,1664525)+1013904223)>>>0;
 const sum=a=>a.reduce((x,y)=>x+y,0);let inc=0,checks=0,actual=0,matched=0,errors=[],summaries=[];
 const compare=(name,a,b)=>{if(!eq(a,b))errors.push({name,a,b});};
 for(const n of [16,64,256]){
  const size=2*n+1, map=vec(0,0,0,0,0,0,3*size-2,3*size-2);actual+=sum(map);
  const rank=(a,x,upper=false)=>{let lo=0,hi=a.length,probes=0;while(lo<hi){const mid=Math.floor((lo+hi)/2);probes++;if(a[mid]<x||(upper&&a[mid]===x))lo=mid+1;else hi=mid;}return [lo,probes]};
  const bits=x=>{let t=0;while(x){x&=x-1;t++}return t};
  const make=kind=>{
   let E=new Set(),peak=kind==="eager"?size:kind==="fenwick"?2*n+3:0,allocated=peak;
   const arr=()=>[...E].sort((a,b)=>a-b);
   const update=(l,r)=>{
    if(kind==="eager")return vec(r-l+2,r-l+2);
    if(kind==="fenwick"){let k=2;for(const x of [l,r])for(let j=x+1;j<=n+1;j+=j&-j)k++;return vec(k,k);}
    let v=vec();for(const x of [l,r]){const a=arr(),[i,probes]=rank(a,x),hit=E.has(x),member=+(i<a.length),shift=a.length-i-Number(hit);v=add(v,vec(0,0,probes+member+shift,shift+Number(!hit),probes+member));if(hit)E.delete(x);else{E.add(x);allocated++;peak=Math.max(peak,E.size);}}return v;
   };
   const scan=()=>{if(kind==="eager")return vec(size,size);if(kind==="fenwick")return vec(n+1,size);let a=arr(),k=a.length?a[a.length-1]+1:0;return vec(0,size,k,0,k);};
   const point=i=>{if(kind==="eager")return vec(1);if(kind==="fenwick")return vec(i>=n?1:bits(i+1));let a=arr(),[j,c]=rank(a,i<n?i:i-n,i<n);c+=+(i>=n&&j<a.length);return vec(0,0,c,0,c);};
   return {update,scan,point,state:()=>({peakStateEntries:peak,stateEntryInsertions:allocated,currentEntries:kind==="runs"?E.size:peak}),occupancy:()=>E.size};
  };
  const kinds=["eager","fenwick","runs"],control=kinds.map(make),prng=rng(0x51EA2026^n);for(let i=size-1;i>0;i--)prng();let cv=vec(),picked=0;
  const controlScan=()=>{for(const m of control)cv=add(cv,m.scan());checks+=3*size;};
  const controlEdit=(l,r)=>{inc+=3*(r-l);for(const m of control)cv=add(cv,m.update(l,r));};
  controlScan();for(const [l,r] of [[0,n],[0,n],[0,1],[n-1,n],[0,1],[n-1,n]]){controlEdit(l,r);controlScan();}for(let i=0;i<n;i++){cv[4]++;if(prng()%3===0){picked++;controlEdit(i,i+1);}}controlScan();actual+=sum(cv);compare("control "+n,{n,picked,counts:obj(cv)},stored.controls.find(x=>x.n===n));
  for(const workload of ["uniform","coverage","reordered"]){
   const er=rng(0x51EA2026^n^3),qr=rng(0x51EA2026^n^0xabcdef),models=kinds.map(make),pairs=new Set(),intervals=new Set(),hist={},rows=[];let occupancy=0,peak=0,changed=0;
   for(const kind of kinds)for(const order of ["canonical","permuted"])for(const points of [0,1,8])for(const scanEvery of [16,1])rows.push({kind,order,points,scanEvery,total:order==="permuted"?map.slice():vec(),max:vec(),update:vec(),point:vec(),full:vec()});
   for(let e=0;e<256;e++){
    let l,r,a,b;if(workload==="uniform"||n===16){if(workload==="uniform"){a=er()%n;b=er()%n;}else{let j=workload==="coverage"?e:(73*e+19)%256;a=Math.floor(j/n);b=j%n;}pairs.add(a+","+b);l=Math.min(a,b);r=Math.max(a,b)+1;}else{let j=workload==="coverage"?e:255-e,len=1+j%n;l=(73*j+19)%(n-len+1);r=l+len;}
    intervals.add(l+","+r);hist[r-l]=(hist[r-l]||0)+1;inc+=3*(r-l);changed+=r-l+2;checks+=r-l+3+6*size+48;
    const query=Array.from({length:8},()=>qr()%size);
    for(let i=0;i<3;i++){let m=models[i],u=m.update(l,r),s=m.scan(),q=query.map(m.point);let allq=q.reduce(add,vec());actual+=sum(u)+sum(s)+5*size+2*sum(allq)+32;
     for(const row of rows.filter(z=>z.kind===kinds[i])){const perm=row.order==="permuted",p=row.points===0?vec():row.points===1?q[0]:allq,pp=add(p,vec(0,0,0,0,0,row.points,perm?2*row.points:0)),ff=(e+1)%row.scanEvery===0?add(s,vec(size,0,0,0,0,size,perm?size:0)):vec(),v=add(add(u,pp),ff);row.update=add(row.update,u);row.point=add(row.point,pp);row.full=add(row.full,ff);row.total=add(row.total,v);row.max=row.max.map((x,i)=>Math.max(x,v[i]));}
    }
    const k=models[2].occupancy();occupancy+=k;peak=Math.max(peak,k);
   }
   const expectedCov=stored.coverage.find(x=>x.n===n&&x.workload===workload);
   const cov={orderedPairs:n===16||workload==="uniform"?pairs.size:null,distinctIntervals:intervals.size,lengthHistogram:hist,completedEpochs:256,peakEndpoints:peak,sumEndpoints:occupancy,meanEndpoints:occupancy/256};
   for(const k of Object.keys(cov))compare("coverage "+n+"/"+workload+"/"+k,cov[k],expectedCov[k]);
   for(const row of rows){const {kind,order,points,scanEvery}=row, expected=stored.rows.find(z=>z.n===n&&z.workload===workload&&z.kind===kind&&z.order===order&&z.points===points&&z.scanEvery===scanEvery);const got={n,workload,kind,order,points,scanEvery,total:obj(row.total),max:obj(row.max),update:obj(row.update),point:obj(row.point),full:obj(row.full),changedLabels:changed,changedIndexReads:order==="permuted"?changed:0,epochs:256,mean:obj(add(add(row.update,row.point),row.full).map(x=>x/256)),state:models[kinds.indexOf(kind)].state(),indexEntries:order==="permuted"?2*size:0};if(eq(got,expected))matched++;else for(const k of Object.keys(got))if(!eq(got[k],expected[k]))errors.push({name:[n,workload,kind,order,points,scanEvery,k].join("/"),a:got[k],b:expected[k]});}
   summaries.push({n,workload,mean:occupancy/256,eager:rows[0].update[1],fenwick:rows[12].update[1],runs:rows[24].update[3]});
  }
 }
 compare("incidences",inc,stored.referenceIncidences);compare("checks",checks,stored.checks);compare("candidate",actual,stored.actualCandidateCount);
 return {matched,inc,checks,actual,errors,summaries};
}
const fs=require('fs');const s=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));console.log(JSON.stringify(audit(s.revised),null,2));
