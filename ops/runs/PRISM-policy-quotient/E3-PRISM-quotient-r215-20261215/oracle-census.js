function census(){
 const limit=10000000, costs={transitions:0,comparisons:0,checks:0}, rows=[], witnesses={}; let used=0, active=null, failure=null;
 function tick(k,n=1){if(used+n>limit)throw Error("charged operation cap");used+=n;costs[k]+=n}
 function check(ok,msg){tick("checks");if(!ok)throw Error(msg)}
 const states=[];for(let a=0;a<16;a++)for(let b=0;b<16;b++)if(!(a&b))states.push([a,b]);
 const idx=new Map(states.map(([a,b],i)=>[16*a+b,i])), root=idx.get(240), empty=idx.get(0);
 const sup=states.map(([a,b])=>a|b),term=sup.map(u=>!u||!(u&(u-1))),pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const label=(q,i)=>i===empty?"EMPTY":term[i]?"H"+Math.log2(sup[i]):q===99?"FAIL":"Q"+q;
 const first=(key,value)=>{if(!(key in witnesses))witnesses[key]=value};
 try{
 for(let subset=1;subset<256;subset++){if(pop(subset)>4)continue;active=subset;
 const probes=Array.from({length:8},(_,i)=>i).filter(i=>subset&(1<<i)), m=probes.length;
 const tr=states.map(([a,b])=>probes.map(p=>[0,1].map(r=>{tick("transitions");const mask=r?p:15^p;return idx.get((a&mask)*16+((b&mask)|(a&(15^mask))))})));
 const dt=states.map(([a,b])=>probes.map(p=>[0,1].map(r=>{let x=0,y=0;for(let h=0;h<4;h++){tick("transitions");const bit=1<<h,match=((p>>h)&1)===r;if(a&bit){if(match)x|=bit;else y|=bit}else if((b&bit)&&match)y|=bit}return idx.get(16*x+y)})));
 const q=[],act=[];for(let d=0;d<=6;d++){q[d]=[];act[d]=[];for(let i=0;i<81;i++){let best=term[i]?0:99,mask=0;if(d&&!term[i])for(let j=0;j<m;j++){tick("comparisons");const [u,v]=tr[i][j],z=1+Math.max(q[d-1][u],q[d-1][v]);if(z<=d){if(z<best){best=z;mask=0}if(z===best)mask|=1<<j}}q[d][i]=best;act[d][i]=mask}}
 const memo=new Map();function feasible(i,d){const key=d*81+i;if(memo.has(key))return memo.get(key);let ok=term[i];if(!ok&&d)for(let j=0;j<m;j++){tick("comparisons");const [u,v]=dt[i][j];if(feasible(u,d-1)&&feasible(v,d-1)){ok=true;break}}memo.set(key,ok);return ok}
 let oracle=0;for(let i=0;i<81;i++){for(let j=0;j<m;j++)for(let r=0;r<2;r++)check(tr[i][j][r]===dt[i][j][r],"transition mismatch");for(let d=0;d<=6;d++){oracle++;check(feasible(i,d)===(q[d][i]<=d),"feasibility mismatch");if(q[d][i]>0&&q[d][i]<99){check(!feasible(i,q[d][i]-1),"minimum mismatch");let a=0;for(let j=0;j<m;j++){tick("comparisons");const [u,v]=dt[i][j];if(feasible(u,q[d][i]-1)&&feasible(v,q[d][i]-1))a|=1<<j}check(a===act[d][i],"optimal action mismatch")}}}
 const rr=Array.from({length:7},()=>new Set());rr[6].add(root);for(let d=6;d>0;d--)for(const i of rr[d])if(!term[i])for(const pair of tr[i])for(const child of pair){tick("transitions");if(child!==empty)rr[d-1].add(child)}
 const codes=Array.from({length:4},(_,h)=>probes.map(p=>(p>>h)&1).join(""));const duplicate=new Set(codes).size<4;
 if(duplicate)check(q[6][root]===99,"duplicate rows identified");
 if(probes.join(",")==="3,5"){check(q[6][root]===5,"balanced code expected 5");check(!feasible(root,4),"balanced code feasible at 4")}
 if(probes.join(",")==="0")check(q[6][root]===99,"constant identified");
 const row={subset,probes,rootDepth:label(q[6][root],root),duplicate,oracle,all:null,reachable:null};
 for(const mode of ["all","reachable"]){const stats={states:0,feasibleNonterminal:0,supportFibers:0,supportConflicts:0,qFibers:0,qNoCommon:0,qPairwiseButNoCommon:0,actionFibers:0,actionFutureConflicts:0};
 for(let d=0;d<=6;d++){const list=mode==="all"?states.map((_,i)=>i):Array.from(rr[d]).sort((a,b)=>a-b),b=new Map(),c=new Map(),a=new Map();stats.states+=list.length;
 const detail=i=>({state:states[i],label:label(q[d][i],i),actions:probes.filter((_,j)=>act[d][i]&(1<<j))});
 function add(map,key,i){tick("comparisons");if(!map.has(key))map.set(key,[]);map.get(key).push(i)}
 for(const i of list){add(b,sup[i],i);if(term[i]||q[d][i]===99)continue;stats.feasibleNonterminal++;add(c,q[d][i],i);add(a,q[d][i]+":"+act[d][i],i)}
 for(const [s,ids] of b){stats.supportFibers++;const i=ids[0];for(const j of ids){tick("comparisons");if(label(q[d][i],i)!==label(q[d][j],j)){stats.supportConflicts++;first(mode+":support",{probes,d,support:s,states:[detail(i),detail(j)]});break}}if(probes.join(",")==="0,3,5"&&d===6){const u=ids.find(j=>q[d][j]===5),v=ids.find(j=>q[d][j]===2);if(u!==undefined&&v!==undefined)first(mode+":original53",{probes,d,support:s,states:[detail(u),detail(v)]})}}
 for(const [depth,ids] of c){stats.qFibers++;let common=(1<<m)-1;for(const i of ids){tick("comparisons");common&=act[d][i]}if(!common){stats.qNoCommon++;let pairwise=true;outer:for(let j=0;j<ids.length;j++)for(let k=0;k<j;k++){tick("comparisons");if(!(act[d][ids[j]]&act[d][ids[k]])){pairwise=false;break outer}}if(pairwise)stats.qPairwiseButNoCommon++;const representatives=Array.from(new Map(ids.map(i=>[act[d][i],i])).values());first(mode+":noCommon",{probes,d,depth,pairwise,states:representatives.map(detail)});if(pairwise)first(mode+":pairwiseButNoCommon",{probes,d,depth,states:representatives.map(detail)})}}
 function signature(i){return tr[i].map((pair,j)=>{if(!(act[d][i]&(1<<j)))return null;tick("checks",2);return pair.map(k=>label(q[d-1][k],k))})}
 for(const [key,ids] of a){stats.actionFibers++;const i=ids[0],sg=signature(i),s=JSON.stringify(sg);for(const j of ids.slice(1)){const sj=signature(j);tick("comparisons");if(s!==JSON.stringify(sj)){stats.actionFutureConflicts++;first(mode+":actionFuture",{probes,d,key,states:[detail(i),detail(j)],childCLabels:[sg,sj]});break}}}
 }
 row[mode]=stats;
 }
 rows.push(row);
 }
 check(rows.length===162,"wrong domain size");check(!!witnesses["all:original53"],"original normalized support 5 vs 2 missing");
 }catch(e){failure={subset:active,message:String(e)}}
 const totals={oracle:0,duplicate:0,rootFeasible:0,all:{},reachable:{}};for(const r of rows){totals.oracle+=r.oracle;totals.duplicate+=Number(r.duplicate);totals.rootFeasible+=Number(r.rootDepth!=="FAIL");for(const mode of ["all","reachable"])for(const [k,v] of Object.entries(r[mode]))totals[mode][k]=(totals[mode][k]||0)+v}
 return {domain:"all nonempty <=4 subsets of masks 0..7; all 81 disjoint masks, d=0..6; legal reachability excludes empty",complete:!failure,rows,totals,witnesses,used,costs,limit,failure,accounting:"Charged high-level transition, oracle comparison, collision insertion/intersection and signature checks; bookkeeping, loop overhead, map hashing, JSON serialization, witness extraction and counters not physical instruction counts. No RSS in code-mode."};
}
console.log(JSON.stringify(census(),null,2));
