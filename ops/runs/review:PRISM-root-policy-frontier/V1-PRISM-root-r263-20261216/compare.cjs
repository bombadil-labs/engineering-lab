function compare(p,r,i){
 const arms=["smallest","largest","greedy","local","slack"], failures=[],suffix=[], counts={row:0,stat:0,physical:0,branch:0,witness:0,legacy:0,operations:0},limit=8000000;
 const tick=(n=1)=>{counts.operations+=n;if(counts.operations>limit)throw Error("comparison charge cap")};
 const assert=(condition,details)=>{if(!condition)failures.push(details)};
 const states=Array.from({length:81},(_,s)=>Array.from({length:4},(_,h)=>Math.floor(s/3**h)%3));
 const live=s=>states[s].filter(Boolean).length>1, leaf=s=>{let h=states[s].findIndex(Boolean);return h<0?"EMPTY":"H"+h};
 const key=s=>states[s].reduce((x,v,h)=>x+(v===1?16*(1<<h):v===2?1<<h:0),0);
 const order=Array.from({length:81},(_,s)=>s).sort((s,t)=>key(s)-key(t));
 const rank=new Map(order.map((s,k)=>[s,k]));const root=40;
 const bit=s=>1n<<BigInt(s);const members=x=>order.filter(s=>x&bit(s));const size=x=>members(x).length;
 const rows=new Map([...p.rows,...r.rows].map(row=>[row.subset,row]));
 const ledgers=[p,r].map(x=>({used:x.used,chargeSum:Object.values(x.ledger).reduce((a,b)=>a+b,0),replays:x.totals.physicalReplays,brute:x.totals.bruteChecks}));
 let exactGreedySuffix=[],statsTotals=Object.fromEntries(arms.map(k=>[k,{raw:0,classes:0,terminalEntries:0,probeEntries:0,childEntries:0,initEntries:0,replays:0}]));
 for(const ir of i.rows){const {mask,ps}=ir,row=rows.get(mask);
  const tr=states.map(a=>ps.map(probe=>[0,1].map(response=>{tick();return a.reduce((z,v,h)=>z+(v===0?0:((probe>>h)&1)===response?v:v===1?2:0)*3**h,0)})));
  const q=states.map((_,s)=>live(s)?7:0);for(let d=1;d<=6;d++)for(let s=0;s<81;s++)if(q[s]===7)for(const ab of tr[s]){tick();if(ab.every(c=>q[c]<d)){q[s]=d;break}}
  const H=q[root];if(row){counts.row++;assert(JSON.stringify(ps)===JSON.stringify(row.probes)&&(row.root==="FAIL"?H===7:H===row.horizon),{mask,field:"root"});}
  if(H===7)continue;
  const choices=(s,d,local)=>tr[s].map((ab,j)=>({j,ab})).filter(({ab})=>{tick();return ab.every(c=>q[c]<(local?q[s]:d))}).map(({j,ab})=>({j,g:ab.reduce((g,c)=>g|(live(c)?bit(c):0n),0n)}));
  const unions=(f,d,local)=>{let map=new Map([[0n,[]]]);for(const s of members(f)){const next=new Map();for(const [g,js] of map)for(const {j,g:c} of choices(s,d,local)){tick();const n=g|c;if(!next.has(n))next.set(n,[...js,j]);if(next.size>10000)throw Error("union guard")}map=next}return map};
  const heuristic=(d,mode)=>{let f=bit(root),layers=[];while(f){if(d<=0)throw Error("heuristic exhausted");let js=[],g=0n;if(mode==="greedy"){let n=Infinity;for(const [u,a] of unions(f,d,true)){tick();let k=size(u);if(k<n){n=k;g=u;js=a}}}else for(const s of members(f)){let cs=choices(s,d,true),c=mode==="smallest"?cs[0]:cs.at(-1);js.push(c.j);g|=c.g}layers.push({d,F:members(f),a:js});f=g;d--}return layers};
  const exact=(local)=>{const memo=new Map();const go=(f,d)=>{tick();if(!f)return {cost:0,layers:[]};if(d<=0)throw Error("exact exhausted");let k=d+":"+f;if(memo.has(k))return memo.get(k);let best=null;for(const [g,a] of unions(f,d,local)){tick();let rest=go(g,d-1),cost=size(f)+rest.cost;if(!best||cost<best.cost)best={cost,layers:[{d,F:members(f),a},...rest.layers]}}if(!best)throw Error("no policy");if(memo.size>10000)throw Error("memo guard");memo.set(k,best);return best};return go(bit(root),H).layers};
  const compile=(layers,h,mode)=>{let expected=bit(root),raw=0;const table=new Map(),labels=new Set(),signatures=new Set();let prev=h+1;for(const L of layers){assert(L.d===prev-1&&L.F.reduce((b,s)=>b|bit(s),0n)===expected,{mask,mode,field:"frontier"});prev=L.d;expected=0n;for(let k=0;k<L.F.length;k++){tick();const s=L.F[k],j=L.a[k];assert(choices(s,L.d,mode!=="slack").some(c=>c.j===j),{mask,mode,field:"feasibility",s});table.set(L.d+":"+s,j);raw++;for(const c of tr[s][j])if(live(c))expected|=bit(c)}}assert(expected===0n,{mask,mode,field:"terminal frontier"});
   const intern=(s,d)=>{tick();if(!live(s)){const k=d+":"+leaf(s);labels.add(k);return k}const k=d+":"+s,j=table.get(k);if(j===undefined)throw Error("missing live node");const children=tr[s][j].map(c=>intern(c,d-1));const sig=d+":"+j+":"+JSON.stringify(children);signatures.add(sig);return sig};intern(root,h);
   let worst=0,replays=0;for(let label=0;label<4;label++)for(let flip=0;flip<=h;flip++){let s=root,d=h,calls=0;while(live(s)){tick();let j=table.get(d+":"+s);if(j===undefined||d<=0)throw Error("invalid physical controller");let b=(ps[j]>>label)&1;calls++;if(calls===flip)b^=1;s=tr[s][j][b];d--}assert(leaf(s)==="H"+label,{mask,mode,label,flip,field:"physical"});worst=Math.max(worst,calls);replays++;counts.physical++}
   for(const L of layers)for(const s of L.F)for(const c of tr[s][table.get(L.d+":"+s)]){counts.branch++;assert(!live(c)||table.has((L.d-1)+":"+c),{mask,mode,field:"branch"})}
   return {raw,classes:signatures.size,terminalEntries:labels.size,probeEntries:signatures.size,childEntries:2*signatures.size,initEntries:1,replays,worst}
  };
  if(!row){const greedy=heuristic(H,"greedy").reduce((n,l)=>n+l.F.length,0);if(greedy>ir.local)exactGreedySuffix.push({mask,ps,greedy,local:ir.local,slack:ir.slack});continue}
  const policies={smallest:heuristic(H,"smallest"),largest:heuristic(H,"largest"),greedy:heuristic(H,"greedy"),local:exact(true),slack:exact(false)};
  for(const mode of arms){let actual=compile(policies[mode],H,mode);for(const k of Object.keys(actual)){counts.stat++;assert(actual[k]===row.stats[mode][k],{mask,mode,k,actual:actual[k],reported:row.stats[mode][k]});if(k in statsTotals[mode])statsTotals[mode][k]+=actual[k]}}
  const legacy=compile(heuristic(6,"smallest"),6,"legacy");for(const k of Object.keys(legacy)){counts.legacy++;assert(legacy[k]===row.legacy[k],{mask,mode:"legacy",k,actual:legacy[k],reported:row.legacy[k]})}
  for(const packet of [p,r])for(const [name,w] of Object.entries(packet.witnesses))if(w.row.subset===mask)for(const mode of arms){const layers=w.policies[mode].layers.map(L=>({d:L.d,F:L.F.map(s=>order[s]),a:L.a}));const actual=compile(layers,H,mode);counts.witness++;for(const k of Object.keys(actual))assert(actual[k]===w.row.stats[mode][k],{mask,name,mode,k,actual:actual[k],reported:w.row.stats[mode][k]})}
 }
 return {counts,failures,statsTotals,ledgers,exactGreedySuffix,limit}
}
const fs=require('node:fs');const [p,r,i]=process.argv.slice(2).map(x=>JSON.parse(fs.readFileSync(x,'utf8')));console.log(JSON.stringify(compare(p,r,i),null,2));
