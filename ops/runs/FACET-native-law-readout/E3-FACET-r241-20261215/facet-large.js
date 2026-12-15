function facetLarge(){
 const cap=10000000,prior=308602,counts={product:0,candidate:0,partition:0,search:0,replay:0};let charged=prior;
 const tick=(k,n=1)=>{if(charged+n>cap)throw Error("cap");charged+=n;counts[k]+=n};
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const mod=(x,n)=>((x%n)+n)%n;
 const prod=(a,b,n)=>{tick("product");return [(a[0]+a[1]*b[0])%n,a[1]*b[1]%n]};
 const key=x=>x.join(",");
 function powers(g,n,len){let arr=[],p=[0,1];for(let j=0;j<len;j++){arr.push(p);p=prod(p,g,n)}return arr}
 function vector(pairs,n){let L=Array(n).fill(null);for(const [a,u] of pairs){tick("candidate");if(L[a]!==null)return null;L[a]=u}tick("candidate",n);return L.every(x=>x!==null)?L:null}
 function closure(gs,n){let q=[[0,1]],seen=new Set(["0,1"]);for(let i=0;i<q.length;i++)for(const g of gs){let p=prod(q[i],g,n),k=key(p);tick("candidate");if(!seen.has(k)){q.push(p);seen.add(k);if(q.length>n)return null}}return q.length===n?vector(q,n):null}
 function observe(L,n,z,m){for(let a=0;a<n;a++){tick("candidate");if(mod((L[a]-1)*z-(m-1)*a,n)!==0)return false}return true}
 function verify(L,n){let comm=true;for(let a=0;a<n;a++)for(let b=0;b<n;b++){let [x,u]=prod([a,L[a]],[b,L[b]],n);tick("candidate",2);assert(L[x]===u,"cocycle");tick("product");if(x!==(b+L[b]*a)%n)comm=false}return comm}
 function enumerate(n,s,m){const z=2**s,r=n/z,c=(m-1)/z,cyc=c%4===0;let F=[],G=[],tried=0;
 for(let u=1;u<n;u+=2){tick("candidate");if(mod(u-1-c,r)!==0)continue;
 if(cyc){tried++;let a=vector(powers([1,u],n,n),n),g=closure([[1,u]],n);if(a)F.push(a);if(g)G.push(g);continue}
 for(let v=1;v<n;v+=4){tick("candidate");if(mod(v-1-2*c,r)!==0)continue;tried++;let w=(v-1)/2,d=u-1-w;tick("candidate",2);
 if(mod(2*w*d,n)===0&&mod((1+u)*d,n)===0){let ev=powers([2,v],n,n/2);let a=vector(ev.concat(ev.map(b=>prod([1,u],b,n))),n);assert(a,"formula projection");F.push(a)}
 let g=closure([[1,u],[2,v]],n);if(g)G.push(g);
 }}
 let fk=F.map(key).sort(),gk=G.map(key).sort();tick("candidate",(fk.length+gk.length)*n);assert(fk.join(";")===gk.join(";"),"closure set differs");assert(new Set(fk).size===fk.length,"duplicate laws");
 let comm=F.map(L=>{assert(observe(L,n,z,m),"observer");tick("product",2);return cyc||(1+2*L[1])%n===(2+L[2])%n});
 let fullChecks=0;let reps=[...new Set([0,F.length-1,comm.indexOf(true),comm.indexOf(false)])].filter(i=>i>=0);
 for(let i of reps){assert(verify(F[i],n)===comm[i],"comm generator discrepancy");fullChecks++}
 return {F,comm,tried,fullChecks,cyc};
 }
 function diagnostic(F,n,comm,bs,target){
 const before={...counts}, labels=target==="law"?F.map((_,i)=>i):comm.map(Number),I=F.map((_,i)=>i),raw=[],Q=[],seen=new Map();
 for(let a=0;a<n;a++)for(const b of bs){
 let out=F.map(L=>{tick("product");return (a+L[a]*b)%n});let dict=new Map(),canon=out.map(v=>{tick("partition");if(!dict.has(v))dict.set(v,dict.size);return dict.get(v)});let k=key(canon),q={a,b,out,canon,alphabet:dict.size};raw.push(q);
 if(seen.has(k)){let prev=seen.get(k);tick("candidate",canon.length);assert(canon.every((v,i)=>v===prev.canon[i]),"partition collision");}
 else{seen.set(k,q);Q.push(q)}
 }
 const pure=S=>{tick("search",S.length);return S.every(i=>labels[i]===labels[S[0]])};
 const groups=(S,q)=>{let map=new Map();for(let i of S){tick("partition");let v=q.out[i];if(!map.has(v))map.set(v,[]);map.get(v).push(i)}return [...map.entries()]};
 const works=(S,q)=>groups(S,q).every(([_,g])=>pure(g));
 const leaf=S=>({label:labels[S[0]]});
 const node=(q,branches)=>({probe:[q.a,q.b],branches:Object.fromEntries(branches)});
 const one=(S,q)=>node(q,groups(S,q).map(([v,g])=>[v,leaf(g)]));
 const findOne=S=>{for(let q of Q){tick("search");if(works(S,q))return q}return null};
 const fixed=(q,p)=>{let g=groups(I,q);return g.every(([_,S])=>works(S,p))?node(q,g.map(([v,S])=>[v,one(S,p)])):null};
 const zero=pure(I);let single=findOne(I),bestPair=null,adaptive=null;
 outer:for(let q of Q)for(let p of Q){tick("search");let x=fixed(q,p);if(x){bestPair=x;break outer}}
 for(let q of Q){tick("search");let b=[],ok=true;for(let [v,S] of groups(I,q)){if(pure(S))b.push([v,leaf(S)]);else{let p=findOne(S);if(!p){ok=false;break}b.push([v,one(S,p)])}}if(ok){adaptive=node(q,b);break}}
 const generators=bs.map(b=>({b,tree:fixed(raw.find(q=>q.a===1&&q.b===b),raw.find(q=>q.a===2&&q.b===b))}));
 let witness=null;const signatures=F.map((_,i)=>raw.map(q=>{tick("partition");return q.out[i]}));let sigs=new Map();
 for(let i=0;i<F.length;i++){let k=key(signatures[i]);tick("candidate",raw.length);if(sigs.has(k)){let j=sigs.get(k);tick("candidate",raw.length);assert(signatures[i].every((v,h)=>v===signatures[j][h]),"signature collision");if(labels[i]!==labels[j]&&!witness)witness={i,j,labels:[labels[i],labels[j]],signature:signatures[i]}}else sigs.set(k,i)}
 const replay=(tree)=>{if(!tree)return null;let worst=0,visits=0;for(let i=0;i<F.length;i++){let t=tree,d=0;while(t.probe){let [a,b]=t.probe;tick("product");tick("replay");visits++;t=t.branches[(a+F[i][a]*b)%n];assert(t,"missing branch");d++}tick("replay");assert(t.label===labels[i],"wrong replay");worst=Math.max(worst,d)}return {worst,visits}};
 let trees={zero:zero?leaf(I):null,single:single?one(I,single):null,pair:bestPair,adaptive,generators};
 let costs={zero:replay(trees.zero),single:replay(trees.single),pair:replay(bestPair),adaptive:replay(adaptive),generators:generators.map(x=>({b:x.b,cost:replay(x.tree)}))};
 let alphabetHistogram={};for(let q of raw){tick("candidate");alphabetHistogram[q.alphabet]=(alphabetHistogram[q.alphabet]||0)+1}
 return {target,bs,rawQueries:raw.length,distinctPartitions:Q.length,rawResponseCells:raw.length*F.length,compiledPartitionCells:Q.length*F.length,rawResponseBits:Math.log2(n),idealAlphabetBits:raw.reduce((a,q)=>a+Math.ceil(Math.log2(q.alphabet)),0),alphabetHistogram,costs,minimum:zero?0:single?1:adaptive?2:null,fullIdentifiable:!witness,witness,trees,ledger:Object.fromEntries(Object.keys(counts).map(k=>[k,counts[k]-before[k]]))};
 }
 const rows=[],excluded={empty:0,trivial:0},stats={candidates:0,laws:0,fixtures:0,fullChecks:0};let next=null,stop=null;
 outer:for(let k=5;k<=6;k++){let n=2**k;for(let s=1;s<k;s++)for(let m=3;m<n;m+=2){
 next={k,s,m};try{tick("candidate");if((m-1)%2**(s+1)!==0){excluded.empty++;continue}let {F,comm,tried,fullChecks,cyc}=enumerate(n,s,m);assert(F.length>0,"empty nonempty fiber");if(F.length===1){excluded.trivial++;continue}
 let diagnostics=[[1,2,4],[2,4]].flatMap(bs=>["comm","law"].map(target=>diagnostic(F,n,comm,bs,target)));
 stats.candidates+=tried;stats.fullChecks+=fullChecks;stats.laws+=F.length;stats.fixtures++;rows.push({k,n,s,m,cyc,lawCount:F.length,commCount:comm.filter(Boolean).length,F,comm,diagnostics});
 }catch(e){stop=String(e);break outer}
 }}
 const unit=[];if(!stop){next={control:"unit observer"};try{for(let k=3;k<=6;k++){let n=2**k;for(let m=3;m<n;m+=2){let L=Array.from({length:n},(_,a)=>{tick("candidate");return (1+(m-1)*a)%n});assert(observe(L,n,1,m),"unit readout");assert(verify(L,n),"unit commutativity");unit.push({n,m,lawCount:1,minimum:0})}}next=null}catch(e){stop=String(e)}}
 const summary={};for(let row of rows)for(let d of row.diagnostics){let k=d.bs.join(",")+":"+d.target;let a=summary[k]??={depth0:0,depth1:0,depth2:0,impossible:0,beyond2:0};if(d.minimum===null)a[d.fullIdentifiable?"beyond2":"impossible"]++;else a["depth"+d.minimum]++}
 return {stats,excluded,counts,charged,summary,rows,unit,next,stop};
}
console.log(JSON.stringify(facetLarge(),null,2));
