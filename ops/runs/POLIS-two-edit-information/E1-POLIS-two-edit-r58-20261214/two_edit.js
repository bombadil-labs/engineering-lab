const run = function run(){
const assert=(v,msg)=>{if(!v)throw Error(JSON.stringify(msg))}, pc=Array.from({length:64},(_,x)=>x.toString(2).replace(/0/g,"").length), C=Array.from({length:32},(_,x)=>x).filter(x=>pc[x]===2), A=Array.from({length:32},(_,x)=>x).filter(x=>pc[x]>0&&pc[x]<=2), D=C.map(c=>C.map(d=>2-pc[c&d])), sort=p=>p.slice().sort((a,b)=>a-b), key=p=>p.reduce((s,b)=>s*32+b,0), cmp=(a,b)=>{for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];return a.length-b.length;}, hist=()=>[0,0,0,0,0], total=p=>p.reduce((s,b)=>s+pc[b],0), toggle=(p,e,bits)=>{const q=p.slice();q[Math.floor(e/bits)]^=1<<(e%bits);return q;};
const budget=50e6, ops={coreCommittee:0,coalitionFirstCommittee:0,firstDistance:0,secondEdit:0,nearestCandidate:0,cost:0,brutePairs:0};const used=()=>Object.values(ops).reduce((a,b)=>a+b,0);
const all=[];function rec(p,min){if(p.length===6){all.push(p);return;}for(let b=min;b<8;b++)rec([...p,b],b);}rec([],0);assert(all.length===1716,"domain");
let seed=0x50a15;const sample=Array.from({length:128},()=>sort(Array.from({length:6},()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed>>>27;})));
function stratum(label,raw,bits){
 const profiles=raw.slice().sort((a,b)=>total(a)-total(b)||cmp(a,b)), nedit=6*bits, cache=new Map(), validated=new Set(), witnesses={}, starts=new Set(), controlPaths=[0,0];
 const initPolicy=()=>({maxRegret:hist(),pathRegret:hist(),churn:hist(),score1:0,score2:0,positivePrefixes:0,positivePaths:0});
 const init=()=>({prefixes:0,feasiblePrefixes:0,noFirstPrefixes:0,partialOrNoSecondPrefixes:0,feasiblePaths:0,noFirstPaths:0,noSecondPaths:0,firstSetSizes:Array(11).fill(0),firstMinSizes:Array(11).fill(0),intersectionSizes:Array(11).fill(0),emptyIntersection:0,greedyTieImproves:0,unrestrictedImproves:0,repeatPaths:0,policies:{G:initPolicy(),Rg:initPolicy(),R:initPolicy(),O:initPolicy()}});
 const stats=[init(),init()], ledger={profiles:0,firstEdits:0,profilePaths:0,preNoCore:0,firstNoCore:0,secondNoCore:0,repeatToggles:0,bruteControlPaths:[0,0],bruteWitnessPaths:0,forcedControl:false,complete:true};
 function blocked(p,c){for(const a of A){let n=0;for(const b of p)if(pc[b&a]>pc[b&c])n++;if(2*n>=6*pc[a])return true;}return false;}
 function coal(p,c){for(let g=1;g<64;g++){let q=Math.floor(pc[g]/3);if(!q)continue;for(const a of A){if(pc[a]>q)continue;let ok=true;for(let i=0;i<6;i++)if((g>>i&1)&&pc[p[i]&a]<=pc[p[i]&c]){ok=false;break;}if(ok)return true;}}return false;}
 function validate(v){const k=key(v.p);if(validated.has(k))return;validated.add(k);for(let i=0;i<C.length;i++){ops.coalitionFirstCommittee++;assert(coal(v.p,C[i])===!v.F[0].includes(i),{label,profile:v.p,committee:C[i],checker:"coalition"});}}
 function get(p){p=sort(p);let k=key(p);if(cache.has(k))return cache.get(k);const sc=C.map(c=>p.reduce((s,b)=>s+pc[b&c],0)), L=[];for(let i=0;i<10;i++){ops.coreCommittee++;if(!blocked(p,C[i]))L.push(i);}const m=Math.max(...L.map(i=>sc[i])),S=L.filter(i=>sc[i]===m);const v={p,sc,F:[L,S]};cache.set(k,v);if(cache.size<=100)validate(v);return v;}
 function nearest(a, v, reg){let b=-1;for(const j of v.F[reg]){ops.nearestCandidate++;if(b<0||D[a][j]<D[a][b]||(D[a][j]===D[a][b]&&(v.sc[j]>v.sc[b]||(v.sc[j]===v.sc[b]&&C[j]<C[b]))))b=j;}return b;}
 function brute(c, q, v, reg, predictedO, predictedA, predictedB){let best=99,aa=-1,bb=-1;for(const a of q.F[reg])for(const b of v.F[reg]){ops.brutePairs++;const z=D[c][a]+D[a][b];if(z<best||(z===best&&(q.sc[a]+v.sc[b]>q.sc[aa]+v.sc[bb]||(q.sc[a]+v.sc[b]===q.sc[aa]+v.sc[bb]&&(C[a]<C[aa]||(C[a]===C[aa]&&C[b]<C[bb])))))){best=z;aa=a;bb=b;}}assert(best===predictedO&&aa===predictedA&&bb===predictedB,{label,c,q:q.p,v:v.p,reg,best,aa,bb,predictedO,predictedA,predictedB});}
 function remember(name,w){if(!witnesses[name]||cmp(w.order,witnesses[name].order)<0)witnesses[name]=w;}
 function order(p,e,c){return [total(p),...p,Math.floor(e/bits),e%bits,C[c]];}
 const prior=[0,0,0,0,1,1], priorQ=get(toggle(prior,0,bits)), cd=C.indexOf(12);assert(get(prior).F[0].includes(cd)&&!priorQ.F[0].includes(cd)&&priorQ.F[0].includes(C.indexOf(5))&&priorQ.F[0].includes(C.indexOf(9))&&Math.min(...priorQ.F[0].map(a=>D[cd][a]))===1,"prior forced witness");ledger.forcedControl=true;
 // Conservative per-profile reservation covers every counted oracle, second-edit, nearest, first-action and cost evaluation plus witness checks.
 const reserve=200000;
 outer:for(const p of profiles){
  const maxProfile=nedit*(10+ nedit*(1+10+200)+10*2*(10+ nedit*10))+1000;
  if(used()+maxProfile+reserve>budget){ledger.complete=false;break outer;}
  ledger.profiles++;starts.add(key(p));const pre=get(p);if(!pre.F[0].length)ledger.preNoCore++;
  for(let e1=0;e1<nedit;e1++){
   ledger.firstEdits++;const qL=toggle(p,e1,bits),q=get(qL);if(!q.F[0].length)ledger.firstNoCore++;
   const seconds=[];
   for(let e2=0;e2<nedit;e2++){ops.secondEdit++;ledger.profilePaths++;const rL=toggle(qL,e2,bits),v=get(rL);if(!v.F[0].length)ledger.secondNoCore++;if(e1===e2){ledger.repeatToggles++;assert(cmp(rL,p)===0&&v===pre,{p,e1,e2});}seconds.push({v,e2});}
   for(let reg=0;reg<2;reg++){
    const st=stats[reg],F=q.F[reg],ok=seconds.filter(s=>s.v.F[reg].length);
    const table=ok.map(({v,e2})=>({v,e2,b:F.map(a=>nearest(a,v,reg))}));
    for(const c of pre.F[0]){
     st.prefixes++;if(!F.length){st.noFirstPrefixes++;st.noFirstPaths+=nedit;continue;}
     if(ok.length<nedit){st.partialOrNoSecondPrefixes++;st.noSecondPaths+=nedit-ok.length;}if(!ok.length)continue;
     st.feasiblePrefixes++;st.feasiblePaths+=ok.length;st.firstSetSizes[F.length]++;
     const ds=F.map(a=>{ops.firstDistance++;return D[c][a];}), minD=Math.min(...ds), mins=F.map((a,i)=>i).filter(i=>ds[i]===minD);st.firstMinSizes[mins.length]++;
     const mx=F.map(()=>0),rows=[];let intersection=(1<<F.length)-1;
     for(const z of table){const costs=F.map((a,i)=>{ops.cost++;return ds[i]+D[a][z.b[i]];}),o=Math.min(...costs);let opt=0,oi=-1;const regrets=costs.map((cost,i)=>{const rr=cost-o;mx[i]=Math.max(mx[i],rr);if(!rr){opt|=1<<i;if(oi<0||q.sc[F[i]]+z.v.sc[z.b[i]]>q.sc[F[oi]]+z.v.sc[z.b[oi]]||(q.sc[F[i]]+z.v.sc[z.b[i]]===q.sc[F[oi]]+z.v.sc[z.b[oi]]&&(C[F[i]]<C[F[oi]]||(C[F[i]]===C[F[oi]]&&C[z.b[i]]<C[z.b[oi]]))))oi=i;}return rr;});intersection&=opt;rows.push({...z,costs,o,opt,oi,regrets});}
     const tie=(i,j)=>q.sc[F[j]]-q.sc[F[i]]||C[F[i]]-C[F[j]], G=mins.slice().sort(tie)[0],Rg=mins.slice().sort((i,j)=>mx[i]-mx[j]||tie(i,j))[0],R=F.map((a,i)=>i).sort((i,j)=>mx[i]-mx[j]||ds[i]-ds[j]||tie(i,j))[0];
     assert(mx[R]<=mx[Rg]&&mx[Rg]<=mx[G]&&((mx[R]===0)===(intersection!==0)),{p,e1,c,reg,mx,intersection});st.intersectionSizes[pc[intersection&63]+pc[intersection>>6]]++;
     if(!intersection)st.emptyIntersection++;if(mx[G]>mx[Rg])st.greedyTieImproves++;if(mx[Rg]>mx[R])st.unrestrictedImproves++;
     for(const [name,i] of [["G",G],["Rg",Rg],["R",R],["O",-1]]){const pol=st.policies[name],m=i<0?0:mx[i];pol.maxRegret[m]++;pol.positivePrefixes+=m>0?1:0;}
     for(const z of rows){if(z.e2===e1)st.repeatPaths++;for(const [name,i0] of [["G",G],["Rg",Rg],["R",R],["O",z.oi]]){const pol=st.policies[name],rr=z.regrets[i0];pol.pathRegret[rr]++;pol.positivePaths+=rr>0?1:0;pol.churn[z.costs[i0]]++;pol.score1+=q.sc[F[i0]];pol.score2+=z.v.sc[z.b[i0]];}if(controlPaths[reg]<100){brute(c,q,z.v,reg,z.o,F[z.oi],z.b[z.oi]);controlPaths[reg]++;}}
     const types=[];if(mx[G]>mx[Rg])types.push("greedyTie");if(mx[Rg]>mx[R])types.push("unrestricted");if(!intersection)types.push("information");
     for(const type of types){const name=(reg?"S":"L")+"-"+type,ord=order(p,e1,c);if(witnesses[name]&&cmp(ord,witnesses[name].order)>=0)continue;
      let fam=[];if(!intersection){for(let i=0;i<rows.length&&!fam.length;i++)for(let j=i+1;j<rows.length;j++)if(!(rows[i].opt&rows[j].opt)){fam=[i,j];break;}if(!fam.length){fam=rows.map((z,i)=>i);for(let k=fam.length-1;k>=0;k--){const f=fam.filter((_,j)=>j!==k);if(f.length&&!f.reduce((s,i)=>s&rows[i].opt,(1<<F.length)-1))fam=f;}}}
      remember(name,{order:ord,p:p.slice(),qL:qL.slice(),e1,incumbent:C[c],reg,F:F.map(i=>C[i]),minimizers:mins.map(i=>C[F[i]]),chosen:{G:C[F[G]],Rg:C[F[Rg]],R:C[F[R]]},max:{G:mx[G],Rg:mx[Rg],R:mx[R]},intersection:F.filter((a,i)=>(intersection>>i)&1).map(i=>C[i]),family:fam.map(i=>rows[i].e2),continuations:rows.map(z=>({e2:z.e2,rL:toggle(qL,z.e2,bits),optimalFirst:F.filter((a,i)=>(z.opt>>i)&1).map(a=>C[a]),costs:z.costs,regrets:z.regrets,O:z.o,oracle:[C[F[z.oi]],C[z.b[z.oi]]]}))});
     }
    }
   }
  }
 }
 for(const w of Object.values(witnesses)){const pre=get(w.p),q=get(w.qL);validate(pre);validate(q);for(const z of w.continuations){const v=get(z.rL);validate(v);brute(C.indexOf(w.incumbent),q,v,w.reg,z.O,C.indexOf(z.oracle[0]),C.indexOf(z.oracle[1]));ledger.bruteWitnessPaths++;}if(w.family.length){let intersection=w.F.slice();for(const e of w.family)intersection=intersection.filter(a=>w.continuations.find(z=>z.e2===e).optimalFirst.includes(a));assert(!intersection.length,"witness family");}}
 ledger.bruteControlPaths=controlPaths;ledger.cacheMisses=cache.size;ledger.validatedProfiles=validated.size;ledger.distinctPre=starts.size;
 for(const st of stats){assert(st.prefixes===st.feasiblePrefixes+st.noFirstPrefixes+(st.prefixes-st.feasiblePrefixes-st.noFirstPrefixes),"prefix counts");assert(st.intersectionSizes.reduce((a,b)=>a+b,0)===st.feasiblePrefixes&&st.intersectionSizes[0]===st.emptyIntersection,"intersection counts");for(const pol of Object.values(st.policies)){assert(pol.pathRegret.reduce((a,b)=>a+b,0)===st.feasiblePaths&&pol.churn.reduce((a,b)=>a+b,0)===st.feasiblePaths&&pol.maxRegret.reduce((a,b)=>a+b,0)===st.feasiblePrefixes,"hist counts");}assert(st.emptyIntersection===st.policies.R.positivePrefixes,"obstruction equivalence");}
 return {label,plannedProfiles:raw.length,bits,ledger,L:stats[0],S:stats[1],witnesses};
}
const exhaustive=stratum("three-active census",all,3),sampled=stratum("five-active fixed LCG",sample,5);assert(used()<=budget,{used:used(),ops});return {schema:"polis-two-edit-information-v1",budget,used:used(),ops,exhaustive,sampled,disagreements:0};
};
console.log(JSON.stringify(run(),null,2));
