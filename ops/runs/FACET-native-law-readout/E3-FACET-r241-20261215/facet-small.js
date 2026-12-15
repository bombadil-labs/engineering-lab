function facetSmall() {
 const cap=10000000, counts={product:0,candidate:0,partition:0,search:0,replay:0};let charged=0;
 const tick=(k,n=1)=>{if(charged+n>cap)throw Error("cap");charged+=n;counts[k]+=n};
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const mod=(x,n)=>((x%n)+n)%n;
 const prod=(a,b,n)=>{tick("product");return [(a[0]+a[1]*b[0])%n,a[1]*b[1]%n]};
 const key=x=>x.join(",");
 function powers(g,n,len){let arr=[],p=[0,1];for(let j=0;j<len;j++){arr.push(p);p=prod(p,g,n)}return arr}
 function vector(pairs,n){let L=Array(n).fill(null);for(const [a,u] of pairs){tick("candidate");if(L[a]!==null)return null;L[a]=u}return L.every(x=>x!==null)?L:null}
 function genericClosure(gens,n){let q=[[0,1]],seen=new Set(["0,1"]);for(let i=0;i<q.length;i++)for(const g of gens){let p=prod(q[i],g,n),k=key(p);tick("candidate");if(!seen.has(k)){q.push(p);seen.add(k);if(q.length>n)return null}}return q.length===n?vector(q,n):null}
 function observe(L,n,z,m){for(let a=0;a<n;a++){tick("candidate");if(mod((L[a]-1)*z-(m-1)*a,n)!==0)return false}return true}
 function verify(L,n){for(let a=0;a<n;a++)for(let b=0;b<n;b++){let [x,u]=prod([a,L[a]],[b,L[b]],n);tick("candidate");assert(L[x]===u,"cocycle")}return true}
 function isComm(L,n){let yes=true;for(let a=0;a<n;a++)for(let b=0;b<n;b++){tick("product",2);tick("candidate");if((a+L[a]*b)%n!==(b+L[b]*a)%n)yes=false}return yes}
 function enumerate(n,s,m){const z=2**s,r=n/z,c=(m-1)/z,cyc=c%4===0;let F=[],G=[],tried=0;
 for(let u=1;u<n;u+=2){tick("candidate");if(mod(u-1-c,r)!==0)continue;
 if(cyc){tried++;let a=vector(powers([1,u],n,n),n),g=genericClosure([[1,u]],n);if(a)F.push(a);if(g)G.push(g);continue}
 for(let v=1;v<n;v+=4){tick("candidate");if(mod(v-1-2*c,r)!==0)continue;tried++;let w=(v-1)/2,d=u-1-w;tick("candidate",2);
 if(mod(2*w*d,n)===0&&mod((1+u)*d,n)===0){let ev=powers([2,v],n,n/2);let a=vector(ev.concat(ev.map(b=>prod([1,u],b,n))),n);assert(a,"formula projection");F.push(a)}
 let g=genericClosure([[1,u],[2,v]],n);if(g)G.push(g);
 }}
 let fk=F.map(key).sort(),gk=G.map(key).sort();tick("candidate",fk.length+gk.length);assert(fk.join(";")===gk.join(";"),"closure set differs");assert(new Set(fk).size===fk.length,"duplicate laws");
 for(const L of F){assert(observe(L,n,z,m),"observer");verify(L,n)}return {F,tried};
 }
 function diagnostic(F,n,comm,bs,target){const labels=target==="law"?F.map((_,i)=>i):comm.map(Number),I=F.map((_,i)=>i),Q=[];for(let a=0;a<n;a++)for(const b of bs){let out=F.map(L=>{tick("product");return (a+L[a]*b)%n});Q.push({a,b,out})}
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
 const fixedGenerators=bs.map(b=>({b,tree:fixed(Q.find(q=>q.a===1&&q.b===b),Q.find(q=>q.a===2&&q.b===b))}));
 let witness=null;const signatures=F.map((_,i)=>Q.map(q=>{tick("partition");return q.out[i]}).join(","));
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){tick("candidate",Q.length+1);if(labels[i]!==labels[j]&&signatures[i]===signatures[j]&&!witness)witness={i,j,label:[labels[i],labels[j]],laws:[F[i],F[j]],signature:signatures[i]}}
 const replay=(tree)=>{if(!tree)return null;let worst=0;for(let i=0;i<F.length;i++){let t=tree,d=0;while(t.probe){let [a,b]=t.probe;tick("product");tick("replay");t=t.branches[(a+F[i][a]*b)%n];assert(t,"missing branch");d++}tick("replay");assert(t.label===labels[i],"wrong replay");worst=Math.max(worst,d)}return worst};
 const singleTree=single?one(I,single):null;let trees={zero:zero?leaf(I):null,single:singleTree,pair:bestPair,adaptive, generators:fixedGenerators};let costs={zero:replay(trees.zero),single:replay(singleTree),pair:replay(bestPair),adaptive:replay(adaptive),generators:fixedGenerators.map(x=>({b:x.b,cost:replay(x.tree)}))};
 return {target,bs,queryCount:Q.length,responseAlphabets:Q.map(q=>({a:q.a,b:q.b,size:new Set(q.out).size})),costs,minimum:zero?0:single?1:adaptive?2:null,fullIdentifiable:!witness,witness,trees};
 }
 const rows=[],excluded={empty:0,trivial:0},stats={candidates:0,laws:0,fixtures:0};
 for(let k=3;k<=4;k++){let n=2**k;for(let s=1;s<k;s++)for(let m=3;m<n;m+=2){if((m-1)%2**(s+1)!==0){excluded.empty++;continue}let {F,tried}=enumerate(n,s,m);stats.candidates+=tried;assert(F.length>0,"empty nonempty fiber");if(F.length===1){excluded.trivial++;continue}let comm=F.map(L=>isComm(L,n));stats.laws+=F.length;stats.fixtures++;rows.push({k,n,s,m,lawCount:F.length,commCount:comm.filter(Boolean).length,F,comm,diagnostics:[[1,2,4],[2,4]].flatMap(bs=>["comm","law"].map(target=>diagnostic(F,n,comm,bs,target)))});}}
 // Explicit perturbation: observer unchanged, cocycle failure.
 const perturb=Array.from({length:16},(_,a)=>(1+2*a)%16);perturb[4]^=8;assert(observe(perturb,16,2,5),"perturbation observer");let x=prod([1,perturb[1]],[1,perturb[1]],16);tick("candidate");assert(perturb[x[0]]!==x[1],"perturbation not contrary");
 const summary={};for(let row of rows)for(let d of row.diagnostics){let k=d.bs.join(",")+":"+d.target;let a=summary[k]??={depth0:0,depth1:0,depth2:0,impossible:0,beyond2:0};if(d.minimum===null)a[d.fullIdentifiable?"beyond2":"impossible"]++;else a["depth"+d.minimum]++}
 return {stats,excluded,counts,charged,summary,rows,perturbation:{n:16,z:2,m:5,law:perturb,cocyclePair:[1,1],actual:perturb[x[0]],required:x[1]},next:{k:5,s:1,m:3}};
}
console.log(JSON.stringify(facetSmall(),null,2));
