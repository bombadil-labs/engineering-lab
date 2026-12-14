function experiment(){
 const N=8, Ws=[1,2,3,4,8], Ks=[1,2,4]; let checks=0, independent=0, bitmapChecks=0;
 const has=(s,i)=>!!(s&(1<<(i-1))), h=s=>{let j=0;while(j<N&&has(s,j+1))j++;return j};
 const raw=(s,i,W)=>has(s,i)?["DUPLICATE",s]:i>h(s)+W?["DEFER",s]:["NEW",s|(1<<(i-1))];
 const oracle=(s,i,W)=>{const a=new Set(Array.from({length:N},(_,j)=>j+1).filter(j=>has(s,j)));let j=1;while(a.has(j))j++;let out=a.has(i)?"DUPLICATE":i>=j+W?"DEFER":"NEW";if(out==="NEW")a.add(i);return [out,[...a].reduce((m,v)=>m+2**(v-1),0)]};
 const bitmap=(s,W)=>{let p=h(s),b=0;for(let j=2;j<=W&&p+j<=N;j++)if(has(s,p+j))b|=1<<(j-2);return [p,b]};
 const direct=(q,i,W)=>{let [p,b]=q; if(i<=p)return ["DUPLICATE",q];if(i>p+W)return ["DEFER",q];let offset=i-p-1, slots=b<<1;if(slots&(1<<offset))return ["DUPLICATE",q];slots|=1<<offset;while(p<N&&(slots&1)){p++;slots>>=1}return ["NEW",[p,slots>>1]]};
 const key=JSON.stringify, same=(x,y)=>key(x)===key(y);
 const pop=s=>{let n=0;while(s){s&=s-1;n++}return n};
 const max=s=>s?32-Math.clz32(s):0;
 const maskBFS=W=>{let a=[{s:0,path:[]}],seen=new Set([0]);for(let j=0;j<a.length;j++){let {s,path}=a[j];for(let i=1;i<=N;i++){let [out,t]=raw(s,i,W);checks++;if(!same([out,t],oracle(s,i,W)))throw Error("oracle");independent++;if(!same(direct(bitmap(s,W),i,W),[out,bitmap(t,W)]))throw Error("bitmap");bitmapChecks++;if(!seen.has(t)){seen.add(t);a.push({s:t,path:[...path,i]})}}}return a};
 const cacheBFS=(W,K)=>{let a=[{s:0,c:[],path:[]}],seen=new Set(["0:"]);for(let j=0;j<a.length;j++){let {s,c,path}=a[j];for(let i=1;i<=N;i++){let [out,t]=raw(s,i,W);checks++;let d=out==="NEW"?[...c,i].slice(-K):c,k=t+":"+d.join(",");if(!seen.has(k)){seen.add(k);a.push({s:t,c:d,path:[...path,i]})}}}return a};
 function audit(states,W,name,summary,K=0){const groups=new Map();let outputWitness=null,successorWitness=null,outputConflicts=0,successorConflicts=0;
 for(let a of states){let {s,c=[]}=a,q=summary(s,c),k=key(q),v=[];for(let i=1;i<=N;i++){let [o,t]=raw(s,i,W);checks++;let d=K&&o==="NEW"?[...c,i].slice(-K):c;v.push([o,summary(t,d)])}let prev=groups.get(k);if(!prev)groups.set(k,{a,v});else{let oc=false,sc=false;for(let j=0;j<N;j++){let p=prev.v[j],r=v[j];if(p[0]!==r[0]){oc=true;if(!outputWitness)outputWitness={summary:q,left:prev.a,right:a,next:j+1,leftTransition:p,rightTransition:r}}else if(!same(p[1],r[1])){sc=true;if(!successorWitness)successorWitness={summary:q,left:prev.a,right:a,next:j+1,leftTransition:p,rightTransition:r}}}outputConflicts+=+oc;successorConflicts+=+sc}}
 return {name,states:states.length,distinctSummaries:groups.size,idealBits:Math.ceil(Math.log2(groups.size)),adequate:!outputWitness&&!successorWitness,outputConflicts,successorConflicts,outputWitness,successorWitness};}
 let rows=[];for(let W of Ws){let a=maskBFS(W),vecs=new Set(a.map(({s})=>key(Array.from({length:N},(_,j)=>raw(s,j+1,W)[0]))));let formula=(N-W+2)*2**(W-1);if(formula!==a.length||vecs.size!==a.length)throw Error("count");let results=[audit(a,W,"raw",s=>s),audit(a,W,"count",pop),audit(a,W,"maximum",max),audit(a,W,"watermark",h),audit(a,W,"watermark+bitmap",s=>bitmap(s,W))];for(let K of Ks){let b=cacheBFS(W,K);results.push(audit(b,W,`watermark+cache${K}`,(s,c)=>[h(s),c],K))}rows.push({W,reachableMasks:a.length,formula,distinctNextOutputVectors:vecs.size,lowerBoundBits:Math.ceil(Math.log2(vecs.size)),fixedBitmapBits:4+W-1,results})}
 if(checks>2000000)throw Error("budget");
 return {N,checks,independent,bitmapChecks,rows,crash:{effectFirst:{marker:0,possibleEffects:[0,1],retryDecisions:["apply","skip"]},markerFirst:{marker:1,possibleEffects:[0,1],retryDecisions:["apply","skip"]},atomic:{durablePairs:[[0,0],[1,1]]},effectSideKey:"atomic effect plus effect-side durable key; retries may ask effect side to deduplicate"}};
}
console.log(JSON.stringify(experiment(),null,2));
