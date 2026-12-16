const fs=require('fs');
function experiment(inputs){
 const cap=10000000,charges={},rows=[],common=[],runtime=[];let total=0,cursor=null,stop="complete";
 function tick(k,n=1){if(total+n>cap)throw Error("logical cap");total+=n;charges[k]=(charges[k]||0)+n}
 function ck(b,s){tick("assert");if(!b)throw Error("discrepancy "+s)}
 const fs=inputs.flatMap(x=>x.rows);if(fs.length!==42||fs.some(f=>f.n>64||f.F.length>40))throw Error("payload guard");
 const prepared=[];
 function ids(v){const m=new Map;return v.map(x=>{tick("signature_cell");if(!m.has(x))m.set(x,m.size);return m.get(x)})}
 function eq(a,b){const x=ids(a),y=ids(b);return x.every((v,i)=>{tick("partition_check");return v===y[i]})}
 function groups(keys){const m=new Map;keys.forEach((x,i)=>{tick("group_cell");if(!m.has(x))m.set(x,[]);m.get(x).push(i)});return [...m.values()]}
 function* sets(n,d){if(!d){tick("candidate");yield []}if(d===1)for(let i=0;i<n;i++){tick("candidate");yield [i]}if(d===2)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){tick("candidate");yield [i,j]}}
 try{
 for(const f of fs){const {n,s,m,F,comm}=f,L=F.length;cursor={stage:"permissions",n,s,m};
 const q=(i,a,b)=>{tick("product");return (a+F[i][a]*b)%n};
 const raw=F.map((_,i)=>Array.from({length:n},(_,a)=>[q(i,a,2),q(i,a,4)]).flat().join(","));
 const mod=F.map(v=>{tick("residue",n);return v.map(x=>x%(n/2)).join(",")});
 ck(eq(raw,mod),"even signature");
 const ev=ids(raw),eg=groups(ev),maxClass=Math.max(...eg.map(g=>g.length));ck(maxClass<=4,"class bound");
 const odd=Array.from({length:n},(_,a)=>F.map((_,i)=>q(i,a,1)));
 for(let a=0;a<n;a++)for(let b=3;b<n;b+=2)ck(eq(odd[a],F.map((_,i)=>q(i,a,b))),"odd partition");
 for(let i=0;i<L;i++){let c=true;for(let a=0;a<n;a++){ck(((F[i][a]-1)*(2**s)-(m-1)*a)%n===0,"observer");for(let b=0;b<n;b++){const x=q(i,a,b);ck(F[i][x]===F[i][a]*F[i][b]%n,"cocycle");if(x!==q(i,b,a))c=false}}ck(c===comm[i],"comm");}
 const genEven=F.map((_,i)=>[q(i,1,2),q(i,2,2)].join(","));ck(eq(raw,genEven),"even generators");
 const rec={n,s,m,L,maxClass,evenClasses:eg.length,targets:{}},prep={f,ev,eg,odd,targets:{}};
 for(const target of ["comm","law"]){const label=F.map((_,i)=>target==="comm"?+comm[i]:i),U=[];for(let i=0;i<L;i++)for(let j=i+1;j<L;j++){tick("pair");if(ev[i]===ev[j]&&label[i]!==label[j])U.push([i,j]);}
 const full=(1n<<BigInt(U.length))-1n;
 const cover=odd.map(v=>U.reduce((z,[i,j],k)=>{tick("cover_cell");return v[i]!==v[j]?z|(1n<<BigInt(k)):z},0n));
 const covered=S=>{tick("cover_test",S.length+1);return S.reduce((z,a)=>z|cover[a],0n)===full};
 const rawOK=S=>{const seen=new Map;for(let i=0;i<L;i++){tick("raw_candidate_cell",S.length+1);const k=[ev[i],...S.map(a=>odd[a][i])].join(",");if(seen.has(k)&&seen.get(k)!==label[i])return false;seen.set(k,label[i])}return true};
 ck(covered([1,2])&&rawOK([1,2]),"generator bound");
 let ties=[],rejected=[],minimum=-1;for(let d=0;d<=2;d++){for(const S of sets(n,d)){const a=covered(S),b=rawOK(S);ck(a===b,"raw vs cover");if(a)ties.push(S);else if(d===1){const k=U.findIndex(([i,j])=>{tick("certificate");return odd[S[0]][i]===odd[S[0]][j]});ck(k>=0,"missing witness");rejected.push([S[0],...U[k]])}}if(ties.length){minimum=d;break}}
 ck(minimum>=0,"no fixed set");
 rec.targets[target]={minimum,ties,uncoveredAtEmpty:U[0]||null,rejectedSingletons:rejected,residualPairs:U.length};
 prep.targets[target]={label,covered,rawOK,chosen:ties[0]};
 }
 rows.push(rec);prepared.push(prep);
 }
 for(const n of [8,16,32,64])for(const target of ["comm","law"]){cursor={stage:"common",n,target};const pp=prepared.filter(p=>p.f.n===n);let ties=[],minimum=-1;for(let d=0;d<=2;d++){for(const S of sets(n,d)){const a=pp.every(p=>p.targets[target].covered(S)),b=pp.every(p=>p.targets[target].rawOK(S));ck(a===b,"common");if(a)ties.push(S)}if(ties.length){minimum=d;break}}common.push({n,target,minimum,ties});}
 for(const p of prepared){const {f,eg}=p,{n,s,m,F}=f;for(const target of ["comm","law"]){cursor={stage:"runtime",n,s,m,target};const {label,chosen}=p.targets[target];
 const all=[];for(const b of [1,2,4])for(let a=0;a<n;a++){const v=F.map(x=>{tick("product");return (a+x[a]*b)%n});all.push({a,b,v,key:ids(v).join(",")})}
 function solver(allowed){const qs=[],seen=new Set;for(const q of all){if(q.b===1&&!allowed.includes(q.a))continue;const key=(q.b===1?"o":"e")+q.key;tick("policy_compile");if(!seen.has(key)){seen.add(key);qs.push(q)}}const memo=new Map;
 function solve(g,budget){tick("policy_state");if(g.every(i=>{tick("homogeneous");return label[i]===label[g[0]]}))return {depth:0};const key=g.join(",")+":"+budget;if(memo.has(key))return memo.get(key);let best=null;
 for(const q of qs){tick("policy_query");const o=+(q.b===1);if(o>budget)continue;const parts=groups(g.map(i=>q.v[i])).map(h=>h.map(j=>g[j]));if(parts.length<=1)continue;let depth=0,children=[];for(const h of parts){const t=solve(h,budget-o);if(!t){depth=Infinity;break}depth=Math.max(depth,t.depth);children.push({response:q.v[h[0]],t})}if(Number.isFinite(depth)&&(!best||depth+1<best.depth))best={depth:depth+1,a:q.a,b:q.b,children};}
 memo.set(key,best);return best}
 function replay(g,t){let w={total:0,odd:0,even:0};for(const i of g){let cur=t,cand=g.slice(),c=0,o=0;while(cur.depth){tick("policy_replay");const res=(cur.a+F[i][cur.a]*cur.b)%n;cand=cand.filter(j=>{tick("policy_replay");return (cur.a+F[j][cur.a]*cur.b)%n===res});const ch=cur.children.find(x=>x.response===res);ck(!!ch,"branch");c++;o+=+(cur.b===1);cur=ch.t}ck(cand.every(j=>label[j]===label[i]),"policy replay target");w.total=Math.max(w.total,c);w.odd=Math.max(w.odd,o);w.even=Math.max(w.even,c-o)}ck(w.total===t.depth,"depth");return w}
 return {solve,replay}}
 const full=solver(Array.from({length:n},(_,i)=>i)),restricted=solver(chosen),g=F.map((_,i)=>i);
 const front=sol=>[0,1,2].map(b=>{const t=sol.solve(g,b);return t?{budget:b,actual:sol.replay(g,t),tree:t}:{budget:b,impossible:true}});
 const unrestricted=front(full),minimumPermission=front(restricted);
 const conditional=eg.map(h=>{const t=full.solve(h,2);ck(!!t,"conditional");return {laws:h,actual:full.replay(h,t),tree:t}});
 const condOdd=Math.max(...conditional.map(x=>x.actual.odd));const condDepth=Math.max(...conditional.map(x=>x.actual.total));ck(conditional.every(x=>x.actual.even===0),"conditional even redundant");
 runtime.push({n,s,m,target,chosen,unrestricted,minimumPermission,conditional,fullSignature:{even:n,odd:condOdd,total:n+condDepth,bits:(n+condDepth)*f.k},twoEven:{even:2,odd:condOdd,total:2+condDepth,bits:(2+condDepth)*f.k},fixedGenerator:{even:0,odd:2,total:2,bits:2*f.k},evenGeneratorPartitionVerified:true});
 }}
 }catch(e){stop=String(e.message)}
 return {stop,cursor,charges,total,rows,common,runtime};
}
const inputs=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));console.log(JSON.stringify(experiment(inputs),null,2));
