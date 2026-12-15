function prismRootCheckpoint(){
 const cap=4000000, ledger={},rows=[],witnesses={};let used=0,active=0,stage="",failure=null;
 const tick=(k,n=1)=>{if(used+n>cap)throw Error("checkpoint cap");used+=n;ledger[k]=(ledger[k]||0)+n};
 const ck=(b,msg)=>{tick("verify");if(!b)throw Error(msg)};
 const pop=x=>{let n=0;while(x){tick("oracle");x&=x-1;n++}return n};
 const states=[];for(let a=0;a<16;a++)for(let b=0;b<16;b++)if(!(a&b))states.push([a,b]);
 const ix=new Map(states.map(([a,b],i)=>[16*a+b,i])), root=ix.get(240),empty=ix.get(0),support=states.map(([a,b])=>a|b),live=support.map(s=>!!(s&(s-1)));
 const terminal=i=>i===empty?"EMPTY":"H"+Math.log2(support[i]);
 const union=(F)=>{const s=new Set();for(const x of F){tick("union");if(live[x])s.add(x)}const v=[...s];v.sort((a,b)=>{tick("union");return a-b});return v};
 const totals={interfaces:0,feasible:0,fail:0,matched:0,bruteChecks:0,physicalReplays:0,greedyImproved:0,localExactImproved:0,slackImproved:0,quotientMerged:0};
 try{for(let sub=46;sub<256;sub++){if(pop(sub)>4)continue;active=sub;stage="oracle";const probes=Array.from({length:8},(_,j)=>j).filter(j=>sub&(1<<j)),m=probes.length;
 const tr=states.map(([a,b])=>probes.map(p=>[0,1].map(r=>{tick("transition");const h=r?p:15^p;return ix.get(16*(a&h)+((b&h)|(a&(15^h))))})));
 const q=[],opt=[],feas=[];for(let d=0;d<=6;d++){q[d]=[];opt[d]=[];feas[d]=[];for(let i=0;i<states.length;i++){tick("oracle");let best=live[i]?99:0,o=[],f=[];if(d&&live[i])for(let j=0;j<m;j++){tick("oracle");const [u,v]=tr[i][j],c=1+Math.max(q[d-1][u],q[d-1][v]);if(c<=d){f.push(j);if(c<best){best=c;o=[]}if(c===best)o.push(j)}}q[d][i]=best;opt[d][i]=o;feas[d][i]=f}}
 const horizon=q[6][root];if(horizon===99){rows.push({subset:sub,probes,root:"FAIL"});totals.interfaces++;totals.fail++;continue}
 stage="controllers";
 function assignments(F,d,allowed,visit){
  // A partial union and prefix length determine every possible final union.
  // DFS in original lexicographic order retains the first witness for each.
  const masks=F.map(i=>allowed[d][i].map(j=>{let b=0n;for(const z of tr[i][j]){tick("transition");if(live[z]){tick("union");b|=1n<<BigInt(z)}}return [j,b]}));
  const seen=Array.from({length:F.length+1},()=>new Set());let entries=0,a=[];
  function go(k,b){tick("search",2);if(seen[k].has(b))return;if(entries>=10000)throw Error("partial frontier logical bound");seen[k].add(b);entries++;
   if(k===F.length){const N=[];for(let i=0;i<states.length;i++){tick("union");if(b&(1n<<BigInt(i)))N.push(i)}tick("search",a.length);visit(a.slice(),N);return}
   for(const [j,c] of masks[k]){tick("search",2);tick("union");a.push(j);go(k+1,b|c);a.pop()}
  }go(0,0n)
 }
 function exact(F,d,allowed,memo){if(!F.length)return {cost:0,layers:[]};ck(d>0,"live at zero");tick("search",F.length+1);const key=d+":"+F.join(",");if(memo.has(key))return memo.get(key);if(memo.size>=10000)throw Error("memo logical bound");let best=null,seen=new Set();assignments(F,d,allowed,(a,N)=>{tick("search",N.length+1);const k=N.join(",");if(seen.has(k))return;if(seen.size>=10000)throw Error("frontier logical bound");seen.add(k);const t=exact(N,d-1,allowed,memo),c=F.length+t.cost;tick("search");if(best===null||c<best.cost){tick("search",F.length+a.length+1);best={cost:c,layers:[{d,F:F.slice(),a},...t.layers]}}});ck(best!==null,"no feasible assignment");memo.set(key,best);return best}
 function heuristic(d,mode){let F=[root],layers=[],cost=0;while(F.length){ck(d>0,"heuristic horizon");let a,N;if(mode==="greedy"){assignments(F,d,opt,(v,w)=>{tick("search");if(!N||w.length<N.length){a=v;N=w}})}else{a=F.map(i=>{tick("search");const o=opt[d][i];return mode==="smallest"?o[0]:o[o.length-1]});N=union(F.flatMap((i,k)=>{tick("transition",2);return tr[i][a[k]]}))}layers.push({d,F:F.slice(),a});cost+=F.length;F=N;d--}return {cost,layers}}
 // Independent no-memo search over response paths, using a separately accumulated
 // per-layer set and no deduplication of candidate assignments.
 function brute(F,d,allowed){if(!F.length)return 0;let best=Infinity;const chosen=new Map();
 function enumerate(k){tick("brute");if(k===F.length){const responseStates=[];for(const i of F){const j=chosen.get(i);for(let r=0;r<2;r++){tick("brute");const z=tr[i][j][r];if(live[z]&&!responseStates.includes(z))responseStates.push(z)}}const c=F.length+brute(responseStates,d-1,allowed);best=Math.min(best,c);return}for(const j of allowed[d][F[k]]){tick("brute");chosen.set(F[k],j);enumerate(k+1)}}
 ck(d>0,"brute horizon");enumerate(0);return best}
 function compile(policy,H){const tbl=[],classByState=[],terms=new Set();let raw=0,classes=0;for(let d=0;d<=H;d++){tbl[d]=[];classByState[d]=new Map()}
 function leaf(d,i){const l=terminal(i);tick("signature");const map=classByState[d];if(!map.has(l)){map.set(l,tbl[d].length);tbl[d].push({out:l});terms.add(d+":"+l)}return map.get(l)}
 for(const L of policy.layers.slice().reverse()){const {d,F,a}=L,signatures=new Map();for(let k=0;k<F.length;k++){const i=F[k],j=a[k],children=tr[i][j].map(z=>{tick("signature");if(!live[z])return leaf(d-1,z);const c=classByState[d-1].get(z);ck(c!==undefined,"missing live child");return c});tick("signature",3);const sig=j+":"+children.join(",");let id=signatures.get(sig);if(id===undefined){id=tbl[d].length;signatures.set(sig,id);tbl[d].push({probe:j,next:children});classes++}classByState[d].set(i,id);raw++}}
 ck(raw===policy.cost,"raw count");const init=classByState[H].get(root);ck(init!==undefined,"root init");
 // Runtime reads only public table and class; verifier knows hidden label.
 let replays=0,worst=0;for(let label=0;label<4;label++)for(let flip=0;flip<=H;flip++){let d=H,c=init,calls=0;while(true){tick("verify");const e=tbl[d][c];ck(!!e,"bad class");if(e.out!==undefined){ck(e.out==="H"+label,"physical diagnosis");break}const p=probes[e.probe];let bit=(p>>label)&1;calls++;if(calls===flip)bit^=1;d--;c=e.next[bit];ck(d>=0,"negative budget")}replays++;worst=Math.max(worst,calls)}
 ck(worst===q[6][root],"root worst differs");
 // Direct check of every compiled branch, including impossible response.
 for(const L of policy.layers){for(let k=0;k<L.F.length;k++){const i=L.F[k],d=L.d,e=tbl[d][classByState[d].get(i)];ck(e.probe===L.a[k],"probe mismatch");for(let r=0;r<2;r++){const z=tr[i][e.probe][r],child=tbl[d-1][e.next[r]];ck(live[z]?e.next[r]===classByState[d-1].get(z):child.out===terminal(z),"branch mismatch")}}}
 return {raw,classes,terminalEntries:terms.size,probeEntries:classes,childEntries:2*classes,initEntries:1,replays,worst,table:tbl,init}}
 const modes={smallest:heuristic(horizon,"smallest"),largest:heuristic(horizon,"largest"),greedy:heuristic(horizon,"greedy")};
 stage="exact-local";modes.local=exact([root],horizon,opt,new Map());
 stage="exact-slack";modes.slack=exact([root],horizon,feas,new Map());
 ck(modes.local.cost<=Math.min(modes.smallest.cost,modes.largest.cost,modes.greedy.cost),"local bound");ck(modes.slack.cost<=modes.local.cost,"slack bound");
 stage="brute-controls";let bc=0;for(const [mode,allowed] of [["local",opt],["slack",feas]]){if(m<=2){ck(brute([root],horizon,allowed)===modes[mode].cost,"brute root disagreement");bc++}else for(const L of modes[mode].layers){if(L.d<=3&&L.F.length<=3){const expected=modes[mode].layers.filter(x=>x.d<=L.d).reduce((s,x)=>s+x.F.length,0);ck(brute(L.F,L.d,allowed)===expected,"brute suffix disagreement");bc++}}}
 stage="replay";const stats={};for(const [name,pol] of Object.entries(modes)){const c=compile(pol,horizon);const {table,init,...s}=c;stats[name]=s;if(!witnesses.first){}}
 const legacy=compile(heuristic(6,"smallest"),6);const {table:lt,init:li,...legacyStats}=legacy;
 const row={subset:sub,probes,horizon,stats,legacy:legacyStats,bruteChecks:bc};
 const first=!witnesses.first, better=modes.local.cost<modes.smallest.cost&&!witnesses.localBetter, slack=modes.slack.cost<modes.local.cost&&!witnesses.slackBetter, merged=Object.values(stats).some(s=>s.classes<s.raw)&&!witnesses.merged;
 if(first||better||slack||merged){const obj={row,policies:modes};if(first)witnesses.first=obj;if(better)witnesses.localBetter=obj;if(slack)witnesses.slackBetter=obj;if(merged)witnesses.merged=obj}
 totals.interfaces++;totals.feasible++;totals.matched++;totals.bruteChecks+=bc;totals.physicalReplays+=Object.values(stats).reduce((s,x)=>s+x.replays,legacyStats.replays);totals.greedyImproved+=Number(modes.greedy.cost<modes.smallest.cost);totals.localExactImproved+=Number(modes.local.cost<modes.smallest.cost);totals.slackImproved+=Number(modes.slack.cost<modes.local.cost);totals.quotientMerged+=Number(Object.values(stats).some(s=>s.classes<s.raw));rows.push(row);
 if(rows.length>=45){stage="bounded prefix complete";break}
 }}catch(e){failure={subset:active,stage,message:String(e)}}
 return {cap,used,ledger,totals,rows,witnesses,failure,nextSubset:failure?active:rows.at(-1).subset+1,accounting:"Explicit high-level oracle, transition, search, union, signature, brute and verifier charges, precharged. JS allocation/hash/array-copy overhead not physical units. 10k memo/frontier guard; continuation maximum 45 interfaces; prefix-union DFS with 10k total partial keys per invocation. No physical RSS measured."}
}
console.log(JSON.stringify(prismRootCheckpoint(),null,2));
