function reconstruct(){
 const limit=8000000;let charged=0;const rows=[];let cursor=null;let maxSet=0;let maxMemo=0;
 const tick=(n=1)=>{if(charged+n>limit)throw Error("logical charge cap");charged+=n};
 const states=Array.from({length:81},(_,s)=>Array.from({length:4},(_,h)=>Math.floor(s/3**h)%3));
 const live=s=>states[s].filter(Boolean).length>1;
 const bit=s=>1n<<BigInt(s);
 const pop=x=>{let n=0;while(x){x&=x-1n;n++}return n};
 const members=x=>{const a=[];for(let s=0;s<81;s++)if(x&bit(s))a.push(s);return a};
 const interfaces=[];for(let mask=1;mask<256;mask++){const ps=Array.from({length:8},(_,p)=>p).filter(p=>mask&(1<<p));if(ps.length<=4)interfaces.push({mask,ps})}
 try{for(const {mask,ps} of interfaces){cursor=mask;const start=charged;
  const tr=states.map((a,s)=>ps.map(p=>[0,1].map(b=>{tick();return a.reduce((z,v,h)=>{const mismatch=((p>>h)&1)!==b;return z+(v===0?0:mismatch?(v===1?2:0):v)*3**h},0)})));
  const q=Array(81).fill(7);for(let s=0;s<81;s++)if(!live(s))q[s]=0;
  for(let d=1;d<=6;d++)for(let s=0;s<81;s++)if(q[s]===7){for(const ab of tr[s]){tick();if(ab.every(c=>q[c]<d)){q[s]=d;break}}}
  const root=40,depth=q[root];if(depth===7){rows.push({mask,ps,depth:null,charges:charged-start});continue}
  const moves=(s,d,local)=>tr[s].map((ab,i)=>({i,ab})).filter(({ab})=>{tick();return ab.every(c=>q[c]<(local?q[s]:d))}).map(({i,ab})=>({i,children:ab.reduce((z,c)=>z|(live(c)?bit(c):0n),0n)}));
  const unionOptions=(f,d,local)=>{let u=new Set([0n]);for(const s of members(f)){const ms=moves(s,d,local);if(!ms.length)throw Error("feasible frontier without action");const v=new Set();for(const x of u)for(const {children} of ms){tick();v.add(x|children);if(v.size>100000)throw Error("frontier payload guard")}u=v;maxSet=Math.max(maxSet,u.size)}return u};
  const tie=(largest)=>{let f=bit(root),total=0;for(let d=depth;f;d--){if(d<=0)throw Error("tie horizon");total+=pop(f);let g=0n;for(const s of members(f)){const ms=moves(s,d,true);tick();g|=ms[largest?ms.length-1:0].children}f=g}return total};
  const greedy=()=>{let f=bit(root),total=0;for(let d=depth;f;d--){if(d<=0)throw Error("greedy horizon");total+=pop(f);let best=null,n=Infinity;for(const g of unionOptions(f,d,true)){tick();const k=pop(g);if(k<n){best=g;n=k}}f=best}return total};
  const exact=(local)=>{const memo=new Map();const go=(f,d)=>{tick();if(!f)return 0;if(d<=0)throw Error("exact horizon");const key=d+":"+f;if(memo.has(key))return memo.get(key);let best=Infinity;for(const g of unionOptions(f,d,local)){tick();const k=go(g,d-1);if(k<best)best=k}const val=pop(f)+best;memo.set(key,val);maxMemo=Math.max(maxMemo,memo.size);if(memo.size>100000)throw Error("memo payload guard");return val};return go(bit(root),depth)};
  const smallest=tie(false),largest=tie(true),greedyCost=greedy(),local=exact(true),slack=exact(false);if(slack>local||local>Math.min(smallest,largest,greedyCost))throw Error("optimization monotonicity");
  rows.push({mask,ps,depth,smallest,largest,greedy:greedyCost,local,slack,charges:charged-start});
 }}catch(e){return {limit,charged,cursor,reason:e.message,maxSet,maxMemo,rows}}
 return {limit,charged,cursor:null,reason:"completed",maxSet,maxMemo,rows}
}
console.log(JSON.stringify(reconstruct(),null,2));
