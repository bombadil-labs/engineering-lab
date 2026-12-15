function compareLint(){
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a},det=(a,b)=>a[0]*b[1]-a[1]*b[0],mod=(a,m)=>(a%m+m)%m;
 const sig=A=>{let h=0,d=0,steps=0;function g(a,b){a=Math.abs(a);b=Math.abs(b);while(b){steps++;[a,b]=[b,a%b]}return a}for(let i=0;i<A.length;i++){for(let v of A[i])h=g(h,v);for(let j=0;j<i;j++)d=g(d,det(A[i],A[j]))}let n=A.length,k=n*(n-1)/2;return {r:d?2:h?1:0,d:d||h||1,c:2*n+4*k+2*steps}};
 function quotient(A){let pair;for(let i=0;i<A.length&&!pair;i++)for(let j=i+1;j<A.length;j++)if(det(A[i],A[j])){pair=[i,j];break}
 if(pair){let [i,j]=pair,u=A[i],v=A[j],m=Math.abs(det(u,v)),key=b=>[mod(det(b,v),m),mod(det(u,b),m)].join();let q=[[0,0]],seen=new Set([key(q[0])]);for(let b of q)for(let a of A){let c=[a[0]+b[0],a[1]+b[1]],k=key(c);if(!seen.has(k)){seen.add(k);q.push(c)}}return b=>seen.has(key(b))}
 let u=A.find(a=>a[0]||a[1]);if(!u)return b=>!b[0]&&!b[1];let p=u.map(x=>x/gcd(...u)),k=p[0]?0:1,ts=A.map(a=>a[k]/p[k]),m=Math.abs(ts.find(x=>x)),q=[0],seen=new Set(q);for(let v of q)for(let t of ts){let c=mod(v+t,m);if(!seen.has(c)){seen.add(c);q.push(c)}}return b=>det(p,b)===0&&b[k]%p[k]===0&&seen.has(mod(b[k]/p[k],m))}
 // Analytical charges by vector length and Euclidean iteration counts, not author instrumentation.
 function bez(vals){let g=0,V=vals.map(()=>0),c=0;for(let i=0;i<vals.length;i++){let a=Math.abs(g),b=Math.abs(vals[i]),s=1,t=0,u=0,v=1,it=0;while(b){let q=Math.floor(a/b);[a,b]=[b,a%b];[s,t]=[t,s-q*t];[u,v]=[v,u-q*v];it++}s*=g<0?-1:1;u*=vals[i]<0?-1:1;V=V.map((x,j)=>x*s+(i===j?u:0));g=a;c+=8*it+2+3*vals.length}return {g,V,c}}
 const image=(A,z)=>[0,1].map(k=>A.reduce((s,a,i)=>s+a[k]*z[i],0));
 function answer(C,b){let c=0,q=0;if(C.g){c++;if(b[1]%C.g)return {ok:false,c};c++;q=b[1]/C.g}else if(b[1])return {ok:false,c};let x=b[0]-q*C.x;c+=2;if(C.h){c++;if(x%C.h)return {ok:false,c};c++;return {ok:true,c,q:[q,x/C.h]}}return {ok:x===0,c,q:[q,0]}}
 function compile(A){let n=A.length,{g,V,c}=bez(A.map(a=>a[1])),x=image(A,V)[0];c+=4*n;let R=A.map((a,i)=>V.map((v,j)=>+(i===j)-(g?a[1]/g*v:0)));if(g)c+=n*(2+3*n);let W=R.map(z=>image(A,z));c+=4*n*n;let B=bez(W.map(a=>a[0]));c+=B.c;let H=V.map((_,j)=>R.reduce((s,r,i)=>s+r[j]*B.V[i],0));c+=3*n*n+4*n;let C={g,x,h:B.g,V,H};if(image(A,V).join()!==[x,g].join()||image(A,H).join()!==[B.g,0].join())throw Error("basis");for(let a of A){let q=answer(C,a);if(!q.ok||image(A,V.map((v,i)=>v*q.q[0]+H[i]*q.q[1])).join()!==a.join())throw Error("reverse inclusion");c+=q.c+7*n}return {C,c}}
 const bases=[];for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)bases.push([[x,y],[u,v]]);const triples=bases.flatMap(a=>[[0,0],[1,0],[0,1],[1,1],[2,-1]].map(w=>[...a,w]));
 const targets=[];for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)targets.push([x,y]);
 function run(width,As,limit,cap){let n=width,subset=new Set(Array.from({length:25},(_,i)=>Math.floor(i*(As.length-1)/24))),out={matrices:0,queries:0,pos:0,ratFalse:0,ranks:[0,0,0],boxMatrices:0,boxAssignments:0,boxHits:0,boxMiss:0,Bsetup:0,Csetup:0,prefix:[1,7,49].map(k=>({k,B:0,C:0,W:0,winners:0})),total:0,firstBoxMiss:null};let next;
 function one(A,index,control=false){let S=sig(A),Q=quotient(A),{C,c}=compile(A);out.Bsetup+=S.c;out.Csetup+=c;out.total+=S.c+c;let B=S.c,cc=c;
 if(!control){out.matrices++;out.ranks[S.r]++}
 let box;if(!control&&subset.has(index)){box=new Set();out.boxMatrices++;function rec(z){if(z.length===n){box.add(image(A,z).join());out.boxAssignments++;out.total+=1+4*n;return}for(let i=-3;i<=3;i++)rec([...z,i])}rec([])}
 for(const [i,b] of (control?[[1,0],[5,0]]:targets).entries()){let aug=sig([...A,b]),a=answer(C,b),expected=Q(b),rat=S.r===aug.r,w=a.ok?7*n:0;if(expected!==a.ok||expected!==(rat&&S.d===aug.d))throw Error("membership");if(a.ok){let z=C.V.map((v,i)=>v*a.q[0]+C.H[i]*a.q[1]);if(!z.every(Number.isInteger)||image(A,z).join()!==b.join())throw Error("witness")}
 out.total+=aug.c+a.c+w;B+=aug.c;cc+=a.c+w;if(control)continue;out.queries++;out.pos+=+expected;out.ratFalse+=+(rat&&!expected);if(box){let hit=box.has(b.join());out.boxHits+=+hit;out.boxMiss+=+(expected&&!hit);if(expected&&!hit)out.firstBoxMiss??={A,b};if(hit&&!expected)throw Error("box")}
 for(let p of out.prefix)if(i<p.k){p.B+=aug.c;p.C+=a.c;p.W+=w;if(i===p.k-1)p.winners+=+(cc<B)}
 }}
 for(let i=0;i<limit;i++){if(out.total+20000>cap){next=i;break}one(As[i],i)}if(width===2){one([[5,0],[0,0]],-1,true);one([[3,0],[4,0]],-1,true)}else{next??=out.matrices;out.next={index:next,matrix:As[next],preflight:out.total+20000>cap}}
 return out}
 return {width2:run(2,bases,625,5000000),width3:run(3,triples,3125,3392412)}
}
console.log(JSON.stringify(compareLint(),null,2));
