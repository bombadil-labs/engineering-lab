function verify(){
 const N=12,R=[30,45,110],starts=[1,2,3,4],str=x=>x.toString(2).padStart(12,"0"),pop=x=>{x>>>=0;x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return (((x+(x>>>4))&0x0f0f0f0f)*0x01010101)>>>24};
 const step=(x,r)=>{let y=0;for(let i=0;i<N;i++){let k=0;for(const j of [(i+11)%12,i,(i+1)%12])k=2*k+((x>>>(11-j))&1);y=(y<<1)|((r>>>k)&1)}return y};
 const seeds=[];for(let x=0;x<4096;x++){if(pop(x)!==6)continue;let s=str(x);if(Array.from({length:12},(_,i)=>s.slice(i)+s.slice(0,i)).every(t=>s<=t))seeds.push(s)}
 const orbits=new Map();let maxTransient=0,maxPeriod=0;for(const s of seeds)for(const r of R){const seen=new Map(),rows=[];let x=parseInt(s,2);while(!seen.has(x)){seen.set(x,rows.length);rows.push(x);x=step(x,r)}const p=seen.get(x),period=rows.length-p;maxTransient=Math.max(maxTransient,p);maxPeriod=Math.max(maxPeriod,period);orbits.set(s+":"+r,{rows,p,period})}
 function bit(o,t,i){const a=t<o.rows.length?t:o.p+(t-o.p)%o.period;return (o.rows[a]>>>(11-i))&1}
 function word(o,start,i,n){let s="";for(let t=start;t<start+n;t++)s+=bit(o,t,i);return s}
 function primitive(s){for(let p=1;p<=s.length;p++)if(s.length%p===0&&s.slice(0,p).repeat(s.length/p)===s)return s.slice(0,p);throw Error("period")}
 const T=Math.max(32,maxTransient),n=seeds.length;
 function build(L){const rec=seeds.map(s=>{const m=new Map();for(const r of R){const o=orbits.get(s+":"+r);for(let i=0;i<12;i++)for(const t of starts){const h=word(o,t,i,L??T),tail=L===null?primitive(word(o,t+T,i,o.period)):"";const v=L===null?BigInt("0b"+h):parseInt(h,2)>>>0;m.set(r+"|"+h+"|"+tail,{r,v,tail})}}return [...m.values()]});
 const collide=(a,b)=>{if(L!==null)return pop(a.v^b.v)<=2;if(a.tail!==b.tail)return false;let x=a.v^b.v,c=0;while(x&&c<=2){x&=x-1n;c++}return c<=2};
 let forb=new Set(),adj=Array.from({length:n},()=>Array(n).fill(false));for(let i=0;i<n;i++){const a=rec[i];outer:for(let k=0;k<a.length;k++)for(let l=k+1;l<a.length;l++)if(a[k].r!==a[l].r&&collide(a[k],a[l])){forb.add(i);break outer}
 for(let j=0;j<i;j++){let ok=true;cross:for(const x of a)for(const y of rec[j])if(collide(x,y)){ok=false;break cross}adj[i][j]=adj[j][i]=ok}}
 function maxclique(allowed){let best=[],nodes=0;function dfs(P,C){nodes++;let order=[],bounds=[],rest=P.slice(),color=0;while(rest.length){color++;let cls=[],next=[];for(const v of rest){if(cls.every(w=>!adj[v][w])){cls.push(v);order.push(v);bounds.push(color)}else next.push(v)}rest=next}
 for(let i=order.length-1;i>=0;i--){if(C.length+bounds[i]<=best.length)return;const v=order[i],D=C.concat(v);if(D.length>best.length)best=D;const Q=order.slice(0,i).filter(w=>adj[v][w]);if(Q.length)dfs(Q,D)}}
 dfs(allowed,[]);return {size:best.length,book:best.map(i=>seeds[i]),nodes}}
 return {length:L,distinctRecords:rec.reduce((a,b)=>a+b.length,0),forbidden:forb.size,edges:adj.reduce((a,row)=>a+row.filter(Boolean).length,0)/2,message:maxclique(seeds.map((_,i)=>i)),joint:maxclique(seeds.map((_,i)=>i).filter(i=>!forb.has(i)))}}
 const maxima=[24,25,31,32,null].map(build);
 const code=["000000111111","000001110111","000010011111","000101001111","000101011101","000110011101","000111010101","001001110101","001100110011"],table=new Map();let scenarios=0,collisions=0;
 for(const [i,s] of code.entries())for(const r of R)for(let site=0;site<12;site++)for(const t of starts){const v=parseInt(word(orbits.get(s+":"+r),t,site,32),2)>>>0;for(let b=-1;b<32;b++){const z=b<0?v:(v^(1<<b))>>>0;scenarios++;if(table.has(z)&&table.get(z)!==i)collisions++;else table.set(z,i)}}
 const witness=[45,110].map(r=>{const o=orbits.get("001100110011:"+r);return{r,p:o.p,period:o.period,word:word(o,3,2,16)}});
 const expected=[[7,6],[8,7],[8,8],[9,8],[9,8]];if(seeds.length!==80||scenarios!==42768||collisions!==0||maxima.some((a,i)=>a.message.size!==expected[i][0]||a.joint.size!==expected[i][1])||witness.some(w=>w.word!=="10".repeat(8)||w.period!==2||w.p>3))throw Error("headline mismatch");
 return {seeds:seeds.length,maxTransient,maxPeriod,T,maxima,decoder:{scenarios,uniqueReceivedWords:table.size,collisions},witness};
}
console.log(JSON.stringify(verify(),null,2));
