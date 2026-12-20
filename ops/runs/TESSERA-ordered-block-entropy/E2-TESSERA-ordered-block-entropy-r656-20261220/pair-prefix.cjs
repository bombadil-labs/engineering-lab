function run(){
 let ops=0,done=0,checks=0,undefineds=0,refusals=0,maxCase=0,error=null,cursor=[0,0];const tick=(n=1)=>{ops+=n;if(ops>400000)throw Error("reservation exceeded")};
 const words=[];for(let n=0;n<=5;n++)for(let x=0;x<2**n;x++){const w=n?x.toString(2).padStart(n,"0"):"";words.push(w);tick(n+1)}
 function summary(w,k){tick(w.length+3+2*Math.min(k,w.length));const matrices=[];for(let l=1;l<=k;l++){const c=[0,0,0,0];tick(4);for(let i=0;i+l<w.length;i++){tick(3);c[2*Number(w[i])+Number(w[i+l])]++}matrices.push(c)}return {n:w.length,pre:w.slice(0,k),post:w.slice(-k),k,c:matrices}}
 function merge(a,b){const k=a.k;tick(3+2*k);const c=[];for(let l=1;l<=k;l++){const m=a.c[l-1].map((x,i)=>{tick(3);return x+b.c[l-1][i]});for(let d=1;d<=l;d++){tick();const e=l-d;if(d<=a.n&&e<b.n){tick(3);m[2*Number(a.post[a.post.length-d])+Number(b.pre[e])]++}}c.push(m)}return {n:a.n+b.n,pre:(a.pre+b.pre).slice(0,k),post:(a.post+b.post).slice(-k),k,c}}
 function oracle(w,l){const m=[0,0,0,0];tick(4);for(let p=l;p<w.length;p++){tick(3);const i=Number(w[p-l]),j=Number(w[p]);m[2*i+j]++}return m}
 function pow(x){tick(2);return x?BigInt(x)**BigInt(x):1n}
 function ratio(c){tick(7);const n=c.reduce((a,b)=>a+b,0);if(!n)return null;const u=pow(c[0]+c[1])*pow(c[2]+c[3]);let v=1n;for(const x of c){v*=pow(x);tick(2)}tick(3);if(u.toString(2).length>4096||v.toString(2).length>4096)throw Error("width");return [u,v,n]}
 function query(s,l){tick();if(l>s.k)throw Error("unsupported lag");return ratio(s.c[l-1])}
 function verify(s,l,m){tick(5);if(s.c[l-1].some((x,i)=>x!==m[i]))throw Error("count discrepancy");const a=query(s,l),b=ratio(m);tick(4);if(!a||!b){if(a!==b)throw Error("undefined discrepancy");undefineds++}else if(a[2]!==b[2]||a[0]*b[1]!==b[0]*a[1])throw Error("ratio discrepancy");checks++}
 try{for(let i=0;i<15;i++)for(let j=0;j<63;j++){cursor=[i,j];const before=ops,a=words[i],b=words[j],w=a+b;tick(w.length);const one=merge(summary(a,1),summary(b,1)),two=merge(summary(a,2),summary(b,2));const m1=oracle(w,1),m2=oracle(w,2);verify(one,1,m1);verify(two,1,m1);verify(two,2,m2);try{query(one,2);throw Error("refusal missing")}catch(e){if(e.message!=="unsupported lag")throw e;refusals++}tick(2);maxCase=Math.max(maxCase,ops-before);if(ops-before>400)throw Error("case preflight exceeded");done++}cursor=[15,0]}catch(e){error=String(e)}
 return {ops,done,checks,undefineds,refusals,maxCase,error,cursor,wordCount:words.length,reserved:400000}
}
console.log(JSON.stringify(run(),null,2));
