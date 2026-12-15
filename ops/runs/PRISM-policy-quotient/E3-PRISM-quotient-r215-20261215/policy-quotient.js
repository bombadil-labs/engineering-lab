function quotient(){
 const limit=19961523;let used=0;const cost={oracle:0,compile:0,collision:0,replay:0},rows=[],witnesses={};let active=0,failure=null;
 function tick(k,n=1){if(used+n>limit)throw Error("cap");used+=n;cost[k]+=n}
 function ck(ok,msg,k="collision"){tick(k);if(!ok)throw Error(msg)}
 const S=[];for(let a=0;a<16;a++)for(let b=0;b<16;b++)if(!(a&b))S.push([a,b]);
 const ix=new Map(S.map(([a,b],i)=>[16*a+b,i])),ids=S.map((_,i)=>i),root=ix.get(240),empty=ix.get(0),sup=S.map(([a,b])=>a|b),term=sup.map(x=>!(x&(x-1))),pop=x=>{let n=0;while(x){x&=x-1;n++}return n},names=["A","B","C","D","E","F"];
 const totals={interfaces:0,rootFeasible:0,replays:0,replayNodes:0,rootReplays:0,rootWorstCalls:0,all:{},reachable:{},relations:{}};
 try{for(let subset=1;subset<256;subset++){if(pop(subset)>4)continue;active=subset;
 const probes=Array.from({length:8},(_,j)=>j).filter(j=>subset&(1<<j)),m=probes.length;
 const tr=S.map(([a,b])=>probes.map(p=>[0,1].map(r=>{tick("oracle");const h=r?p:15^p;return ix.get(16*(a&h)+((b&h)|(a&(15^h))))})));
 const q=[],act=[],C=[];for(let d=0;d<=6;d++){q[d]=[];act[d]=[];C[d]=[];for(const i of ids){let z=term[i]?0:99,a=0;if(d&&!term[i])for(let j=0;j<m;j++){tick("oracle");const [u,v]=tr[i][j],v0=1+Math.max(q[d-1][u],q[d-1][v]);if(v0<=d&&v0<=z){if(v0<z)a=0;z=v0;a|=1<<j}}q[d][i]=z;act[d][i]=a;C[d][i]=i===empty?"EMPTY":term[i]?"H"+Math.log2(sup[i]):z===99?"FAIL":"Q"+z}}
 const rr=Array.from({length:7},()=>new Set());rr[6].add(root);for(let d=6;d>0;d--)for(const i of rr[d])if(!term[i])for(const pair of tr[i])for(const c of pair){tick("oracle");if(c!==empty)rr[d-1].add(c)}
 const enc=Object.fromEntries(names.map(n=>[n,[]])),tabs={E:[],F:[]}, row={subset,probes,rootDepth:C[6][root],all:{},reachable:{},relations:{},replays:0,replayNodes:0,rootWorst:null};
 for(let d=0;d<=6;d++){for(const n of names)enc[n][d]=[];for(const n of ["E","F"])tabs[n][d]=[];const maps=Object.fromEntries(names.map(n=>[n,new Map()]));
 for(const i of ids){const c=C[d][i],live=c[0]==="Q",j=live?Math.log2(act[d][i]&-act[d][i]):-1;
 const e=live?tr[i].map(pair=>pair.map(k=>enc.E[d-1][k])):null, f=live?tr[i][j].map(k=>enc.F[d-1][k]):null;
 const keys={A:i,B:sup[i],C:c,D:c+":"+act[d][i],E:JSON.stringify([c,e]),F:JSON.stringify([c,j,f])};
 for(const n of names){tick("compile");const map=maps[n],key=keys[n];if(!map.has(key)){const k=map.size;map.set(key,k);if(n==="E")tabs.E[d].push({c,children:e});if(n==="F")tabs.F[d].push({c,j,children:f})}enc[n][d][i]=map.get(key)}
 // Check collisions by re-reading stored entries, not by class counts.
 const et=tabs.E[d][enc.E[d][i]],ft=tabs.F[d][enc.F[d][i]];
 ck(et.c===c&&JSON.stringify(et.children)===JSON.stringify(e),"E collision");
 ck(ft.c===c&&ft.j===j&&JSON.stringify(ft.children)===JSON.stringify(f),"F collision");
 if(live){ck((act[d][i]&(1<<ft.j))!==0,"F action");for(let k=0;k<m;k++)for(let r=0;r<2;r++)ck(et.children[k][r]===enc.E[d-1][tr[i][k][r]],"E transition");}
 }
 for(const mode of ["all","reachable"]){const list=mode==="all"?ids:[...rr[d]];for(const n of names){const set=new Set(list.map(i=>enc[n][d][i])),count=set.size,stat=row[mode][n]??={classSum:0,maxClasses:0,maxBits:0,initEntries:0,rootInitEntries:0,terminalEntries:0,liveEntries:0,probeEntries:0,childEntries:0,emptySentinels:0};row[mode][n]=stat;stat.classSum+=count;stat.maxClasses=Math.max(stat.maxClasses,count);stat.maxBits=Math.max(stat.maxBits,Math.ceil(Math.log2(Math.max(1,count))));stat.initEntries+=list.length;if(d===6)stat.rootInitEntries++;
 if(n==="E"||n==="F"){for(const k of set){tick("compile");const t=tabs[n][d][k];if(t.c[0]==="Q"){stat.liveEntries++;stat.probeEntries+=n==="E"?0:1;stat.childEntries+=n==="E"?2*m:2}else stat.terminalEntries++}if(mode==="reachable"&&d<6&&!set.has(enc[n][d][empty]))stat.emptySentinels++}
 }
 // Pairwise partition refinement via direct collision keys, not equal class counts.
 for(const [a,b] of [["B","C"],["C","D"],["D","E"],["C","F"],["E","F"],["F","E"],["D","F"],["F","D"]]){const k=mode+":"+a+"->"+b,map=new Map();let bad=false;for(const i of list){tick("collision");const x=enc[a][d][i],y=enc[b][d][i];if(map.has(x)&&map.get(x).y!==y){bad=true;if(!witnesses[k])witnesses[k]={probes,d,states:[S[map.get(x).i],S[i]],labels:[C[d][map.get(x).i],C[d][i]]}}else map.set(x,{i,y})}row.relations[k]=(row.relations[k]||0)+Number(bad)}
 }
 }
 // Runtime gets only table, matrix/budget, class, response. Hidden masks are verifier-side only.
 function runtime(d,k,r){const t=tabs.F[d][k];return t.c[0]==="Q"?r===undefined?{probe:t.j}:{next:t.children[r]}:{output:t.c}}
 function verify(d,k,i){tick("replay");row.replayNodes++;const step=runtime(d,k);if("output"in step){ck(step.output===C[d][i],"wrong output","replay");return 0}
 ck(q[d][i]<=d&&q[d][i]>0,"bad feasibility","replay");ck((act[d][i]&(1<<step.probe))!==0,"nonoptimal","replay");let worst=0;
 for(let r=0;r<2;r++){const child=tr[i][step.probe][r],next=runtime(d,k,r).next;ck(next===enc.F[d-1][child],"wrong next label","replay");if(child!==empty)worst=Math.max(worst,1+verify(d-1,next,child));else ck(runtime(d-1,next).output==="EMPTY","empty branch","replay")}
 ck(worst===q[d][i],"wrong worst depth","replay");return worst}
 for(let d=0;d<=6;d++)for(const i of ids)if(q[d][i]<=d){verify(d,enc.F[d][i],i);row.replays++}
 if(q[6][root]<=6){row.rootWorst=verify(6,enc.F[6][root],root);totals.rootReplays++;totals.rootWorstCalls+=row.rootWorst}
 for(const mode of ["all","reachable"])for(const n of names){const st=row[mode][n],t=totals[mode][n]??={};totals[mode][n]=t;for(const [k,v] of Object.entries(st))t[k]=k.startsWith("max")?Math.max(t[k]||0,v):(t[k]||0)+v}
 for(const [k,v]of Object.entries(row.relations))totals.relations[k]=(totals.relations[k]||0)+v;
 totals.interfaces++;totals.rootFeasible+=Number(row.rootWorst!==null);totals.replays+=row.replays;totals.replayNodes+=row.replayNodes;rows.push(row);
 }ck(rows.length===162,"coverage");ck(totals.rootFeasible===90,"root census differs");
 }catch(e){failure={subset:active,message:String(e)}}
 return {complete:!failure,failure,used,limit,cost,totals,witnesses,rows,accounting:"Counts high-level transition/DP, class insert/lookup, explicit collision and verifier checks; excludes map/hash overhead and physical memory. Tables count q/output entries separately as one per class, selected probe index per live F class, child labels per live class; E probe ordering public. Reachable counts exclude EMPTY but include separate sentinel references; no packed physical storage claim. Initialization counts mapping rows (not bits), root-only one per interface."}
}
console.log(JSON.stringify(quotient(),null,2));
