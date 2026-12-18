console.log(JSON.stringify((function run(){
 const cap=10000000, costs={},rows=[],rejects=[];let spent=0,phase="setup",limit=0;
 function tick(k,n=1){spent+=n;costs[phase+"/"+k]=(costs[phase+"/"+k]||0)+n;if(spent>cap||spent>limit)throw Error("meter exceeded "+phase)}
 function begin(p,b){phase=p;limit=cap;tick("guard");if(spent+b>cap)throw Error("preflight "+p);limit=spent+b}
 const bit=(n,i)=>2**(n-1-i);
 const spin=(n,t,i)=>t&bit(n,i)?-1:1;
 function topology(n,E){let adj=Array.from({length:n},()=>[]);let seen=new Set;for(let [u,v,w] of E){tick("topology edge");let k=u+","+v;if(u>=v||u<0||v>=n||seen.has(k)||!Number.isSafeInteger(w)||!w)throw Error("unsupported topology");seen.add(k);adj[u].push(v);adj[v].push(u)}for(let a of adj){tick("degree check");if(a.length>2)throw Error("unsupported topology")}return adj}
 function full(n,E,a,b){let s=0;for(let [u,v,w] of E){tick("full pair energy term");s+=w*(spin(n,a,u)*spin(n,a,v)+spin(n,b,u)*spin(n,b,v))}return s}
 function setup(n,E,x,y){topology(n,E);let D=x^y,sites=[];for(let i=0;i<n;i++){tick("D site");if(D&bit(n,i))sites.push(i)}
 let active=[],K=0,adj=Array.from({length:n},()=>[]);for(let [u,v,w] of E){tick("edge acquisition");if((D&bit(n,u))&&(D&bit(n,v))){let j=active.length;active.push([u,v,w]);adj[u].push([v,j]);adj[v].push([u,j]);K+=w*spin(n,x,u)*spin(n,x,v);tick("target term")}}
 let seen=new Set,roots=[],walk=[],cycle=0;for(let s of sites){tick("component root scan");if(seen.has(s))continue;roots.push(s);seen.add(s);let q=[s],deg=0;for(let u of q){for(let [v,j] of adj[u]){tick("component arc");deg++;if(!seen.has(v)){seen.add(v);q.push(v);walk.push([u,v,j])}}}if(deg===2*q.length)cycle++}
 if(cycle&&(cycle!==1||roots.length!==1||active.length!==n||sites.length!==n))throw Error("unsupported cycle");
 return {n,E,x,y,D,sites,active,K,roots,walk,cycle:!!cycle}}
 const key=(e,p)=>e+","+p;
 function dp(s){let m=s.active.length,T=Array.from({length:m+1},()=>new Map);T[m].set(key(0,1),1);tick("DP terminal write");for(let i=m-1;i>=0;i--){for(let [k,c] of T[i+1]){tick("DP key visit");let [e,p]=k.split(",").map(Number);for(let z of [1,-1]){let l=key(e+s.active[i][2]*z,s.cycle?p*z:1);tick("DP key lookup");let v=T[i].get(l)||0;tick("DP count add");T[i].set(l,v+c);tick("DP write")}}}return {count:(i,e,p)=>{tick("DP rank lookup");return T[i].get(key(e,p))||0},table:T.map(a=>[...a])}}
 function closed(s){let m=s.active.length,B=[[1]],suffix=Array(m+1).fill(1);tick("binomial terminal");for(let i=1;i<=m;i++){let row=[];for(let j=0;j<=i;j++){tick("binomial add");row.push((B[i-1][j-1]||0)+(B[i-1][j]||0))}B.push(row)}for(let i=m-1;i>=0;i--){tick("suffix sign");suffix[i]=suffix[i+1]*Math.sign(s.active[i][2])}
 return {count:(i,e,p)=>{tick("binomial rank lookup");let l=m-i,k=(l-e)/2;if(!Number.isInteger(k)||k<0||k>l||s.cycle&&((k%2?-1:1)*suffix[i]!==p))return 0;return B[l][k]},table:{B,suffix}}}
 function lift(s,z,r){let a=s.x&~s.D;let t=Array(s.n);for(let i=0;i<s.roots.length;i++){tick("root lift");t[s.roots[i]]=r&2**i?-1:1}
 for(let [u,v,j] of s.walk){tick("edge lift");t[v]=t[u]*z[j]}
 for(let i of s.sites){tick("spin assembly");if(t[i]===-1)a|=bit(s.n,i)}
 return a}
 function unrank(s,c,r){let rootN=2**s.roots.length,q=Math.floor(r/rootN),root=r%rootN,e=s.K,p=1,z=[];tick("rank split");for(let i=0;i<s.active.length;i++){let w=s.active[i][2];let k=c(i+1,e-w,p);tick("branch selection");if(q<k){z.push(1);e-=w}else{q-=k;z.push(-1);e+=w;if(s.cycle)p=-p}}if(q!==0||e!==0||p!==1)throw Error("unrank residual");return lift(s,z,root)}
 function rank(s,c,a){let q=0,e=s.K,p=1,r=0;for(let i=0;i<s.active.length;i++){let [u,v,w]=s.active[i],z=spin(s.n,a,u)*spin(s.n,a,v);tick("rank edge product");if(z===-1){q+=c(i+1,e-w,p);e+=w;if(s.cycle)p=-p}else e-=w}for(let i=0;i<s.roots.length;i++){tick("root rank");if(spin(s.n,a,s.roots[i])===-1)r+=2**i}if(e!==0||p!==1)throw Error("rank residual");return q*2**s.roots.length+r}
 function delta(before){return spent-before}
 function entropy(Z){let b=Math.ceil(Math.log2(Z));return {bitsNumerator:b*2**b,bitsDenominator:Z,attemptsNumerator:2**b,attemptsDenominator:Z}}
 function one(label,n,E,x,y){let before=spent;begin(label+"/shared",10000);let s=setup(n,E,x,y);let shared=delta(before),N=2**s.sites.length;
 before=spent;begin(label+"/A_build",10000+N*100);let base=full(n,E,x,y),A=[],geom=[];for(let a=0;a<2**n;a++){tick("absolute candidate filter");if((a&~s.D)!==(x&~s.D))continue;let b=a^s.D;if(full(n,E,a,b)!==base)continue;A.push(a);tick("shell list write");let mask=x^a,good=true;for(let [u,v] of s.active){tick("geometry edge");if(!!(mask&bit(n,u))!==!!(mask&bit(n,v)))good=false}if(good)geom.push(mask)}
 let buildA=delta(before),Z=A.length;if(!Z)throw Error("empty shell");let arms={A:{build:buildA,tableEntries:A.length,payload:JSON.stringify(A).length,drawDeterministic:{sum:Z,denominator:Z},rng:entropy(Z)}};let allMasks=A.map(a=>x^a).sort((a,b)=>a-b);
 for(let name of ["B","C"]){before=spent;begin(label+"/"+name+"_build",10000+N*100);let rep=name==="B"?dp(s):closed(s),c=rep.count;let count=c(0,s.K,1)*2**s.roots.length;tick("root count multiplication");let build=delta(before);if(count!==Z)throw Error("count mismatch");
 before=spent;begin(label+"/"+name+"_unrank",10000+N*100);let arr=[];for(let r=0;r<Z;r++){arr.push(unrank(s,c,r));tick("draw output")}let draw=delta(before);
 before=spent;begin(label+"/"+name+"_verify",10000+N*500);let seen=new Set;for(let r=0;r<Z;r++){let a=arr[r],b=a^s.D,mask=x^a;tick("support check");if(seen.has(a)||!A.includes(a)||(a&~s.D)!==(x&~s.D)||(y^mask)!==b||full(n,E,a,b)!==base||rank(s,c,a)!==r)throw Error("bijection/energy");seen.add(a);let rev=setup(n,E,a,b);tick("reverse shell check");if(rev.D!==s.D||rev.K!==s.K||c(0,rev.K,1)*2**rev.roots.length!==Z||unrank(s,c,rank(s,c,x))!==x)throw Error("reverse mismatch");tick("support membership comparisons",A.length)}
 let verify=delta(before);let entries=name==="B"?rep.table.reduce((a,b)=>a+b.length,0):rep.table.B.reduce((a,b)=>a+b.length,0)+rep.table.suffix.length;let payload=JSON.stringify(rep.table).length;
 arms[name]={build,tableEntries:entries,payload,drawDeterministic:{sum:draw,denominator:Z},verification:verify,rng:entropy(Z)}
 }
 begin(label+"/D_rejection",10000+N*100);before=spent;let sum=0;for(let a=0;a<2**n;a++){if((a&~s.D)!==(x&~s.D))continue;let b=spent;for(let i of s.sites)tick("candidate bit assembly");for(let [u,v,w] of s.active)tick("candidate energy term");tick("energy comparison");tick("self or candidate output");sum+=spent-b}arms.D={build:0,attemptDeterministic:{sum,denominator:N},attemptBits:s.sites.length,success:{numerator:Z,denominator:N},resampleExpectedAttempts:{numerator:N,denominator:Z},selfLoop:{numerator:N-Z+1,denominator:N}};
 begin(label+"/metrics",10000);let proper=0,targetProtected=0;for(let mask of allMasks){tick("support metric");if(mask&&mask!==s.D)proper++;if(s.sites.length>1&&(mask&bit(n,0))&&!(mask&bit(n,s.sites[s.sites.length-1])))targetProtected++}
 let horizon={};for(let h of [1,8,64]){horizon[h]={};for(let name of ["A","B","C"]){let a=arms[name];horizon[h][name]=shared+a.build+h*(a.drawDeterministic.sum/a.drawDeterministic.denominator+a.rng.bitsNumerator/a.rng.bitsDenominator)}horizon[h].D_resample=shared+h*(sum/N+s.sites.length)*N/Z;horizon[h].D_fixed=shared+h*(sum/N+s.sites.length)}
 rows.push({label,n,E,x,y,D:s.D,K:s.K,active:s.active,roots:s.roots,Z,N,allMasks,geometryMasks:geom.sort((a,b)=>a-b),proper,unordered:s.D?Z/2:1,targetProtected,shared,arms,horizon,keyBits:Math.max(1,Math.ceil(Math.log2(1+s.active.reduce((a,e)=>a+Math.abs(e[2]),0)))),countBits:Math.floor(Math.log2(Z))+1});
 }
 for(let [label,E] of [["star",[[0,1,1],[0,2,1],[0,3,1]]],["triangle-tail",[[0,1,1],[0,2,1],[1,2,1],[2,3,1]]]]){begin("unsupported/"+label,1000);try{topology(4,E);throw Error("missing rejection")}catch(e){if(e.message!=="unsupported topology")throw e;rejects.push(label)}}
 one("n6-parent-witness",6,Array.from({length:5},(_,i)=>[i,i+1,i%2?-1:1]),0,7);
 for(let [label,y] of [["empty",0],["singleton",8],["full",15]])one("n4-single-pair-"+label,4,[[0,1,1]],0,y);
 begin("cycle-sign-control",1000);let cycle=setup(4,[[0,1,1],[0,3,-1],[1,2,1],[2,3,-1]],0,15),b=dp(cycle),c=closed(cycle),cycleControls=[];for(let e=-4;e<=4;e++){let bc=b.count(0,e,1),cc=c.count(0,e,1);if(bc!==cc)throw Error("cycle parity");cycleControls.push([e,bc,cc])}
 return {meter:"Named loop/body operations as explicit tick sites; guard one unit each phase; preflight bounds per phase checked against cap and actual spend; arithmetic/control/serialization and sorting unpriced unless explicitly ticked; deterministic unrank guard counted in draw sum, conservative. Counts safe exact integers <=2^16 within frozen domain. Expected cost horizons are rational quantities displayed as Number estimates.",spent,costs,rows,rejects,cycleControls};
})(),null,2));
