// Independent reconstruction from the frozen packet; Node or V8.
function review(){
 const pc=x=>{let n=0;while(x){n+=x&1;x>>>=1}return n}, C=Array.from({length:32},(_,i)=>i).filter(i=>pc(i)==2), A=Array.from({length:32},(_,i)=>i).filter(i=>pc(i)>0&&pc(i)<=2);
 const coreDirect=p=>C.filter(c=>!A.some(a=>p.reduce((n,b)=>n+Number(pc(b&a)>pc(b&c)),0)*2>=p.length*pc(a)));
 const coalitionCore=p=>C.filter(c=>{for(let g=1;g<(1<<p.length);g++){for(const a of A){if(pc(g)*2<p.length*pc(a))continue;let good=true;for(let i=0;i<p.length;i++)if((g>>i&1)&&pc(p[i]&a)<=pc(p[i]&c)){good=false;break}if(good)return false}}return true});
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), repl=(c,d)=>2-pc(c&d);
 const stat=()=>({profiles:0,uniqueProfiles:0,cacheSize:0,eligible:0,infeasible:0,oracle:[0,0,0],retentionInvalid:0,unrestrictedInvalid:0,policies:Object.fromEntries(["retainFallback","static","approval","coreApproval","oracle"].map(n=>[n,{valid:0,invalid:0,excess:[0,0,0],avoidableWhenRetain:0}])),scoreExcess:[0,0,0],tieExcess:[0,0,0],tieSensitivity:[0,0,0],checkedProfiles:0,witnesses:{}});
 function scan(ps,bits){
  let s=stat(),cache=new Map,initial=new Set;
  const get=p=>{let k=p.slice().sort((a,b)=>a-b).join(",");if(!cache.has(k))cache.set(k,coreDirect(p));return cache.get(k)};
  const rank=(w)=>[w.p.reduce((a,b)=>a+pc(b),0),...w.p,w.i,w.b,w.c];
  function earlier(w,v){if(!v)return true;let a=rank(w),b=rank(v);for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i];return false}
  function witness(n,w){if(earlier(w,s.witnesses[n]))s.witnesses[n]=w}
  for(const input of ps){const p=input.slice().sort((a,b)=>a-b);s.profiles++;initial.add(p.join(","));let k0=get(p);for(let i=0;i<p.length;i++)for(let b=0;b<bits;b++){
    let q=p.slice();q[i]^=1<<b;let k=get(q);const score=d=>q.reduce((n,v)=>n+pc(v&d),0);const maxAll=Math.max(...C.map(score)),approval=C.find(d=>score(d)===maxAll),top=k.length?Math.max(...k.map(score)):null,T=k.filter(d=>score(d)===top);
    for(const c of k0){s.eligible++;if(!k.includes(c))s.retentionInvalid++;if(!k.includes(approval))s.unrestrictedInvalid++;if(!k.length){s.infeasible++;witness("noCore",{p,q,i,b,c,k});continue}
      const d=Math.min(...k.map(x=>repl(c,x))),opt=k.find(x=>repl(c,x)===d),rmin=Math.min(...T.map(x=>repl(c,x))),rmax=Math.max(...T.map(x=>repl(c,x)));
      s.oracle[d]++;const choices={retainFallback:k.includes(c)?c:k[0],static:k[0],approval,coreApproval:T[0],oracle:opt};
      const w={p,q,i,b,c,k,d,choices,T,scoreExcess:rmin-d,tieExcess:repl(c,T[0])-rmin};
      for(const [name,v] of Object.entries(choices)){let a=s.policies[name];if(!k.includes(v)){a.invalid++;continue}a.valid++;let ex=repl(c,v)-d;if(ex<0)throw Error("negative oracle excess");a.excess[ex]++;if(d===0&&ex>0)a.avoidableWhenRetain++}
      s.scoreExcess[rmin-d]++;s.tieExcess[repl(c,T[0])-rmin]++;s.tieSensitivity[rmax-rmin]++;
      if(d)witness("forced"+d,w);if(!k.includes(approval))witness("approvalInvalid",w);if(d===0&&repl(c,T[0])>0)witness("avoidableCoreApproval",w);if(d===0&&repl(c,choices.retainFallback)>0)throw Error("bad retention");if(d===1&&repl(c,choices.retainFallback)===2)witness("fallbackExcess",w);if(w.scoreExcess)witness("scoreExcess",w);if(w.tieExcess)witness("tieExcess",w);
    }
  }}
  s.uniqueProfiles=initial.size;s.cacheSize=cache.size;let toCheck=new Map([...cache].slice(0,100));for(const w of Object.values(s.witnesses))for(const p of [w.p,w.q])toCheck.set(p.slice().sort((a,b)=>a-b).join(","),get(p));
  for(const [k,v] of toCheck){if(!eq(v,coalitionCore(k.split(",").map(Number))))throw Error("coalition mismatch "+k);s.checkedProfiles++}
  return s;
 }
 let all=[];function rec(p,min){if(p.length===6){all.push(p);return}for(let b=min;b<8;b++)rec([...p,b],b)}rec([],0);
 let seed=0x50a15;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed>>>27};let sample=Array.from({length:512},()=>Array.from({length:6},rand));
 let named=[[1,1,1,2,4,8],[1,1,0,2,4,8],[0,0,0,0,0,0],[7,7,7,11,11,11],[3,3,3,0,0,0]];
 return {exhaustive:scan(all,3),sample:scan(sample,5),named:named.map(p=>({p,...scan([p],5)}))};
}
console.log(JSON.stringify(review(),null,2));
